# Laporan Performa iTAP v2 — Fase 1–2 (19 Desember 2026)

Hanya angka yang benar-benar diukur yang ditulis sebagai hasil. **Lighthouse:
NOT TESTED** (tidak dijalankan di tahap ini) — tidak ada klaim skor.

## Hasil build lokal branch `redesign/itap-v2`

- `next build` di `web/` hijau pada pengujian Fase 2.
- First Load JS homepage: **161 kB**; shared JS: **103 kB**.
- Mode pengujian lokal: data seed in-memory + fetch live ke sumber eksternal
  (BMKG/Open-Meteo/dll), **bukan data DB production** — angka performa
  production bisa berbeda.

## Temuan audit (bukti kode/artefak)

- Bundle `.next/static` lokal saat audit ±2,3 MB (chunk framework terbesar
  216 KB) — wajar untuk Next.js; halaman klien besar (redaksi, penerjemah,
  detail jual-beli) perlu dicek saat redesign menyentuhnya.
- Aset `web/public`: musik MP3 1,17 MB dengan `preload="none"` (hanya dimuat
  saat diputar — baik), ±55 gambar (konten wisata/kuliner 150–225 KB/webp,
  `og.png` 268 KB), logo PNG 1,4 MB adalah aset terbesar di web — kandidat
  kompresi/konversi.
- Font Plus Jakarta Sans di-self-host `next/font` saat build: tanpa request
  Google Fonts dari browser, tanpa layout shift font eksternal.
- `seed-data.ts` (2.786 baris) dan `i18n.ts` (2.657 baris) besar; risiko ikut
  bundle klien bila diimpor komponen client — verifikasi per halaman belum
  dilakukan (NOT TESTED).
- Fetch eksternal server-side dengan timeout + cache (`unstable_cache`,
  snapshot DB refresh-saat-baca, gelombang cache 1 jam) sehingga halaman
  tidak menunggu semua sumber setiap request; fallback data lama/seed.
- Statis lama: HTML+CSS+JS ±150 KB dimuat sekaligus sebelum gambar, precache
  service worker ±70 aset — tidak terlayani di domain utama.

## Risiko performa

- Dua sistem cron menulis dua salinan data; kesegaran berbeda dapat membuat
  halaman tampak basi meski cepat.
- Proxy `/api/img` memakai `sharp` native; beban transformasi gambar belum
  diukur di production (NOT TESTED).
- Tidak ada PWA/service worker di `web/`: tidak ada cache offline/install;
  kunjungan ulang mengandalkan cache HTTP/CDN Vercel saja.

## NOT TESTED

Lighthouse (mobile/desktop), Core Web Vitals lapangan, kecepatan di Android
asli/jaringan Belitung, beban DB production, waktu respons API production,
performa halaman selain homepage setelah perubahan token. Semua masuk QC
fase berikutnya sebelum klaim performa apa pun.

## Pembaruan v2.1 (19 Desember 2026)

- Build produksi lokal hijau, typecheck hijau, lint 0 error (7 warning
  `exhaustive-deps` `t`). Angka First Load JS v2.1 tidak dicatat ulang di
  dokumen ini — jangan kutip angka Fase 1–2 (161 kB/103 kB) sebagai angka
  v2.1.
- **PWA**: service worker network-first halaman publik (selalu segar bila
  online, cache hanya cadangan offline), `/api` dan halaman pribadi tidak
  pernah di-cache — data harian tidak disajikan basi dari cache. Manifest
  + ikon existing 512/180 + `offline.html`.
- **Responsive**: overflow horizontal 0 terukur di 360/390/1280/1440
  (QA `web/tests/qa-final.mjs`) dan 360–430 + 1280–1536 pada
  `RESPONSIVE_QA.md`; nav desktop 11/11 tanpa scroll tersembunyi.
- **Loading states** per segmen mengurangi skeleton homepage yang salah
  konteks; metadata per halaman + sitemap/robots diperbarui.
- Proxy `/api/img`: baca body streaming berbatas 20 MB (memori fungsi
  terlindung dari respons raksasa), redirect manual maks 3 hop.
- Musik: elemen audio dibuat JS saat dibutuhkan (bukan di DOM awal);
  play/pause/preferensi terverifikasi QA lokal.
- **NOT TESTED tetap**: Lighthouse, Core Web Vitals, Android asli,
  offline sungguhan putus jaringan, beban DB/API production, link
  eksternal. Tidak ada klaim skor performa v2.1.
