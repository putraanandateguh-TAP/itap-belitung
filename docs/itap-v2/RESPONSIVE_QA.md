# RESPONSIVE QA — iTAP v2.1 Fase 2.1 (19 Des 2026)

Metode: build produksi lokal `web/` (`npm run build` hijau, tanpa env DB →
mode seed), `next start` port 3100, headless Chromium (Playwright) mengukur
DOM homepage di 9 viewport + screenshot. Yang tidak diuji ditulis NOT TESTED.

## Hasil per viewport (homepage)

| Viewport | scrollWidth vs innerWidth | Nav pil terlihat | Input cari | Hasil |
|---|---|---|---|---|
| 1536 | 1536 = 1536 | 11/11, 1 baris | 931px | PASS |
| 1440 | 1440 = 1440 | 11/11, 1 baris | 931px | PASS |
| 1366 | 1366 = 1366 | 11/11, 1 baris | 931px | PASS |
| 1280 | 1280 = 1280 | 11/11, 1 baris | 931px | PASS |
| 430 | 430 = 430 | 4/11 awal, sisanya geser | 227px | PASS |
| 412 | 412 = 412 | 4/11 awal, sisanya geser | 209px | PASS |
| 390 | 390 = 390 | 3/11 awal, sisanya geser | 219px | PASS |
| 375 | 375 = 375 | 3/11 awal, sisanya geser | 204px | PASS |
| 360 | 360 = 360 | 3/11 awal, sisanya geser | 189px | PASS |

Bukti tambahan:
- Pil aktif jauh dari kiri (`/kanal/legenda`, 390px): ter-geser otomatis ke
  posisi left=119 right=225 (terlihat penuh, indikator turquoise aktif).
- Akhir halaman 390px: footerBottom=732 < bottomNavTop=768 → bottom nav
  tidak menutupi konten (footer padding-bottom 112px + safe-area).
- Search berfungsi: isi "wisata" → submit → `/cari?q=wisata` (390px).
- Placeholder "Cari tentang Belitung…" tampil utuh di 360–430px (sebelumnya
  "Cari apa saja tente…" terpotong).
- Target sentuh mobile: tombol header/musik/cari/menu, pil nav, chip
  pencarian, tautan menu & footer, item bottom nav semuanya ≥44px.
  Pengecualian terukur: pil nav desktop 40px (mouse, ≥lg) dan tautan
  lewati-ke-konten (sr-only sampai fokus).
- Kartu info cepat: label/nilai/catatan tidak lagi terpotong truncate
  (sebelumnya "Gelombang la…", "Salat berikutn…"); sumber tetap tampil
  (BMKG, Open-Meteo Marine, KAB. BELITUNG, perhitungan astronomi) +
  baris "Cuaca Diperbarui pukul … · Salat Diperbarui pukul …".
- Screenshot: `screenshot-v21-desktop-1440.png`,
  `screenshot-v21-mobile-390.png` (folder ini); 1280 + 360 dicek visual
  dari file sementara.

Bug overflow yang ditemukan & diperbaiki selama pengujian:
1. Mobile scrollWidth 505px di semua lebar HP — grid kartu info daerah
   tanpa `grid-cols-1` eksplisit sehingga track implicit selebar
   max-content (489px). Diperbaiki di grid info/berita/produk/footer +
   `min-w-0`.
2. 360px scrollWidth 372px — baris logo+aksi header meluber setelah tombol
   dinaikkan ke 44px. Logo/badge/gap dikompres di layar kecil.

## Perubahan file (branch redesign/itap-v2; status commit mengikuti PR #65)

- `web/src/components/site-chrome.tsx` — pil nav: ≥lg kompak (13px,
  px-2.5, ikon 14px) + `flex-wrap` tengah sehingga 11/11 item terlihat
  1 baris di 1280–1536 (kontainer 1200px), tidak ada item dihilangkan;
  <lg tetap digeser + fade kanan sebagai petunjuk; pil 44px mobile /
  40px desktop; tombol header 44px; logo kompres <400px; menu & footer
  link ≥44px mobile; bottom nav `bottom: calc(0.75rem +
  env(safe-area-inset-bottom))`, item min-h-11; footer padding-bottom
  `calc(7rem + safe-area)` mobile; `SiteFooter` menerima prop `showDemo`.
- `web/src/app/page.tsx` — search bar (ikon disembunyikan <400px, tombol
  Jelajahi px-4 mobile tanpa panah, chip 44px), kartu info cepat tanpa
  truncate + ikon/nilai lebih kecil di HP, `grid-cols-1` eksplisit +
  `min-w-0` anti-overflow, tautan section/info ≥44px mobile.
- `web/src/app/layout.tsx` — `viewportFit: "cover"` + themeColor;
  logika banner demo baru (di bawah).
- `web/src/components/music-player.tsx` — tombol musik 44px (fitur utuh).
- `web/src/lib/i18n.ts` — placeholder lebih pendek; teks banner demo
  dinetralkan (tidak lagi mengklaim "M0–M3 data palsu").
- `web/.env.example` — dokumentasi perilaku banner baru.
- DATABASE_URL `:6543` / `getDb()` `max:1` tidak diubah; tidak ada fitur
  atau musik yang dihapus.

## Temuan banner demo / env / seed

Logika lama SALAH arah: banner tampil kecuali
`NEXT_PUBLIC_DEMO_BANNER=false` — tidak peduli DB tersambung atau tidak.
Akibatnya production ber-DB tetap berlabel demo bila env lupa diset, dan
mode seed bisa disembunyikan labelnya dengan menyet "false" (seed tampil
seolah production).

Logika baru (server, `layout.tsx`): banner + penanda footer tampil bila
salah satu benar — (a) mode seed aktif (tanpa `DATABASE_URL` dan
`ITAP_ALLOW_SEED_FALLBACK` bukan "false", sama persis dengan `isSeedMode()` (nama baru dari `useSeed`)
di `lib/data.ts`), (b) `VERCEL_ENV` preview/development, atau (c) dipaksa
`NEXT_PUBLIC_DEMO_BANNER=true`. Production ber-DB = tanpa banner walau
env belum diset; "false" tidak bisa menyembunyikan label saat data seed.

Keadaan env lokal saat pengujian (apa adanya, tanpa nilai secret): tidak
ada `.env.local` di worktree, hanya `.env.example`; `DATABASE_URL` tidak
terisi → mode seed → banner tampil di screenshot lokal. Itu benar untuk
lokal. Env Vercel production/preview TIDAK diperiksa di fase ini
(NOT TESTED) — perlu verifikasi koordinator/pemilik: pastikan production
punya `DATABASE_URL` (pooler :6543) dan preview tidak memakai DB
production tanpa label (label kini otomatis di preview).

Catatan seed lain: fallback seed hanya aktif tanpa `DATABASE_URL`;
bila `DATABASE_URL` terisi tapi DB kosong/gagal, tidak ada fallback seed
(bagian tampil empty state / error jujur) — perilaku lama, tidak diubah.

## NOT TESTED / belum beres (jujur)

- Android/iPhone asli (notch safe-area nyata, keyboard Android, gestur
  geser pil) — hanya headless Chromium.
- Halaman selain homepage + `/kanal/legenda` + `/cari` (audit Fase 3).
- Env Vercel nyata (production/preview) dan DB production.
- Pil nav desktop 40px (<44) — disengaja untuk mouse; bila pemilik mau
  44px juga di desktop, baris nav jadi lebih tinggi.
- Tautan teks kecil lain di badan halaman (mis. daftar berita) belum
  diaudit target sentuhnya satu per satu.

## Konfirmasi QA final v2.1 (19 Desember 2026)

Script `web/tests/qa-final.mjs` mengonfirmasi hasil Fase 2.1 di atas:
homepage 12 bagian, 54/54 link internal, overflow horizontal 0 di
360/390/1280/1440, axe 0 violations di `/`, `/cari`, `/info-harian`
(setelah fix aria logo), musik play/pause/preferensi jalan (elemen audio
dibuat JS, bukan di DOM awal), manifest/service worker/offline/redirect
URL lama PASS. Build + typecheck hijau, lint 0 error (7 warning
`exhaustive-deps` `t`), unit license 17/17 + img-proxy 6/6.

Penyelarasan visual v2.1 (51 file halaman/komponen ke token, metadata per
halaman, loading per segmen, token warna kanal, alt/label/target sentuh)
tidak mengubah kesimpulan viewport di atas. Tetap **NOT TESTED**: Android
asli (safe-area notch, keyboard, gestur), offline sungguhan putus
jaringan, Lighthouse, E2E existing penuh, link eksternal, env/DB
production live. Merge PR #65 + deploy production menunggu pemilik.

## Revisi mobile pasca-review screenshot (19 Des 2026)
Desktop APPROVED visual oleh Teguh; revisi minor mobile saja:
1. Ruang bawah konten: padding-bottom footer mobile 7rem → 9.5rem + `env(safe-area-inset-bottom)`; `scroll-padding-bottom: 7.5rem + safe-area` di html (<768px) agar anchor/scroll berhenti di atas bottom nav.
2. Indikator geser horizontal: navigasi pil header kini fade + chevron dinamis di tepi yang masih punya menu tersembunyi (hilang saat mentok), baris kartu kanal beranda fade + chevron chip (<lg). Semua 11 menu pil tetap bisa diakses sampai menu terakhir (Penerjemah).
3. Bottom nav: offset `0.75rem + env(safe-area-inset-bottom)` dipertahankan (aman gesture bar), tinggi minimum stabil 4rem, `transform-gpu` anti-lompat.
Bukti headless Chromium viewport 360/375/390/414/430 (tinggi 800): overflow horizontal 0px semua; scroll paling bawah konten terakhir footer berakhir 95px di atas tepi atas bottom nav (tidak tertutup); menu terakhir pil terlihat penuh setelah digeser; target sentuh bottom nav 51–56px. Android asli/gesture bar nyata: NOT TESTED.
