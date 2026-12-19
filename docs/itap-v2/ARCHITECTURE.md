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

`web/`: tidak ada manifest/service worker/install prompt/push. Root statis:
lengkap (manifest standalone, SW precache ±70 aset, offline fallback, Web
Push; generator & kasir punya manifest/SW sendiri). Migrasi PWA+push ke web
adalah pekerjaan fase berikut.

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
