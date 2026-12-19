# Changelog iTAP v2 — branch `redesign/itap-v2`

Format: commit terstruktur di atas fondasi `9cec2bf` (head PR #64, mockup
navy–turquoise–pasir 19 Des 2026). Branch ini **belum merge** dan **belum
deploy production**; menunggu review pemilik.

## Pengisian kekosongan data terverifikasi — 19 Desember 2026

Riset terverifikasi 19 Des 2026 dimasukkan persis berlabel sumber+tahun,
tanpa karangan. Belum merge/deploy. Desktop tidak diubah, musik utuh.

- **Data per desa** (`web/src/lib/kecamatan-data.ts`): 26 sel Tier A
  terisi — wisata 62→67/88 (Kota/Gedung Nasional, Padang/Kolong Kero,
  Gantung/Danau Nujau, Dendang rencana sawah apung berlabel RENCANA,
  Aik Madu potensi madu HKm berlabel POTENSI), komoditi 50→61/88,
  budaya 45→55/88.
- **Direktori** (`web/src/lib/directory-data.ts`): 52→90 entri; kategori
  baru Situs & Budaya (ikon Drama) 10 entri, wisata +14→24, tambang
  heritage +5→10, kebun +5→9, UMKM +4→13, geosite tetap 24. Tiap entri
  alamat+kecamatan+Google Maps query nama resmi+sumber.
- **Nomor penting/pelayanan**: PSC 119 lokal Belitung 0817-4119-119
  siaga 24 jam (versi 12 digit typo tidak dipakai); PDAM Belitung
  (0719) 21073 + PDAM Beltim (0719) 82079 berlabel telepon kantor
  Direktori BPS 2025 bukan hotline; DPMPTSP Beltim 0878-9990-0666
  (kop SK beltim.go.id); jam PPID Beltim Sen–Jum 08.00–16.00; jam
  BKPSDM Beltim per-unit (tidak digeneralisasi); tautan kanal resmi
  KSOP Tanjung Pandan + UPP Manggar via MaritimHUB Kemenhub dan situs
  RSUD Marsidi Judono + RSUD Muhammad Zein tanpa nomor karangan;
  panduan kanal + tautan Dispar (Makan Bedulang, Tanjung Pendam
  08.00–23.00 tiket Rp3.000, Museum Tanjung Pandan 08.00–16.00, Batu
  Mentas, kuliner khas). Layanan publik 35→41.
- **Tetap kosong berlabel**: Damkar/BPBD Belitung, Damkar Beltim, IGD
  RSUD, nomor Dishub, CCTV Beltim (hanya SPBU internal), jam/alamat
  Samsat Manggar, jam dinas umum — belum terverifikasi sumber resmi.
  BPBD Beltim 0878-6977-5023 tetap berlabel kebakaran lahan 24 jam.

## Kelompok terpadu Jelajahi iTAP + Data Belitung per kecamatan — 19 Desember 2026

Perintah Teguh: hal berkaitan dikelompokkan satu tab terpadu; Data
Belitung isinya tentang Belitung sendiri (bukan kurs/IHSG). Belum
merge/deploy.

- **6 hub terpadu** (`/jelajah` + `/jelajah/[hub]`, peta satu sumber
  `web/src/lib/hubs.ts`): Cuaca & Info Harian; Wisata & Geopark;
  Kuliner & UMKM; Cerita Belitong; Layanan Publik; Data Belitung.
  Tiap hub: tab 6 kelompok, breadcrumb, kartu sub-halaman berikon.
  Konten tetap di halaman asal (tidak diduplikasi); tautan silang
  untuk entri berkaitan (nomor penting, direktori, BBM).
- **Ekonomi & Harga Hari Ini** (kurs/IHSG/emas, harga pangan, BBM,
  lowongan) pindah jadi sub-bagian di Cuaca & Info Harian.
- **Data Belitung** = profil daerah, direktori lokasi, geosite/
  Geopark, tambang timah terverifikasi, kebun, BPS kedua kabupaten,
  Satu Data Beltim, portal pemkab.
- **12 kecamatan per desa** (`/data-belitung/kecamatan`): 88 desa/
  kelurahan, filter kabupaten/kecamatan + pencarian; penduduk,
  wisata, komoditi, budaya per desa berlabel sumber; kolom belum
  terverifikasi ditandai, tidak dikarang.
- Navigasi dirapikan: pil header Beranda + 6 hub + AI + Penerjemah
  (aktif mengikuti hub pemilik path), menu hamburger berkelompok
  per hub, footer kolom Jelajahi iTAP, bottom nav Jelajah ke
  `/jelajah`. Kartu Jelajahi homepage ke 6 hub; label tidak lagi
  overlap ikon/pecah kata (2 kolom HP kecil).
- Route lama tetap hidup; sitemap menambah /jelajah, 6 hub, dan
  /data-belitung/kecamatan.

## Nomor penting, CCTV, direktori, berita, panduan kanal — 19 Desember 2026

Permintaan Teguh sesudah review screenshot final. Belum merge/deploy.

- **Nomor Penting** (`/info-harian/darurat`, alias `/nomor-penting`):
  nasional (110/119/113/115/117/123/151/172/112 berlabel belum terbukti
  aktif lokal) + lokal Belitung (WA pengaduan RSUD Marsidi Judono, UDD
  PMI, Setda) + lokal Belitung Timur (BPBD karhutla 24 jam, Puskesmas
  Manggar), tiap nomor bersumber resmi + tanggal cek, tombol tel:/WA.
  Nomor tak terverifikasi (BPBD/Damkar Belitung, Damkar Beltim, IGD
  kedua RSUD, PDAM, Dishub, KSOP/UPP, PSC lokal yang digitnya
  inkonsisten di halaman resmi) tidak ditampilkan, dicatat sebagai
  celah. API emergency 118 -> 119 terverifikasi.
- **Tab CCTV** (`/info-harian/cctv`): 29 kamera Portal CCTV resmi
  Pemkab Belitung (cctv.belitung.go.id, terverifikasi hidup 19 Des
  2026) ditautkan ke halaman live resminya, tanpa embed stream (belum
  ada izin/dokumentasi embed). Belitung Timur: belum ada portal CCTV
  publik resmi terverifikasi; CCTV internal SPBU tidak ditampilkan.
- **Direktori Lokasi** (`/direktori`): 52 entri terverifikasi —
  24 geosite Geopark, 10 wisata, 9 UMKM, 5 tambang timah resmi/
  heritage, 4 kebun/agrowisata — seluruh 12 kecamatan kedua kabupaten
  terwakili, alamat + Google Maps (query nama/alamat resmi) + sumber
  tiap entri, filter kategori/kabupaten, dikelompokkan per kecamatan.
- **Laman Berita** (`/berita`, redirect lama ke kanal dihapus):
  seluruh berita satu laman, filter sumber/kategori, kredit sumber +
  link sumber asli tiap berita, label agregasi media.
- **Pelayanan Publik** (`/pelayanan-publik`): 35 layanan resmi kedua
  kabupaten (Capil, DPMPTSP/OSS/NIB, koperasi-UMKM, pariwisata,
  pendidikan, kesehatan/RSUD, Dishub, BPBD, Samsat, pajak daerah,
  sosial, perpustakaan/arsip, PPID/SIPPN/portal, BeSAdu Belitung, SP4N-LAPOR! Beltim) berikon asli, alamat/
  jam/nomor hanya bila resmi, Maps kantor, kait dua arah ke direktori/
  UMKM/wisata/nomor penting. Samsat Manggar + jam dinas belum
  terverifikasi, dinyatakan apa adanya.
- **Panduan kanal detail** budaya/sejarah/wisata/kuliner/legenda di
  halaman kanal + kotak link dinas resmi (Dispar Belitung, Geopark,
  Pemkab Beltim, Disparbudkepora, data UMKM, PPID, museum) di kanal
  dan artikel; kredit sumber panduan dicantumkan. Artikel DB tidak
  diubah; harga/jadwal tak terverifikasi tidak dicantumkan.

## v2.1 — 19 Desember 2026 (belum commit terstruktur/merge; menunggu PR #65)

Perubahan v2.1 di worktree branch `redesign/itap-v2` sesudah Fase 1–2.
Belum merge ke `main`, belum deploy production.

### Responsive Fase 2.1
- Nav desktop 11/11 item terlihat satu baris di 1280–1536px; mobile
  360–430px tanpa overflow horizontal; pencarian proporsional; kartu info
  cepat tanpa truncate pemotong label/sumber; safe-area bottom nav +
  footer; target sentuh mobile 44px (pil desktop 40px untuk mouse).
- Banner demo logika baru seed/preview/force: tampil bila mode seed aktif,
  environment preview, atau `NEXT_PUBLIC_DEMO_BANNER=true`; label seed
  tidak bisa disembunyikan, production ber-DB tidak berlabel demo.
  `useSeed` diganti nama `isSeedMode`. Bukti: `RESPONSIVE_QA.md`.

### Keamanan
- `/api/img`: redirect manual maks 3 hop dengan validasi ulang tiap hop +
  batas baca streaming 20 MB (`web/src/lib/img-proxy.ts`), unit test 6/6.
  Risiko sisa DNS rebinding dicatat, tidak diklaim tuntas.
- Timeout fetch server: Resend 8 dtk, WhatsApp OTP 10 dtk, hapus akun
  10 dtk, dan fetch server lain (`AbortSignal.timeout`).
- Rate limit diperluas ke 25 route + header `Retry-After` + sweep/cap
  bucket 5000; batas in-memory per instance didokumentasikan (store
  bersama berbayar = keputusan pemilik).
- Header: HSTS, `upgrade-insecure-requests`,
  `X-Permitted-Cross-Domain-Policies`. Cron secret constant-time.
- Redirect URL lama terverifikasi: `/generator`, `/paket-kreator`,
  `/prompt-pack` → `/produk`; `/iklan`, `/jasa-web`, `/jasa-chatbot`,
  `/kelas-ai` → `/jasa`; `/privasi.html` → `/privasi`.

### Fitur stub jadi nyata + lokal perangkat
- AI feedback + simpan itinerary: implementasi nyata (auth, ownership,
  validasi, rate limit; 503 jujur tanpa DB). `reason` feedback belum
  tersimpan — butuh migrasi kolom (keputusan pemilik).
- PWA: manifest + ikon existing /icon.png 512 + /apple-icon.png 180, `sw.js`
  network-first halaman publik (`/api` + halaman pribadi tak pernah
  di-cache), `offline.html`, update terkontrol tombol muat ulang.
  Push notification belum (VAPID/env).
- Riwayat pencarian lokal + bookmark artikel lokal
  (`/artikel/tersimpan`): hanya `localStorage`, bisa dihapus; sinkron
  akun belum.
- Undangan builder lokal gratis tanpa server; layanan penuh
  RSVP/tautan tamu/amplop belum (DB+pembayaran+keputusan).

### Visual/SEO/a11y/perf + lint
- 51 file halaman/komponen diselaraskan token; metadata layout per
  halaman; loading states per segmen; token warna kanal; sitemap/robots
  diperbarui; alt/label/target sentuh diperbaiki.
- ESLint 9 + `eslint-config-next`, config flat `web/eslint.config.mjs`:
  0 error, 7 warning `exhaustive-deps` variabel `t`.

### QA v2.1
- Build hijau, typecheck hijau, lint 0 error, unit license 17/17 +
  img-proxy 6/6. Script `web/tests/qa-final.mjs`: homepage 12 bagian,
  54/54 link internal, overflow 0 di 360/390/1280/1440, axe 0 violations
  di `/`, `/cari`, `/info-harian` (setelah fix aria logo), musik
  play/pause/preferensi jalan (audio dibuat JS, bukan DOM awal),
  manifest/SW/offline/redirect PASS.
- NOT TESTED: Android asli, offline sungguhan putus jaringan, RLS/DB
  production live, Lighthouse, E2E existing penuh, link eksternal.
- Blocked/keputusan pemilik: merge PR #65 + deploy production; QRIS
  dinamis, PPOB transaksi, CCTV, push (VAPID/env), WhatsApp OTP aktif
  (env Meta), port AI generator berlisensi/BYOK + biaya, kasir/POS penuh,
  undangan penuh, hapus backup sensitif ter-track + XSS statis lama,
  rate-limit store bersama berbayar, migrasi kolom `reason`, verifikasi
  env Vercel production (`DATABASE_URL`).

### Dokumentasi v2.1
- 16 dokumen `docs/itap-v2/` diperbarui ke keadaan setelah implementasi
  v2.1 (9 dokumen lama + FEATURE_RECOVERY_ROADMAP, DATABASE_MAP,
  API_INVENTORY, TECHNICAL_DEBT, RESPONSIVE_QA, VISUAL_AUDIT,
  SECURITY_PRIORITIES).

## Fase 1–2 — 19 Desember 2026

### `fd9b324` feat(design): token palet master prompt + Plus Jakarta Sans
- Token Deep Navy `#082C50`, Turquoise `#16B8AD` (aksen saja; teks turunan
  `#0E7870`), Sand `#F1E7D5`, Coral `#F47C61` (teks turunan `#AB5744`), putih
  di `web/src/app/globals.css`, lengkap aturan kontras WCAG terhitung.
- Plus Jakarta Sans via `next/font` self-host di `web/src/app/layout.tsx`.
- Penyesuaian komponen dasar `web/src/components/ui.tsx` ke token baru.

### `4ae7566` feat(home): homepage 12 bagian master prompt, data nyata
- Header/nav, hero foto Belitung, pencarian, info cepat (cuaca BMKG,
  gelombang Open-Meteo Marine berlabel sumber, salat, terbit–terbenam
  astronomi), Jelajahi iTAP, wisata pilihan, kuliner lokal, cerita &
  sejarah, berita terbaru, data & info daerah (pangan/kurs/lowongan),
  produk & layanan digital (produk/jasa/kedai), footer informatif.
- Konten dari artikel/data nyata; string baru ID/EN di `web/src/lib/i18n.ts`;
  dukungan data di `web/src/lib/data.ts` dan `web/src/lib/sea-sun.ts`.

### `70cd1b8` fix(musik): singleton, state sinkron audio, volume tersimpan
- Satu instance Audio bersama (anti-duplikasi antar halaman), state UI
  sinkron event audio, slider volume desktop tersimpan
  (`itap_music_volume`), MediaSession untuk kontrol Android, autoplay tetap
  tidak dipaksa. Musik latar dipertahankan sesuai mandat.

### Dokumentasi Fase 1–2 (`docs/itap-v2/`)
- `PROJECT_AUDIT.md`, `FEATURE_INVENTORY.md`, `DESIGN_SYSTEM.md`,
  `ARCHITECTURE.md`, `SECURITY_AUDIT.md`, `PERFORMANCE_REPORT.md`,
  `TEST_REPORT.md`, `CHANGELOG.md`, `DEPLOYMENT_GUIDE.md` — berbasis bukti
  audit, NOT TESTED eksplisit, tanpa nilai secret.

## Fondasi (bukan bagian branch ini, tidak diubah)

- `9cec2bf` — mockup navy–turquoise–pasir, hero wisata, info cepat asli,
  bottom nav mobile (PR #64, belum merge saat branch ini dibuat).
- Di bawahnya `main` production per 19 Des 2026 (termasuk PR #56–#63: fix tab
  kosong/eror, Info Harian realtime, ChatHPT, Vercel Analytics, ikon resmi,
  footer medsos).

## Belum dikerjakan (fase berikut, menunggu review/keputusan pemilik)

(Diperbarui v2.1: PWA dasar, redirect rute lama, timeout, dan validasi
redirect proxy gambar sudah dikerjakan — lihat entri v2.1 di atas.) Masih
belum: push notification, migrasi generator/kasir/undangan penuh/QRIS/
PPOB/CCTV, Lighthouse, uji Android asli, red-team RLS live, merge PR #65
+ deploy production.
- 19 Des 2026 revisi mobile pasca-review: ruang bawah konten diperbesar (footer 9.5rem+safe-area, scroll-padding-bottom), indikator geser fade+chevron dinamis navigasi pil + baris kanal, bottom nav tinggi stabil anti-lompat. Desktop tidak diubah.
