# API INVENTORY iTAP v2.1 — audit + status setelah implementasi

- Tanggal: 19 Desember 2026, branch `redesign/itap-v2` @ `41714b5`.
  **94 route file** di `web/src/app/api/**/route.ts` (dihitung dari file nyata).
  Metode per route diekstrak dari `export async function`; auth/sumber/timeout/
  rate-limit/cache/error dari pola kode route + lib bersama. Uji live NOT TESTED.
- Helper bersama `web/src/lib/api.ts`: `requireSession` (401/503),
  `requireAdmin` (403), `checkRateLimit`, `errorToResponse`
  (UNAUTHORIZED→401, FORBIDDEN→403, NOT_FOUND→404, CONFLICT→409, lain→500
  generik tanpa bocor detail).
- Rate limit `lib/rate-limit.ts`: token bucket **in-memory per proses**
  (default 5/15 mnt per IP+aksi, 429+Retry-After) — tidak konsisten antar
  instance serverless; komentar kode sendiri menyarankan Redis bila scale-out.
  Terpasang di **16 route** (kolom RL=ya).
- Timeout fetch eksternal di lib: Gemini 20 dtk/model + fallback 3 model pada
  404/429/5xx (satu-satunya retry/fallback model; route lain **tanpa retry
  otomatis**), daily-sources 8 dtk, market-parse 10/8 dtk, news-enrich 7 dtk,
  sea-sun 5 dtk, lisensi client 10 dtk/server 8 dtk fail-closed, proxy img
  6 dtk, cek Google settings 5 dtk.
- Cache: `unstable_cache` 900 dtk untuk fungsi `*Cached` di `lib/data.ts`,
  snapshot harian 300 dtk di `lib/daily.ts`, CDN untuk `/api/img`
  (sukses s-maxage 30 hari SWR 7 hari; gagal 600 dtk). Route dinamis/cron/AI
  `force-dynamic` di 8 file.
- Fallback umum: DB kosong/tanpa `DATABASE_URL` → seed in-memory (kecuali
  `ITAP_ALLOW_SEED_FALLBACK=false`); snapshot lama bila fetch sumber gagal;
  501/503 jujur bila kunci/fitur belum ada. Publik* = tanpa gerbang sesi di
  route (sebagian tetap cek kepemilikan/validasi di lib); n/a† = route tidak
  fetch eksternal langsung (timeout DB/Supabase mengikuti driver, bukan
  AbortSignal); sebagian‡ = hanya fungsi *Cached yang ter-cache, bukan
  seluruh route.

## Temuan governance (prioritas)

1. **Fetch eksternal tanpa timeout**: `POST /api/auth/whatsapp-otp/send`
   (ke Edge Function whatsapp-otp) dan `DELETE /api/me` (ke Edge Function
   delete-account) — tambahkan `AbortSignal.timeout` (pola lisensi 8–10 dtk).
   Juga `lib/email.ts` fetch Resend tanpa timeout (belum tentu terpakai route;
   tanpa kunci → `{sent:false}` jujur).
2. **Stub 501**: `/api/ai/feedback`, `/api/ai/itineraries`,
   `/api/ai/itineraries/[id]` — tabel DB sudah ada, route belum diimplementasi.
3. **Tanpa rate-limit** pada route tulis publik/sensitif di luar 16 yang
   terpasang, terutama: `POST /api/articles/[slug]/view` (inflasi view),
   `POST /api/listings/[id]/report|bookmark|confirm|mark-sold|restore|photos`,
   `POST /api/devices`, `POST /api/auth/google`, `POST /api/auth/signout`,
   admin routes (sudah ber-auth admin, risiko lebih rendah), cron (ber-secret).
   Rekomendasi: rate-limit per IP+aksi untuk view/report/devices; sisanya
   pertimbangkan per pengguna login.
4. **`/api/img` SSRF-redirect**: validasi awal kuat (https saja, tanpa port/
   kredensial, host bukan IP/localhost/internal/vercel.app, image non-SVG
   ≤20 MB, sharp→WebP ≤960px), tetapi `redirect:'follow'` tanpa validasi
   ulang URL akhir — redirect ke host internal tidak dicek ulang. Perbaiki
   dengan redirect manual + validasi tiap hop. (Komentar kode menyebut 302
   fallback ke URL asli; kode saat ini mengembalikan 404 — komentar basi.)
5. Cron secret dibandingkan string biasa (bukan constant-time) di
   `lib/cron-auth.ts` — risiko rendah, mudah diperbaiki.
6. Error handling konsisten via `errorToResponse`/status eksplisit; pastikan
   pesan 503 "DATABASE_URL belum diisi (P1)" tidak tampil ke pengguna akhir
   di production (kebocoran detail konfigurasi ringan).

## Tabel 94 route

| Route | Method | Fungsi | Sumber data | Auth | Timeout | RL | Cache | Error/fallback |
|---|---|---|---|---|---|---|---|---|
| `/api/admin/articles/[id]/review` | POST | Moderasi/kelola artikel | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/articles` | GET,POST | Moderasi/kelola artikel | DB/seed, DB langsung | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/blocks` | GET | Daftar blokir (admin) | lib marketplace | admin | n/a† | — | — | errorToResponse |
| `/api/admin/categories/[id]` | PATCH | Kelola kategori kanal | DB langsung | admin | n/a† | — | — | errorToResponse |
| `/api/admin/categories` | GET,POST | Kelola kategori kanal | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/comments/[id]/review` | POST | Moderasi komentar | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/comments` | GET | Moderasi komentar | DB/seed | admin | n/a† | — | sebagian‡ | status eksplisit |
| `/api/admin/contributors/[id]` | PATCH | Kelola kontributor | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/contributors` | GET | Kelola kontributor | DB/seed | admin | n/a† | — | sebagian‡ | status eksplisit |
| `/api/admin/info-submissions/[id]/review` | POST | Moderasi info warga | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/info-submissions` | GET | Moderasi info warga | DB/seed | admin | n/a† | — | sebagian‡ | status eksplisit |
| `/api/admin/listings/[id]/action` | POST | Moderasi listing | lib marketplace | admin | n/a† | — | — | errorToResponse |
| `/api/admin/listings` | GET | Moderasi listing | DB langsung | admin | n/a† | — | — | status eksplisit |
| `/api/admin/moderation-words/[id]` | PATCH,DELETE | Kata moderasi | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/moderation-words` | GET,POST | Kata moderasi | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/reports/[id]/action` | POST | Moderasi laporan | DB/seed | admin | n/a† | — | sebagian‡ | errorToResponse |
| `/api/admin/reports` | GET | Moderasi laporan | DB/seed | admin | n/a† | — | sebagian‡ | status eksplisit |
| `/api/ai/chat` | POST | Chat AI Gemini + sumber kurasi | DB/seed, Gemini, snapshot harian | login | via-lib | ya (IP+user+global) | sebagian‡ | try/catch (501 bila tanpa kunci Gemini) |
| `/api/ai/feedback` | POST | Umpan balik AI (**v2.1 nyata**) | DB langsung | login | n/a† | ya | — | status eksplisit; **503** jujur tanpa DB; `reason` tidak tersimpan (butuh migrasi) |
| `/api/ai/itineraries/[id]` | GET | Rencana perjalanan tersimpan (**v2.1 nyata**, ownership) | DB langsung | login | n/a† | — | — | status eksplisit; 503 tanpa DB |
| `/api/ai/itineraries` | GET,POST | Rencana perjalanan tersimpan (**v2.1 nyata**, ownership) | DB langsung | login | n/a† | ya | — | status eksplisit; 503 tanpa DB |
| `/api/articles/[slug]/comments` | GET,POST | Artikel publik/komentar/terkait/view | DB/seed | login | n/a† | ya | sebagian‡ | errorToResponse |
| `/api/articles/[slug]/related` | GET | Artikel publik/komentar/terkait/view | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/articles/[slug]` | GET | Artikel publik/komentar/terkait/view | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/articles/[slug]/view` | POST | Artikel publik/komentar/terkait/view | DB/seed | publik* | n/a† | ya (v2.1) | sebagian‡ | status eksplisit |
| `/api/articles` | GET | Artikel publik/komentar/terkait/view | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/auth/callback` | GET | Callback OAuth | DB langsung, Supabase Auth | publik* | n/a† | — | — | try/catch |
| `/api/auth/email-otp/send` | POST | OTP email | Supabase Auth | publik* | n/a† | ya | — | status eksplisit |
| `/api/auth/email-otp/verify` | POST | OTP email | DB langsung, Supabase Auth | publik* | n/a† | ya | — | try/catch |
| `/api/auth/google` | POST | Masuk Google | Supabase Auth, fetch eksternal | publik* | ya (5 dtk) | ya (v2.1) | — | try/catch |
| `/api/auth/marketplace-rules/accept` | POST | Setuju aturan marketplace | DB langsung | login | n/a† | — | — | errorToResponse |
| `/api/auth/password-reset/confirm` | POST | Reset kata sandi | Supabase Auth | publik* | n/a† | ya | — | status eksplisit |
| `/api/auth/password-reset/request` | POST | Reset kata sandi | Supabase Auth | publik* | n/a† | ya | — | status eksplisit |
| `/api/auth/signout` | POST | Keluar | Supabase Auth | publik* | n/a† | — | — | status eksplisit |
| `/api/auth/signup` | POST | Daftar email | Supabase Auth | publik* | n/a† | ya | — | status eksplisit |
| `/api/auth/whatsapp-otp/send` | POST | auth/whatsapp-otp/send | DB langsung, Supabase Auth, fetch eksternal | login | n/a† | ya | — | try/catch |
| `/api/auth/whatsapp-otp/verify` | POST | auth/whatsapp-otp/verify | DB langsung | login | n/a† | ya | — | try/catch |
| `/api/categories` | GET | Daftar kategori | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/contributions/[id]/revisions` | GET | Tulisan kontributor + revisi | DB/seed | login | n/a† | — | sebagian‡ | errorToResponse |
| `/api/contributions/[id]` | GET,PATCH | Tulisan kontributor + revisi | DB/seed | login | n/a† | — | sebagian‡ | errorToResponse |
| `/api/contributions/[id]/submit` | POST | Tulisan kontributor + revisi | DB/seed | login | n/a† | — | sebagian‡ | errorToResponse |
| `/api/contributions` | GET,POST | Tulisan kontributor + revisi | DB/seed | login | n/a† | ya | sebagian‡ | errorToResponse |
| `/api/cron/auth-cleanup` | GET | Job terjadwal Vercel | DB langsung | cron-secret | n/a† | — | — | status eksplisit |
| `/api/cron/availability-reminders` | GET | Job terjadwal Vercel | DB langsung | cron-secret | n/a† | — | — | status eksplisit |
| `/api/cron/daily-info-fetch` | GET | Job terjadwal Vercel | DB langsung, snapshot harian, sumber harian | cron-secret | via-lib | — | sebagian‡ | status eksplisit |
| `/api/cron/daily-news` | GET | Job terjadwal Vercel | DB langsung, scrape eksternal, RSS/enrich | cron-secret | via-lib | — | — | try/catch |
| `/api/cron/daily-prices` | GET | Job terjadwal Vercel | DB langsung, scrape eksternal | cron-secret | via-lib | — | — | status eksplisit |
| `/api/cron/deleted-listing-purge` | GET | Job terjadwal Vercel | DB langsung, Supabase admin | cron-secret | n/a† | — | — | status eksplisit |
| `/api/cron/sold-listing-cleanup` | GET | Job terjadwal Vercel | DB langsung | cron-secret | n/a† | — | — | status eksplisit |
| `/api/culture/[slug]` | GET | Cerita budaya | snapshot harian | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/culture` | GET | Cerita budaya | snapshot harian | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/daily/earthquake` | GET | Snapshot info harian | snapshot harian | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/daily/emergency` | GET | Snapshot info harian | snapshot harian | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/daily/fuel` | GET | Snapshot info harian | lib lokal | publik* | n/a† | — | — | status eksplisit |
| `/api/daily/prayer` | GET | Snapshot info harian | snapshot harian | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/daily/transport` | GET | Snapshot info harian | snapshot harian | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/daily/weather` | GET | Snapshot info harian | snapshot harian | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/devices/[id]` | DELETE | Token perangkat push | DB langsung | login | n/a† | — | — | errorToResponse |
| `/api/devices` | POST | Token perangkat push | DB langsung | login | n/a† | ya (v2.1) | — | errorToResponse |
| `/api/img` | GET | Proxy+cache gambar berita (**v2.1**: redirect manual maks 3 hop tervalidasi per hop + streaming maks 20 MB, `lib/img-proxy.ts`) | fetch eksternal | publik* | ya | — | CDN | try/catch |
| `/api/info-submissions` | POST | Kirim info warga | DB/seed | login | n/a† | ya | sebagian‡ | errorToResponse |
| `/api/jobs` | GET | Lowongan | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/kedai/menu` | GET | Menu kedai | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/license/admin` | POST | Validasi/entitlement/admin lisensi | Edge lisensi | admin | via-lib | — | — | try/catch |
| `/api/license/entitlement` | GET | Validasi/entitlement/admin lisensi | Supabase Auth, Edge lisensi | login | via-lib | — | — | status eksplisit |
| `/api/license/validate` | POST | Validasi/entitlement/admin lisensi | Edge lisensi | login | via-lib | ya | — | try/catch |
| `/api/listings/[id]/bookmark` | POST,DELETE | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/listings/[id]/confirm` | POST | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/listings/[id]/mark-sold` | POST | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/listings/[id]/photos` | POST | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/listings/[id]/report` | POST | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | ya (v2.1) | — | errorToResponse |
| `/api/listings/[id]/restore` | POST | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/listings/[id]` | GET,PATCH,DELETE | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/listings` | GET,POST | Jual-beli CRUD/foto/bookmark/lapor | lib marketplace | login | n/a† | ya | — | errorToResponse |
| `/api/me/blocks` | GET | Profil & data saya (termasuk hapus akun) | lib marketplace | login | n/a† | — | — | status eksplisit |
| `/api/me/comments` | GET | Profil & data saya (termasuk hapus akun) | DB/seed | login | n/a† | — | sebagian‡ | status eksplisit |
| `/api/me/contributor` | GET | Profil & data saya (termasuk hapus akun) | DB/seed | login | n/a† | — | sebagian‡ | errorToResponse |
| `/api/me/listings` | GET | Profil & data saya (termasuk hapus akun) | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/me/points` | GET | Profil & data saya (termasuk hapus akun) | DB/seed | login | n/a† | — | sebagian‡ | errorToResponse |
| `/api/me/profile` | GET,PATCH | Profil & data saya (termasuk hapus akun) | DB langsung, Supabase Auth | login | n/a† | — | — | errorToResponse |
| `/api/me` | GET,DELETE | Profil & data saya (termasuk hapus akun) | Supabase Auth, fetch eksternal | login | n/a† | — | — | errorToResponse |
| `/api/me/saved` | GET | Profil & data saya (termasuk hapus akun) | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/me/threads` | GET | Profil & data saya (termasuk hapus akun) | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/prices` | GET | Harga pangan | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/products` | GET | Katalog produk digital | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/rates` | GET | Kurs/IHSG/emas | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/search` | GET | Pencarian | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/services` | GET | Katalog jasa | DB/seed | publik* | n/a† | — | sebagian‡ | status eksplisit |
| `/api/threads/[id]/messages` | GET,POST | Chat pembeli–penjual | lib marketplace | login | n/a† | ya | — | errorToResponse |
| `/api/threads/[id]` | GET | Chat pembeli–penjual | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/threads` | POST | Chat pembeli–penjual | lib marketplace | login | n/a† | ya | — | errorToResponse |
| `/api/translate` | POST | Penerjemah Gemini | DB/seed, Gemini | publik* | via-lib | ya | sebagian‡ | try/catch (501 bila tanpa kunci Gemini) |
| `/api/users/[id]/block` | POST | Blokir/buka blokir pengguna | lib marketplace | login | n/a† | — | — | errorToResponse |
| `/api/users/[id]/unblock` | POST | Blokir/buka blokir pengguna | lib marketplace | login | n/a† | — | — | errorToResponse |

Catatan: daftar ini hasil ekstraksi pola kode; route dengan auth `publik*` yang menulis data tetap divalidasi di lib (kepemilikan, zod `lib/validation.ts` dipakai 31 route, moderasi kata). Verifikasi perilaku nyata butuh uji preview/live atas izin pemilik.

## Status temuan governance setelah v2.1 (19 Desember 2026)

1. **Fetch tanpa timeout — SELESAI**: WhatsApp OTP 10 dtk, hapus akun
   (`DELETE /api/me`) 10 dtk, Resend (`lib/email.ts`) 8 dtk, fetch server
   lain ber-`AbortSignal.timeout`. WhatsApp OTP tetap belum aktif sampai
   env Meta diisi (keputusan pemilik).
2. **Stub 501 — SELESAI**: `/api/ai/feedback`, `/api/ai/itineraries`,
   `/api/ai/itineraries/[id]` implementasi nyata (auth, ownership,
   validasi, rate limit; 503 jujur tanpa DB). `reason` feedback tidak
   tersimpan — migrasi kolom keputusan pemilik.
3. **Rate limit — DIPERLUAS**: kini 25 route (termasuk view artikel,
   report listing, devices, auth google, feedback/itinerary, lisensi
   admin/entitlement, `DELETE /api/me`), 429 + `Retry-After`, sweep +
   cap bucket 5000. Tetap in-memory per instance (batas efektif =
   limit × instance); store bersama berbayar = keputusan pemilik.
4. **`/api/img` SSRF-redirect — SELESAI**: redirect manual maks 3 hop,
   validasi ulang tiap hop, baca streaming berbatas 20 MB
   (`lib/img-proxy.ts`, unit test 6/6). Risiko sisa DNS rebinding dicatat.
5. **Cron secret — SELESAI**: perbandingan constant-time
   (`timingSafeEqual` di `lib/cron-auth.ts`).
6. Pesan 503 konfigurasi: route baru memakai pesan jujur generik; audit
   menyeluruh pesan error production belum diuji live (NOT TESTED).

Header v2.1: HSTS, `upgrade-insecure-requests`,
`X-Permitted-Cross-Domain-Policies`. Redirect URL lama terverifikasi QA.
Jumlah route tidak berubah (94 file); perilaku live production NOT TESTED.

**NOT TESTED v2.1 (eksplisit):** Android asli, offline sungguhan saat
jaringan putus, RLS/DB production live, Lighthouse, E2E existing penuh,
link eksternal.

**Blocked / keputusan pemilik (belum dikerjakan, jangan diklaim selesai):**
merge PR #65 + deploy production; QRIS dinamis, PPOB transaksi, CCTV, push
notification (butuh VAPID/env), WhatsApp OTP aktif (env Meta), port AI
generator berlisensi/BYOK + biaya, kasir/POS penuh, undangan penuh
(RSVP/tautan tamu/amplop), hapus backup sensitif ter-track + XSS statis lama
(situs lama tidak terlayani di domain utama), rate-limit store bersama
berbayar, migrasi kolom `reason` feedback, verifikasi env Vercel production
(termasuk `DATABASE_URL`).
