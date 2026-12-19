# Arsitektur iTAP Belitung (audit Fase 1, 19 Desember 2026)

## Tiga produk dalam satu repo

| Area | Isi | Teknologi | Status |
|---|---|---|---|
| `web/` | Portal live itapbelitung.my.id: 42 halaman, 94 route API, ±19 komponen, ±45 modul lib, 12 migrasi Drizzle, 2 Edge Function, 13 spec e2e Playwright | Next.js 15.1 App Router, React 19, TypeScript 5.7, Tailwind v4, Drizzle + `postgres`, Supabase, lucide-react, zod, sharp, Vercel Analytics | **Live** (Vercel Root Directory `web`, region `sin1`) |
| Root statis | SPA `index.html` ±35 panel + modul JS (berita, cctv, data, komunitas, loker, ppob, publik, push, pwa, views), `data/*.json`, sub-aplikasi `generator/`, `kasir/`, `undangan/` + `u/`, `akun/`, `admin/ppob/`, halaman jualan | HTML/CSS/JS vanilla, PWA (manifest + `sw.js`), Supabase JS via CDN | Tidak terlayani di domain utama; sumber fitur belum termigrasi |
| `mobile/` + `android/` | App Expo (account/channels/chat/home/marketplace); WebView wrapper + APK uji | Expo 52, React Native 0.76; Gradle/Java | Uji, bukan Play Store |

## Lapisan `web/`

- **Presentasi**: `web/src/app` (App Router, server components dominan),
  `web/src/components` (chrome, kartu artikel/listing, musik, bahasa ID/EN,
  ikon resmi, countdown salat, lisensi, moderasi). Token desain di
  `globals.css` (lihat `DESIGN_SYSTEM.md`).
- **Data**: `web/src/lib/data.ts` membaca Supabase Postgres via Drizzle;
  tanpa `DATABASE_URL` jatuh ke seed in-memory (`seed-data.ts`) kecuali
  `ITAP_ALLOW_SEED_FALLBACK=false`. Koneksi pooler transaction port 6543
  dengan `max:1, prepare:false, idle_timeout:10` — **jangan diubah tanpa uji
  build** (aturan pemilik).
- **Skema**: `web/src/lib/db/schema.ts` ±33 tabel (profiles, articles +
  revisions, comments, culture_stories, listings + photos, chat, bookmarks,
  reports/blocks, contributor, info_submissions, devices, itineraries,
  ai_conversations/feedback, daily snapshots/prices, market_rates,
  job_listings, digital_products, services, kedai_menu_items, licenses +
  activations/audit/attempts, whatsapp_otps, categories, moderation_words).
  Migrasi `web/drizzle/0001–0012` termasuk RLS, grants, lisensi server-side,
  hardening.
- **Auth**: Supabase Auth cookie http-only (`@supabase/ssr`), peran
  reader/contributor/admin_portal/superadmin, otorisasi terpusat `can()` di
  `lib/auth.ts`, middleware refresh sesi. Jalur: email+password, email OTP,
  Google OAuth, WhatsApp OTP (503 fail-closed), reset, hapus akun via Edge
  Function service-role.
- **API**: 94 route handler; fetch eksternal server-side (CSP `connect-src`
  hanya self + Supabase), pola umum timeout AbortController + validasi bentuk
  sebelum tulis DB + cache + fallback data lama/seed, tanpa retry otomatis
  kecuali Gemini (ganti model).
- **Cron ganda**: 7 cron Vercel (`web/vercel.json`: daily-info-fetch,
  daily-news, availability-reminders, daily-prices, sold-listing-cleanup,
  deleted-listing-purge, auth-cleanup; dijaga `CRON_SECRET` fail-closed) dan
  5 workflow GitHub Actions untuk data JSON statis (update-data, keuangan
  Sen–Jum 08.40/11.40/15.40 WIB, cctv, cek-domain, push-alert). Dua sistem
  menulis dua salinan data — duplikasi yang menunggu penyatuan.

## Integrasi eksternal

BMKG cuaca + TEWS gempa, MyQuran/Kemenag salat, Open-Meteo Marine gelombang
(berlabel, bukan BMKG), ADAT Belitung harga pangan, Yahoo Finance
IHSG/kurs/emas, Google News RSS berita, Gemini AI, Supabase
(Auth/Postgres/Storage/Realtime/Edge Functions), Resend email, Meta WhatsApp
OTP, Vercel Analytics. Detail timeout/fallback per layanan ada di
`PROJECT_AUDIT.md`; pengecualian tanpa timeout (Resend, WhatsApp-OTP) di
`SECURITY_AUDIT.md`. Integrasi legacy statis (Open-Meteo/Aladhan dari
browser, CCTV, PIHPS/Bapanas, BCA/Antam, portal lowongan, ANTARA RSS,
Lynk.id, Web Push VAPID, Telegram alert) masih berjalan via GitHub Actions.

## Dua skema Supabase

SQL root `supabase/*.sql` + Edge Functions lama melayani situs statis
(akun/undangan/push) di proyek Supabase lama; `web/` memakai proyeknya sendiri
via env. Akun kedua sistem tidak saling kenal. Menghapus root tanpa migrasi
akan menghilangkan generator/kasir/undangan/PPOB/CCTV/PWA/push/QRIS/data
wilayah — keputusan pemilik, belum dieksekusi.

## PWA

`web/` **v2.1**: manifest (`web/public/manifest.webmanifest`, ikon
ikon existing 512/180) + service worker `web/public/sw.js`
network-first untuk halaman publik, `/api/**` dan halaman pribadi tidak
pernah di-cache, `offline.html` sebagai cadangan, update terkontrol lewat
tombol muat ulang. Push notification **belum** ada (butuh VAPID/env +
keputusan pemilik). Root statis: lengkap (manifest standalone, SW precache
±70 aset, offline fallback, Web Push; generator & kasir punya manifest/SW
sendiri). Install/offline di Android asli: NOT TESTED.

## SEO

Metadata global + template judul + OG/Twitter, metadata per halaman,
`generateMetadata` dinamis artikel/budaya/kanal/listing, canonical
beranda/produk, sitemap dinamis (revalidate 1 jam), robots, JSON-LD dengan
escape. Kekurangan: beberapa halaman tanpa metadata khusus, tidak ada
`hreflang` meski bilingual, sitemap belum memuat `/ai`, `/undangan`, listing
jual-beli. Sitemap/robots statis lama menunjuk rute lama (tidak terlayani di
Vercel root `web/`).

## Hosting & env (nama saja, tanpa nilai)

Vercel, Root Directory `web`, region `sin1`, header keamanan di
`next.config.ts`. Env yang dirujuk kode: `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`,
`NEXT_PUBLIC_DEMO_BANNER`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`,
`CRON_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `RESEND_API_KEY`,
`RESEND_FROM`, `ITAP_ALLOW_SEED_FALLBACK`, `META_WHATSAPP_*` (Edge Function).
Status nilai env produksi: **NOT TESTED** dari repo. `CNAME` root adalah sisa
era statis/GitHub Pages.

## Arah Fase 1–2

Branch `redesign/itap-v2` dari fondasi PR #64 (`9cec2bf`): token palet +
Plus Jakarta Sans, homepage 12 bagian data nyata, perbaikan musik, dan
dokumentasi ini. Tidak ada migrasi framework, tidak ada perubahan skema DB,
tidak ada penghapusan fitur. Fase 3+ menunggu review pemilik.

## Pembaruan v2.1 (19 Desember 2026)

- **Lapisan lokal perangkat**: riwayat pencarian (`/cari`) dan bookmark
  artikel (`/artikel/tersimpan`) hanya `localStorage`, bisa dihapus,
  tidak dikirim ke server; sinkron akun belum ada. Undangan builder
  (`/undangan`) berjalan lokal gratis tanpa server; layanan penuh
  RSVP/tautan tamu/amplop belum (butuh DB+pembayaran+keputusan).
- **API stub jadi nyata**: `POST /api/ai/feedback` dan
  `/api/ai/itineraries` (+`[id]`) terimplementasi dengan auth, ownership,
  validasi, rate limit; tanpa DB menjawab 503 jujur. Kolom `reason`
  feedback belum ada di skema (butuh migrasi, keputusan pemilik) — nilai
  `reason` divalidasi tetapi tidak tersimpan.
- **Proxy gambar**: logika validasi dipindah/diperkuat di
  `web/src/lib/img-proxy.ts` — redirect manual maks 3 hop, tiap hop
  divalidasi ulang, baca body streaming berbatas 20 MB; unit test
  `web/tests/img-proxy.test.ts` 6/6.
- **Timeout fetch server**: Resend 8 dtk (`lib/email.ts`), WhatsApp OTP
  10 dtk, hapus akun 10 dtk (`DELETE /api/me`), dan fetch server lain
  memakai `AbortSignal.timeout`.
- **Rate limit**: diperluas ke 25 route, respons 429 menyertakan
  `Retry-After`, bucket Map dibersihkan + cap 5000. Tetap **in-memory per
  instance** — batas efektif = limit × instance, reset saat cold start;
  store bersama berbayar = keputusan pemilik.
- **Header & redirect** (`web/next.config.ts`): HSTS,
  `upgrade-insecure-requests`, `X-Permitted-Cross-Domain-Policies`;
  redirect URL lama `/generator|/paket-kreator|/prompt-pack` → `/produk`,
  `/iklan|/jasa-web|/jasa-chatbot|/kelas-ai` → `/jasa`,
  `/privasi.html` → `/privasi` (terverifikasi QA).
- **Banner demo/seed**: tampil bila mode seed (`isSeedMode()` di
  `lib/data.ts`, nama baru dari `useSeed`), environment preview, atau
  dipaksa `NEXT_PUBLIC_DEMO_BANNER=true`. Production tanpa
  `DATABASE_URL` tetap menyajikan seed **berlabel** — verifikasi env
  Vercel production masih pekerjaan pemilik/koordinator (NOT TESTED).
- **SEO/metadata**: layout metadata per halaman, loading per segmen,
  sitemap/robots diperbarui (termasuk `/ai`; `/undangan` noindex tidak
  dicantumkan).
- **Tooling**: ESLint 9 + `eslint-config-next`, config flat
  `web/eslint.config.mjs`, `npm run lint` = `eslint .` (0 error,
  7 warning `exhaustive-deps` `t`). QA script `web/tests/qa-final.mjs`.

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

## Information architecture: 6 hub terpadu (19 Des 2026)

Peta kelompok satu sumber di `web/src/lib/hubs.ts`, dirender oleh
`web/src/components/hub-ui.tsx` (tab, kartu, breadcrumb) di
`/jelajah` dan `/jelajah/[hub]`. Homepage, pil header, menu, footer,
dan bottom nav membaca peta yang sama. Hub hanya mengelompokkan
tautan + ringkasan; konten/data tetap satu sumber di halaman asal
(info-harian, kanal, direktori, pelayanan-publik, berita, kurs,
harga-pangan, lowongan). Kurs/IHSG/pangan/BBM/lowongan berada di
sub-bagian "Ekonomi & Harga Hari Ini" hub Cuaca & Info Harian;
Data Belitung berisi data daerah sendiri (direktori, geosite,
tambang, kebun, BPS/Satu Data/portal pemkab, dan
`/data-belitung/kecamatan` dari `web/src/lib/kecamatan-data.ts`).
