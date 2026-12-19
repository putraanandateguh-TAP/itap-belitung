# Audit Keamanan iTAP Belitung — Fase 1 (19 Desember 2026)

Metode: baca kode/konfigurasi + pemindaian lokal, read-only. **Tidak ada uji
live/red-team terhadap production di tahap ini.** Nilai secret tidak dicetak;
hanya lokasi/jenis. Prinsip pemilik: jangan menyatakan "aman" tanpa
verifikasi — dokumen ini melaporkan temuan, bukan vonis aman.

## Yang sudah baik di `web/`

- Header keamanan di `next.config.ts`: CSP (tanpa unsafe-eval di produksi;
  script inline masih diizinkan), X-Frame-Options DENY, nosniff,
  Referrer-Policy, Permissions-Policy; `connect-src` hanya self + Supabase
  (`img-src https:` longgar karena proxy gambar); `poweredByHeader` mati.
- Cron dijaga `CRON_SECRET` Bearer fail-closed (`lib/cron-auth.ts`;
  perbandingan string biasa, bukan constant-time — risiko rendah).
- Auth Supabase cookie http-only, otorisasi terpusat `can()`, RLS sebagai
  lapis kedua. Catatan audit 22 Nov 2026: RLS SAFE 33/33 tabel — **tidak
  diuji ulang di audit ini (NOT TESTED)**. Anon key memang publik by design;
  yang melindungi data adalah RLS, jadi audit RLS per tabel tetap wajib
  sebelum rilis perubahan data apa pun.
- Lisensi produk digital server-side (hash + pepper di Edge Function,
  migrasi 0007) — beda kelas dengan lisensi localStorage statis lama.
- JSON-LD di-escape (`components/json-ld.tsx`); proxy gambar membatasi
  tipe/ukuran/SVG; validasi parser sebelum tulis DB; rate limit pada
  16 route; fitur tanpa kunci menjawab 501/503 jujur (fail-closed), bukan
  pura-pura berhasil.
- **Secret server tertanam: tidak ditemukan** nilai service_role /
  `sb_secret_` / API key AI / private key di repo; hanya penyebutan nama
  env/komentar. Yang hardcoded dan memang publik: Supabase publishable/anon
  key + VAPID public key di `config.js` (mengikat ke proyek Supabase lama),
  URL proyek Supabase di `config.js`/`photo-map.ts`/`next.config.ts`.
  Password hanya muncul di fixture e2e (`web/e2e/f04-auth.spec.ts`) — isinya
  sengaja tidak dibaca; pastikan bukan kredensial asli (NOT TESTED).

## Temuan & risiko

1. **Proxy `/api/img` — risiko SSRF via redirect.** Mitigasi awal membatasi
   https/host publik, tetapi redirect diikuti tanpa validasi ulang URL akhir;
   redirect ke host internal belum tertutup. Perlu validasi ulang tiap hop
   atau matikan redirect.
2. **Fetch tanpa timeout**: `lib/email.ts` (Resend) dan route WhatsApp-OTP ke
   Edge Function tidak punya timeout eksplisit — risiko request menggantung.
   API lain umumnya timeout + fallback.
3. **Rate limit in-memory per proses** (`lib/rate-limit.ts`) tidak konsisten
   antar-instance serverless; dicatat sendiri di komentar sebagai cukup untuk
   skala kecil. Untuk endpoint sensitif (OTP, lisensi) pertimbangkan store
   bersama.
4. **Situs statis lama — permukaan XSS**: `innerHTML` ±120 titik di 27 file
   (terbanyak `app.js`, `kasir/app.js`, `akun/akun.js`, `komunitas.js`) plus
   `document.write` di cetak laporan kasir. Bila data Supabase/konten warga
   dirender tanpa escape konsisten, ini jalur XSS tersimpan. Situs ini tidak
   terlayani di domain utama, tetapi file-nya ada di repo publik dan sebagian
   alur (undangan/kasir/generator) masih dipakai pengguna lama.
5. **Lisensi kasir/generator bisa dipalsukan**: flag `localStorage`
   (`kasir/lock.js`, `generator/lock.js`) dapat diubah dari DevTools.
   Jangan jadikan pola ini untuk fitur berbayar baru; pakai lisensi
   server-side `web/`.
6. **File `.bak.html` generator ikut ter-track** di repo publik (robots lama
   melarangnya, tetapi tetap terbaca siapa pun yang membuka repo).
7. **Dua sistem cron + dua salinan data** dapat menulis data berbeda umur;
   risiko integritas/kesegaran, bukan kebocoran.
8. **Banner demo bergantung env** `NEXT_PUBLIC_DEMO_BANNER`; pastikan
   produksi `false` (NOT TESTED dari repo). Status kunci produksi Gemini/
   Resend/Meta WhatsApp juga NOT TESTED.
9. CSP masih mengizinkan script inline; pengetatan nonce adalah pekerjaan
   fase keamanan berikutnya, bukan diubah diam-diam di Fase 1–2.

## NOT TESTED

RLS live (anon key ke tiap tabel via PostgREST), uji penetrasi, status env
produksi, isi fixture password e2e, perilaku Edge Function lama di proyek
Supabase statis, link eksternal. Sebelum klaim aman apa pun: red-team akses
anon per tabel dan laporkan apa yang bisa dibaca tanpa login.
