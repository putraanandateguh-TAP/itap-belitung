import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { checkRateLimit, errorToResponse, requireSession } from "@/lib/api";
import { getDb, isDbConfigured } from "@/lib/db";
import * as t from "@/lib/db/schema";
import { parseJsonBody } from "@/lib/validation";

// GET/POST /api/ai/itineraries — rencana perjalanan AI tersimpan (F12).
// Tabel `itineraries` sudah ada sejak migrasi 0001; route ini implementasi
// nyatanya. Wajib login, hanya milik sendiri (user_id = profil pemanggil).
// Tanpa DATABASE_URL -> 503 jujur, bukan daftar kosong palsu.

const daySchema = z.object({
  day: z.number().int().min(1).max(31),
  title: z.string().trim().min(1).max(200),
  items: z.array(z.string().trim().min(1).max(500)).min(1).max(20),
});

const createSchema = z.object({
  title: z.string().trim().min(1).max(200).optional().default("Rencana perjalanan Belitung"),
  days: z.array(daySchema).min(1).max(14),
});

type ItineraryRow = typeof t.itineraries.$inferSelect;

function serialize(row: ItineraryRow) {
  return {
    id: row.id,
    title: row.title ?? "Rencana perjalanan Belitung",
    days: Array.isArray(row.days) ? row.days : [],
    created_at: row.createdAt.toISOString(),
  };
}

function dbUnavailable() {
  return NextResponse.json(
    { error: "Penyimpanan rencana perjalanan belum tersedia — database belum dikonfigurasi." },
    { status: 503 },
  );
}

export async function GET() {
  const s = await requireSession();
  if ("error" in s) return s.error;
  if (!isDbConfigured()) return dbUnavailable();
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(t.itineraries)
      .where(eq(t.itineraries.userId, s.profile.id))
      .orderBy(desc(t.itineraries.createdAt))
      .limit(50);
    return NextResponse.json(rows.map(serialize));
  } catch (e) {
    return errorToResponse(e);
  }
}

export async function POST(req: Request) {
  const limited = checkRateLimit(req, "ai-itinerary-save", 20);
  if (limited) return limited;
  const s = await requireSession();
  if ("error" in s) return s.error;
  const parsed = await parseJsonBody(req, createSchema);
  if ("error" in parsed) return parsed.error;
  if (!isDbConfigured()) return dbUnavailable();
  try {
    const db = getDb();
    const inserted = await db
      .insert(t.itineraries)
      .values({ userId: s.profile.id, title: parsed.data.title, days: parsed.data.days })
      .returning();
    return NextResponse.json(serialize(inserted[0]), { status: 201 });
  } catch (e) {
    return errorToResponse(e);
  }
}
