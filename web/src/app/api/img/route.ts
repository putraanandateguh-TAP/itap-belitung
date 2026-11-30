// Proxy + cache thumbnail berita agregasi (30 Nov 2026).
// Foto milik media sumber diambil di server (tanpa referrer pengunjung),
// diperkecil ke WebP, lalu di-cache CDN Vercel. Alasan: sebagian situs
// penerbit (mis. hosting dengan proteksi hotlink / foto 2560px ~700 KB)
// tampil kosong di HP pengunjung bila dimuat langsung.
// BUKAN proxy terbuka: hanya URL yang tercatat di galeri artikel berita
// (cek DB) yang dilayani. Bila server diblokir penerbit (mis. 403 ke
// fetch server) -> 302 ke URL asli supaya browser memuatnya langsung
// (tanpa referrer); bila tetap gagal, kartu jatuh ke ilustrasi (onError).
import sharp from "sharp";
import { and, eq, sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db";
import * as t from "@/lib/db/schema";

export const runtime = "nodejs";
export const maxDuration = 20;

const WIDTHS = [320, 480, 640, 960];
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const MAX_BYTES = 20_000_000;

function direct(url: string) {
  return new Response(null, {
    status: 302,
    headers: { Location: url, "Cache-Control": "public, max-age=3600, s-maxage=86400", "Referrer-Policy": "no-referrer" },
  });
}

function fail(status: number) {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const u = params.get("u") ?? "";
  const wReq = Number(params.get("w") ?? "640");
  const w = WIDTHS.find((x) => x >= wReq) ?? 960;
  let target: URL;
  try {
    target = new URL(u);
  } catch {
    return fail(400);
  }
  if (target.protocol !== "https:") return fail(400);
  if (!isDbConfigured()) return fail(503);

  const [row] = await getDb()
    .select({ id: t.articles.id })
    .from(t.articles)
    .where(and(eq(t.articles.channel, "berita"), sql`${t.articles.gallery} @> ${JSON.stringify([{ url: u }])}::jsonb`))
    .limit(1);
  if (!row) return fail(404);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(target, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
    });
    const type = res.headers.get("content-type") ?? "";
    if (res.status === 404 || res.status === 410) return fail(404);
    if (!res.ok || !/^image\//i.test(type) || /svg/i.test(type)) return direct(target.toString());
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 500 || buf.length > MAX_BYTES) return direct(target.toString());
    const out = await sharp(buf, { failOn: "none" })
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 70 })
      .toBuffer();
    return new Response(new Uint8Array(out), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return direct(target.toString());
  } finally {
    clearTimeout(timer);
  }
}
