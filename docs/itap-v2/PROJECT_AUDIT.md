# Audit Proyek iTAP Belitung — Fase 1 (19 Desember 2026)

Dokumen ini adalah hasil audit read-only Fase 1 master prompt iTAP v2, ditambah
ringkasan implementasi Fase 1–2 di branch `redesign/itap-v2`. Metode audit:
membaca kode/konfigurasi dan pemindaian lokal di repo
`putraanandateguh-TAP/itap-belitung` pada fondasi `9cec2bf` (head PR #64,
branch `desain-mockup-20261219`). Status "berfungsi" berarti terbukti dari
kode/jalur data; hal yang membutuhkan uji nyata ditandai **NOT TESTED**.
Nilai secret tidak dicetak di dokumen mana pun; hanya lokasi/jenisnya.

## Ringkasan eksekutif

1. Repo berisi **tiga produk sekaligus**:
   - `web/` — aplikasi Next.js 15 yang live di itapbelitung.my.id (Root
     Directory Vercel = `web`): 42 halaman, 94 route API, Supabase
     Auth+Postgres (Drizzle, ±33 tabel), 7 cron Vercel, i18n ID/EN, musik
     latar, AI Gemini, marketplace, kontributor/redaksi.
   - Situs statis lama di root repo (SPA satu halaman + sub-aplikasi
     generator/kasir/undangan/akun) yang **tidak lagi dilayani di domain
     utama**, tetapi masih menjadi sumber fitur yang belum termigrasi.
   - `mobile/` (Expo) + `android/` (WebView APK uji).
2. **Kesenjangan terbesar vs situs lama**: PWA/install + push notification,
   generator AI, kasir, undangan digital penuh, QRIS, PPOB, CCTV, data
   geografis/wilayah, trip statis, riwayat pencarian — semua masih hanya ada
   di root statis atau berupa halaman penampung di `web/`
   (lihat `FEATURE_INVENTORY.md`).
3. Keamanan `web/` relatif matang (CSP, header keamanan, cron secret
   fail-closed, rate limit, validasi sebelum tulis DB, JSON-LD di-escape).
   Risiko utama ada di situs statis lama: `innerHTML` ±120 titik dan lisensi
   kasir/generator berbasis `localStorage` yang bisa dipalsukan dari DevTools
   (lihat `SECURITY_AUDIT.md`).
4. Tidak ditemukan secret server (service_role / `sb_secret_` / API key AI /
   private key) tertanam sebagai nilai di repo; yang ada hanya penyebutan
   nama env/komentar. RLS: catatan audit 22 Nov 2026 menyatakan SAFE 33/33
   tabel; audit ini **tidak menguji ulang RLS live — NOT TESTED**.

## Struktur repo (bukti audit)

- 672 file tracked; ekstensi terbanyak `.ts` (183), `.webp` (152), `.tsx`
  (110), `.js` (41), `.json` (33), `.html` (32), `.sql` (22).
- `web/src` ±24.050 baris TS/TSX; statis root ±7.123 baris (banyak baris
  sangat panjang gaya minified).
- Teknologi `web/`: Next.js 15.1 App Router, React 19, TypeScript 5.7,
  Tailwind CSS v4, Drizzle ORM + `postgres`, Supabase (`@supabase/ssr`,
  `supabase-js`), `lucide-react`, `zod`, `sharp`, `@vercel/analytics`.
- Route `web/`: beranda, kanal (berita/kuliner/wisata/sejarah/budaya/
  legenda), artikel, budaya, cari, info harian (cuaca/salat/gempa/BBM/
  transport/darurat/kirim), harga pangan, kurs, lowongan, jual-beli + chat,
  AI + penerjemah, produk, jasa, kedai, undangan (penampung), akun,
  kontributor/redaksi, legal. API 94 route (admin, ai, articles, auth,
  contributions, cron ×7, daily, devices, img proxy, jobs, kedai/menu,
  license, listings, me, prices, products, rates, search, services, threads,
  translate, categories, dll).
- Redirect kompatibilitas di `web/next.config.ts`: `/berita|/wisata|/kuliner`
  → `/kanal/*`, `/daftar` → `/masuk`, `/akun` → `/pengaturan`, `/kasir/*` →
  `/kedai`, `/u/*` dan `/undangan/:path+` → `/undangan`. Rute jualan lama
  (`/generator`, `/kelas-ai`, `/jasa-web`, `/jasa-chatbot`, `/paket-kreator`,
  `/prompt-pack`, `/iklan`) **404** di web — belum ada redirect.

## Integrasi eksternal (server-side, pola umum timeout + fallback)

BMKG (cuaca Tanjung Pandan, timeout 8 dtk, snapshot DB), BMKG TEWS (gempa),
MyQuran/Kemenag (salat kab. 0905), Open-Meteo Marine (gelombang, timeout
5 dtk, cache 1 jam, gagal → kartu kosong jujur, berlabel sumber — bukan
BMKG), ADAT Belitung (harga pangan, scrape, tolak hasil <10 komoditas),
Yahoo Finance (IHSG/kurs/emas proksi COMEX, dilabeli), Google News RSS
(berita), Gemini (AI, fallback 3 model, tanpa kunci → 501 jujur), Supabase,
Resend (email, **tanpa timeout**), Meta WhatsApp OTP (fail-closed 503 selama
env kosong), Vercel Analytics. Dua sistem cron paralel: 7 cron Vercel
(menulis DB) + 5 workflow GitHub Actions (menulis `data/*.json` statis) —
sumber duplikasi dan risiko data basi berbeda umur.

## Implementasi Fase 1–2 di branch ini

Branch `redesign/itap-v2` berangkat dari `9cec2bf` (head PR #64) agar fondasi
mockup tidak hilang, dengan commit:

- `fd9b324` — token palet master prompt + Plus Jakarta Sans
  (`web/src/app/globals.css`, `layout.tsx`, `components/ui.tsx`).
- `4ae7566` — homepage 12 bagian dengan data nyata (`web/src/app/page.tsx`,
  `site-chrome.tsx`, `lib/data.ts`, `lib/i18n.ts`, `lib/sea-sun.ts`).
- `70cd1b8` — perbaikan musik latar: singleton, state sinkron audio, volume
  tersimpan (`web/src/components/music-player.tsx`).
- Commit dokumentasi `docs/itap-v2/` (dokumen ini dan 8 dokumen pendamping).

Homepage 12 bagian: header/nav; hero foto Belitung; pencarian; info cepat
(cuaca BMKG, gelombang Open-Meteo Marine berlabel sumber, salat,
terbit–terbenam perhitungan astronomi — 05.39–17.56 WIB pada 19 Des 2026);
Jelajahi iTAP; wisata pilihan; kuliner lokal; cerita & sejarah; berita
terbaru; data & info daerah (pangan/kurs/lowongan); produk & layanan digital
(produk/jasa/kedai nyata); footer informatif. Konten wisata/kuliner/cerita/
berita berasal dari artikel nyata, bukan data karangan.

## Masalah & risiko utama

- Duplikasi dua implementasi hampir semua fitur (statis vs web), dua skema
  Supabase, dua sistem cron, dua salinan data JSON.
- Nomor WhatsApp, harga, katalog produk tersebar hardcoded — rawan tidak
  sinkron. `seed-data.ts`/`i18n.ts`/`data.ts` file raksasa.
- Link internal `web/` bersih dari hasil pemindaian; rute jualan lama 404
  (di atas). Link eksternal tidak diuji live — NOT TESTED.
- Pengecualian API tanpa timeout: Resend dan WhatsApp-OTP; proxy `/api/img`
  mengikuti redirect tanpa validasi ulang URL akhir (risiko SSRF); rate limit
  in-memory tidak konsisten antar-instance serverless.
- PWA/push tidak ada di `web/` (pengguna live kehilangan install/offline/
  push yang dulu ada di statis).

## NOT TESTED (eksplisit)

Visual di browser/Android asli, musik di Android nyata, Lighthouse, data DB
production (pengujian lokal memakai seed + fetch live), RLS live, status env
produksi (demo banner, Gemini, Resend, Meta WhatsApp), link eksternal.
Rinciannya di `TEST_REPORT.md`.

## Rekomendasi urutan fase berikut (belum dieksekusi)

1. Putuskan nasib tiap fitur statis (migrasi/redirect/arsip) sebelum redesign
   menyentuh navigasi — keputusan pemilik.
2. PWA + push di `web/`.
3. Redirect 404 rute jualan lama.
4. Satukan sumber data/cron.
5. Arsipkan root statis ke branch/tag setelah migrasi; jangan hapus diam-diam.

Branch ini berhenti di Fase 1–2 untuk review pemilik. **Jangan merge ke
`main`/deploy production sebelum review Teguh.**
