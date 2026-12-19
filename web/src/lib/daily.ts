// Info harian + budaya (arsitektur §3.8, M5) — baca dari cache
// daily_info_snapshots yang diisi cron daily-info-fetch (1x/hari di Vercel
// Hobby). Agar tidak basi sepanjang hari, saat dibaca dan cache lebih tua
// dari REFRESH_AFTER_MS, sumber disegarkan SEKALI (dibatasi per instance
// tiap 15 menit, timeout 5 dtk) lalu di-upsert. Gagal → pakai cache lama.
import { and, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { getDb, isDbConfigured } from "./db";
import * as t from "./db/schema";
import * as seed from "./data-seed";
import { DAILY_SOURCES, fetchJson, todayWIB } from "./daily-sources";

const REFRESH_AFTER_MS: Record<string, number> = {
  weather: 1 * 3600_000, prayer: 5 * 3600_000, earthquake: 10 * 60_000,
};
const lastAttempt = new Map<string, number>();

async function refreshSnapshot(source: string, scopeKey: string): Promise<boolean> {
  const def = DAILY_SOURCES.find((d) => d.source === source);
  if (!def || scopeKey !== "belitung") return false;
  const now = Date.now();
  if (now - (lastAttempt.get(source) ?? 0) < 15 * 60_000) return false;
  lastAttempt.set(source, now);
  try {
    const payload = await fetchJson(def.url(), 5000);
    if (!def.validate(payload)) return false;
    await getDb().insert(t.dailyInfoSnapshots).values({
      source, scopeKey, asOfDate: todayWIB(), payload: payload as object,
    }).onConflictDoUpdate({
      target: [t.dailyInfoSnapshots.source, t.dailyInfoSnapshots.scopeKey, t.dailyInfoSnapshots.asOfDate],
      set: { payload: payload as object, fetchedAt: new Date() },
    });
    return true;
  } catch (e) {
    console.error(`[daily] refresh ${source} gagal:`, (e as Error).message);
    return false;
  }
}
import type { CultureStory } from "./types";

export type DailySource = "weather" | "prayer" | "fuel" | "transport" | "earthquake" | "air";

export async function getDailySnapshot(source: DailySource, scopeKey = "belitung") {
  const today = todayWIB();
  // DB tidak terkonfigurasi / gagal dibaca (mis. env preview) TIDAK boleh
  // membuat halaman info harian kosong atau eror: ambil langsung dari
  // sumber resmi (BMKG/MyQuran) tanpa menyimpan cache.
  const direct = async () => {
    const def = DAILY_SOURCES.find((d) => d.source === source);
    if (!def || scopeKey !== "belitung") return null;
    try {
      const payload = await fetchJson(def.url(), 5000);
      if (!def.validate(payload)) return null;
      return {
        source, scope_key: scopeKey, as_of: today, payload,
        fetched_at: new Date().toISOString(), stale: false,
      };
    } catch (e) {
      console.error(`[daily] ambil langsung ${source} gagal:`, (e as Error).message);
      return null;
    }
  };
  if (!isDbConfigured()) return direct();
  try {
    const db = getDb();
    const read = () => db.select().from(t.dailyInfoSnapshots)
      .where(and(eq(t.dailyInfoSnapshots.source, source), eq(t.dailyInfoSnapshots.scopeKey, scopeKey)))
      .orderBy(desc(t.dailyInfoSnapshots.asOfDate)).limit(1);
    let row = (await read())[0];
    const maxAge = REFRESH_AFTER_MS[source];
    if (maxAge && (!row || row.asOfDate < today || Date.now() - row.fetchedAt.getTime() > maxAge)) {
      if (await refreshSnapshot(source, scopeKey)) row = (await read())[0] ?? row;
    }
    if (!row) return direct();
    return {
      source: row.source, scope_key: row.scopeKey, as_of: row.asOfDate,
      payload: row.payload, fetched_at: row.fetchedAt.toISOString(),
      stale: row.asOfDate < today,
    };
  } catch (e) {
    console.error(`[daily] baca cache ${source} gagal, ambil langsung:`, (e as Error).message);
    return direct();
  }
}

// Cache snapshot harian buat beranda (5 menit) — alasan sama seperti cache
// data beranda di lib/data.ts: halaman dinamis (cookie bahasa), jadi cache
// di lapisan data. Nilai kembalian JSON-safe (fetched_at sudah string ISO).
export const getDailySnapshotCached = unstable_cache(
  (source: DailySource, scopeKey = "belitung") => getDailySnapshot(source, scopeKey),
  ["home-snapshot"],
  { revalidate: 300 },
);

/** Daftar cerita budaya: gabungan DB + seed artikel nyata iTAP.
 * DB live hanya memuat sebagian cerita (upacara), sehingga tab Tari &
 * Musik/Bahasa tampil kosong padahal artikelnya ada di seed — seed
 * melengkapi slug yang belum ada di DB, DB tetap menang bila dobel. */
export async function listCulture(category?: string): Promise<CultureStory[]> {
  const seedStories = await seed.listCultureStories(category);
  if (!isDbConfigured()) return seedStories;
  try {
    const db = getDb();
    const rows = await db.select().from(t.cultureStories)
      .where(category ? eq(t.cultureStories.category, category as (typeof t.cultureStories.$inferSelect)["category"]) : undefined)
      .orderBy(desc(t.cultureStories.createdAt));
    const dbStories = rows.map((r) => ({
      id: r.id, slug: r.slug, category: r.category as CultureStory["category"],
      title: r.title, body: r.body, lyrics: r.lyrics ?? null,
      sources: Array.isArray(r.sources) ? (r.sources as string[]) : [],
      created_at: r.createdAt.toISOString(),
    }));
    const seen = new Set(dbStories.map((s) => s.slug));
    return [...dbStories, ...seedStories.filter((s) => !seen.has(s.slug))];
  } catch (e) {
    console.error("[budaya] baca DB gagal, pakai seed:", (e as Error).message);
    return seedStories;
  }
}

export async function getCultureStory(slug: string): Promise<CultureStory | null> {
  if (!isDbConfigured()) return seed.getCultureStory(slug);
  try {
    const db = getDb();
    const rows = await db.select().from(t.cultureStories).where(eq(t.cultureStories.slug, slug)).limit(1);
    const r = rows[0];
    if (!r) return seed.getCultureStory(slug);
    return {
      id: r.id, slug: r.slug, category: r.category as CultureStory["category"],
      title: r.title, body: r.body, lyrics: r.lyrics ?? null,
      sources: Array.isArray(r.sources) ? (r.sources as string[]) : [],
      created_at: r.createdAt.toISOString(),
    };
  } catch (e) {
    console.error("[budaya] baca DB gagal, pakai seed:", (e as Error).message);
    return seed.getCultureStory(slug);
  }
}

/** Nomor darurat nasional terverifikasi (19 Des 2026) untuk API
 * /api/daily/emergency. Daftar lengkap Belitung + Belitung Timur beserta
 * sumber resminya ada di @/lib/important-numbers (halaman Nomor Penting).
 * 118 lama diganti 119: nomor ambulans nasional yang terverifikasi. */
export const EMERGENCY_NUMBERS = [
  { name: "Polri Call Center", number: "110" },
  { name: "Ambulans / PSC 119", number: "119" },
  { name: "Pemadam Kebakaran", number: "113" },
  { name: "SAR / Basarnas", number: "115" },
  { name: "BNPB Pusdalops (bencana)", number: "117" },
  { name: "PLN Contact Center", number: "123" },
] as const;
