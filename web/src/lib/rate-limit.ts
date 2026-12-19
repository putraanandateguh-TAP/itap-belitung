// Rate limit sederhana (token bucket in-memory, per proses).
// BATAS YANG DIKETAHUI (jangan diklaim lebih kuat dari ini): bucket hidup
// per instance serverless — batas efektif = limit x jumlah instance aktif,
// cold start mereset hitungan, dan kunci IP dari x-forwarded-for hanya
// dapat dipercaya di belakang platform yang mengisinya (Vercel). Untuk
// batas yang konsisten antar-instance perlu store bersama (mis. Upstash
// Redis) — itu layanan/env baru, menunggu persetujuan pemilik; jangan
// pasang diam-diam. Aksi paling sensitif (OTP/lisensi) juga punya batas
// server-side di Edge Function/DB sebagai lapis kedua.
// Diterapkan di: signup, OTP email/WA, reset kata sandi, lisensi, AI chat,
// penerjemah, komentar, listing, pesan, kontribusi, info warga, view
// artikel, report listing, registrasi device, login Google, hapus akun,
// feedback/itinerary AI. Batas default: 5 / 15 menit per kunci (IP + aksi);
// respons 429 menyertakan header Retry-After.
const buckets = new Map<string, { tokens: number; resetAt: number }>();
const MAX_BUCKETS = 5000;
let callsSinceSweep = 0;

/** Buang bucket kedaluwarsa; bila masih di atas cap, buang yang tertua. */
function sweep(now: number): void {
  for (const [key, b] of buckets) {
    if (now >= b.resetAt) buckets.delete(key);
  }
  while (buckets.size > MAX_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

export interface RateLimitResult { ok: boolean; retryAfterSec: number }

export function rateLimit(
  key: string,
  limit = 5,
  windowMs = 15 * 60 * 1000,
): RateLimitResult {
  const now = Date.now();
  // Sapu berkala agar kunci unik (IP berputar) tidak menumpuk selamanya
  // di instance berumur panjang (kebocoran memori / DoS memori).
  if (++callsSinceSweep >= 256 || buckets.size > MAX_BUCKETS) {
    callsSinceSweep = 0;
    sweep(now);
  }
  const b = buckets.get(key);
  if (!b || now >= b.resetAt) {
    buckets.set(key, { tokens: limit - 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }
  if (b.tokens > 0) {
    b.tokens -= 1;
    return { ok: true, retryAfterSec: 0 };
  }
  return { ok: false, retryAfterSec: Math.ceil((b.resetAt - now) / 1000) };
}

/** Kunci dari header request (IP) + nama aksi. Jangan masukkan data user. */
export function rateLimitKey(req: Request, action: string): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  return `${action}:${ip}`;
}

export function rateLimitResponse(retryAfterSec: number): Response {
  return Response.json(
    { error: `Terlalu banyak percobaan. Coba lagi dalam ${retryAfterSec} detik.` },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
  );
}
