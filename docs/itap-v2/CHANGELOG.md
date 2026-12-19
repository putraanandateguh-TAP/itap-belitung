# Changelog iTAP v2 — branch `redesign/itap-v2`

Format: commit terstruktur di atas fondasi `9cec2bf` (head PR #64, mockup
navy–turquoise–pasir 19 Des 2026). Branch ini **belum merge** dan **belum
deploy production**; menunggu review pemilik.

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

Fase 3 redesign halaman lain, PWA/push, migrasi/redirect fitur statis
(generator/kasir/undangan/QRIS/PPOB/CCTV), redirect rute jualan lama 404,
timeout Resend/WhatsApp-OTP, validasi redirect proxy gambar, Lighthouse,
uji Android asli, red-team RLS live.
