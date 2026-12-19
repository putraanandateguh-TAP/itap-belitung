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
  `/prompt-pack`, `/iklan`) saat audit Fase 1 **404** di web — **diperbaiki
  v2.1** dengan redirect terverifikasi (lihat bagian v2.1 di akhir).

## Integrasi eksternal (server-side, pola umum timeout + fallback)

BMKG (cuaca Tanjung Pandan, timeout 8 dtk, snapshot DB), BMKG TEWS (gempa),
MyQuran/Kemenag (salat kab. 0905), Open-Meteo Marine (gelombang, timeout
5 dtk, cache 1 jam, gagal → kartu kosong jujur, berlabel sumber — bukan
BMKG), ADAT Belitung (harga pangan, scrape, tolak hasil <10 komoditas),
Yahoo Finance (IHSG/kurs/emas proksi COMEX, dilabeli), Google News RSS
(berita), Gemini (AI, fallback 3 model, tanpa kunci → 501 jujur), Supabase,
Resend (email; saat audit tanpa timeout, **v2.1: timeout 8 dtk**), Meta
WhatsApp OTP (fail-closed 503 selama env kosong; **v2.1: timeout 10 dtk**), Vercel Analytics. Dua sistem cron paralel: 7 cron Vercel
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

## Pembaruan v2.1 — setelah implementasi (19 Desember 2026)

Bagian ini memperbarui audit Fase 1–2 di atas; pernyataan lama yang
bertentangan dengan bagian ini dianggap superseded. Branch
`redesign/itap-v2`, **belum merge/deploy production** (menunggu PR #65 +
persetujuan pemilik).

- **Responsive Fase 2.1 selesai**: nav desktop 11/11 item terlihat di
  1280–1536px, mobile tanpa overflow horizontal 360–430px, pencarian,
  kartu info cepat, safe-area, target sentuh 44px. Banner demo logika baru:
  tampil bila mode seed aktif, environment preview, atau dipaksa
  `NEXT_PUBLIC_DEMO_BANNER=true` — label seed tidak bisa disembunyikan
  dengan `"false"`, dan production ber-DB tidak berlabel demo. Detail:
  `RESPONSIVE_QA.md`.
- **Keamanan**: `/api/img` memvalidasi redirect manual maks 3 hop per hop +
  batas baca streaming 20 MB (`web/src/lib/img-proxy.ts`, unit test 6/6);
  timeout Resend 8 dtk, WhatsApp OTP 10 dtk, hapus akun 10 dtk, dan fetch
  server lain; rate limit diperluas (25 route) + header `Retry-After` +
  cap bucket (batas in-memory per instance tetap ada, didokumentasikan);
  header HSTS + `upgrade-insecure-requests` + `X-Permitted-Cross-Domain-Policies`;
  redirect URL lama terverifikasi: `/generator`, `/paket-kreator`,
  `/prompt-pack` → `/produk`; `/iklan`, `/jasa-web`, `/jasa-chatbot`,
  `/kelas-ai` → `/jasa`; `/privasi.html` → `/privasi`.
- **Stub AI jadi nyata**: feedback AI + simpan itinerary terimplementasi
  (auth, ownership, validasi, rate limit; 503 jujur tanpa DB). Alasan bebas
  (`reason`) feedback belum tersimpan — butuh migrasi kolom, keputusan
  pemilik.
- **PWA di `web/`**: manifest + ikon existing /icon.png 512 + /apple-icon.png 180,
  `sw.js` network-first halaman publik, `/api` dan halaman pribadi tidak
  pernah di-cache, `offline.html`, update terkontrol lewat tombol muat
  ulang. Push notification belum ada (butuh VAPID/env).
- **Lokal di perangkat**: riwayat pencarian + bookmark artikel
  (`/artikel/tersimpan`) hanya `localStorage`, bisa dihapus; sinkron akun
  belum. Undangan builder lokal gratis tanpa server; layanan penuh
  RSVP/tautan tamu/amplop belum.
- **Visual/SEO/a11y/perf**: 51 file halaman/komponen diselaraskan token,
  metadata layout per halaman, loading states per segmen, token warna
  kanal, sitemap/robots diperbarui, alt/label/target sentuh diperbaiki.
- **Lint**: ESLint 9 + `eslint-config-next`, config flat, 0 error,
  7 warning `exhaustive-deps` variabel `t`; `useSeed` diganti nama
  `isSeedMode`.
- **QA**: build + typecheck hijau, lint 0 error, unit license 17/17 +
  img-proxy 6/6, script `web/tests/qa-final.mjs`: homepage 12 bagian,
  54/54 link internal, overflow 0 di 360/390/1280/1440, axe 0 violations
  di `/`, `/cari`, `/info-harian` (setelah fix aria logo), musik
  play/pause/preferensi jalan (elemen audio dibuat JS, bukan di DOM awal),
  manifest/SW/offline/redirect PASS. Detail: `TEST_REPORT.md`.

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
