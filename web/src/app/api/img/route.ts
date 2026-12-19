// Proxy + cache thumbnail berita agregasi (30 Nov 2026).
// Foto milik media sumber diambil di server (tanpa referrer pengunjung),
// diperkecil ke WebP, lalu di-cache CDN Vercel. Alasan: sebagian situs
// penerbit (mis. hosting dengan proteksi hotlink / foto 2560px ~700 KB)
// tampil kosong di HP pengunjung bila dimuat langsung.
// TANPA query DB per gambar (30 Nov 2026: cek DB per gambar menghabiskan
// pool koneksi Supabase). Pembatas penyalahgunaan: hanya https, host
// publik (bukan IP/localhost), respons wajib image/* non-SVG <= 20 MB,
// redirect diikuti manual maks 3 hop dengan validasi ulang tiap hop
// (anti-SSRF ke host internal); gagal -> 404 lalu
// browser mencoba URL asli langsung, baru kemudian ilustrasi.
// keluaran selalu WebP <= 960 px, dan di-cache CDN. Bila server diblokir penerbit (mis. 403 ke
// fetch server) -> 302 ke URL asli supaya browser memuatnya langsung
// (tanpa referrer); bila tetap gagal, kartu jatuh ke ilustrasi (onError).
import sharp from "sharp";
import { isAllowedImageTarget, MAX_REDIRECTS, readBoundedBody, REDIRECT_STATUSES } from "@/lib/img-proxy";

export const runtime = "nodejs";
export const maxDuration = 20;

const WIDTHS = [320, 480, 640, 960];
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const MAX_BYTES = 20_000_000;

function fail(status: number) {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "public, max-age=300, s-maxage=600" },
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
  if (!isAllowedImageTarget(target)) return fail(400);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    // Redirect diikuti MANUAL (maks 3 hop) dan tiap URL tujuan
    // divalidasi ulang dengan aturan yang sama seperti URL awal.
    let current = target;
    let res: Response | null = null;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      res = await fetch(current, {
        signal: ctrl.signal,
        redirect: "manual",
        headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
      });
      if (!REDIRECT_STATUSES.has(res.status)) break;
      const loc = res.headers.get("location");
      await res.body?.cancel().catch(() => {});
      if (!loc || hop === MAX_REDIRECTS) return fail(404);
      let next: URL;
      try {
        next = new URL(loc, current);
      } catch {
        return fail(404);
      }
      if (!isAllowedImageTarget(next)) return fail(404);
      current = next;
      res = null;
    }
    if (!res) return fail(404);
    const type = res.headers.get("content-type") ?? "";
    if (res.status === 404 || res.status === 410) return fail(404);
    if (!res.ok || !/^image\//i.test(type) || /svg/i.test(type)) return fail(404);
    const buf = await readBoundedBody(res, MAX_BYTES);
    if (!buf || buf.length < 500) return fail(404);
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
    return fail(404);
  } finally {
    clearTimeout(timer);
  }
}
