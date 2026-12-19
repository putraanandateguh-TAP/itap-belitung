// Validasi target + baca body terbatas untuk proxy gambar /api/img.
// Dipisah dari route agar bisa di-unit-test (route Next.js tidak boleh
// mengekspor fungsi selain handler/config).
export const MAX_REDIRECTS = 3;
export const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

/**
 * Target proxy gambar yang boleh diambil server: hanya https publik
 * (bukan IP literal, localhost/.local/.internal, *.vercel.app, tanpa
 * port non-standar dan tanpa kredensial di URL). Dipakai untuk URL awal
 * DAN setiap hop redirect — redirect ke host internal ditolak (SSRF).
 * Risiko sisa: DNS rebinding (host publik resolve ke IP privat) tidak
 * tertutup validasi nama host ini.
 */
export function isAllowedImageTarget(t: URL): boolean {
  const host = t.hostname.toLowerCase().replace(/\.$/, "");
  return (
    t.protocol === "https:" &&
    t.port === "" &&
    t.username === "" &&
    t.password === "" &&
    host.includes(".") &&
    !/^[\d.]+$/.test(host) &&
    !host.includes(":") &&
    !/(^|\.)(localhost|local|internal|vercel\.app)$/.test(host)
  );
}

/**
 * Baca body respons dengan batas keras: tolak dini dari Content-Length,
 * lalu akumulasi streaming dan batalkan reader begitu melewati batas —
 * body raksasa/chunked tidak pernah termuat penuh ke memori.
 * Mengembalikan null bila melewati batas / body tidak terbaca.
 */
export async function readBoundedBody(res: Response, maxBytes: number): Promise<Buffer | null> {
  const declared = Number(res.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    await res.body?.cancel().catch(() => {});
    return null;
  }
  if (!res.body) return null;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks, total);
}

