# Design System iTAP v2 — Fase 2 (19 Desember 2026)

Sumber kebenaran token: `web/src/app/globals.css` (variabel CSS + `@theme`
Tailwind v4). Jangan hardcode hex di komponen; pakai variabel/class token.
Implementasi: commit `fd9b324` (token + font), `4ae7566` (homepage),
`70cd1b8` (musik) di branch `redesign/itap-v2`.

## Palet master prompt

| Token | Nilai | Peran |
|---|---|---|
| Deep Navy | `#082C50` (`--color-navy`, `--color-surface-dark`) | Header, hero, teks utama di latar terang, latar gelap |
| Turquoise | `#16B8AD` (`--color-turquoise`, `--color-accent-light`) | **Aksen/latar saja** — dilarang untuk teks di latar terang |
| Turquoise ink (turunan) | `#0E7870` (`--color-turquoise-ink`, `--color-accent`) | Teks/tautan/ikon bermakna di latar terang |
| Sand Beige | `#F1E7D5` (`--color-sand`; tint lembut `--color-sand-soft #FAF3E6`, latar halaman `--color-page #FAF6EE`) | Latar lembut; teks di atasnya ink/muted/navy saja |
| Coral | `#F47C61` (`--color-coral`) | **Aksen/latar saja** |
| Coral ink (turunan) | `#AB5744` (`--color-coral-ink`) | Teks coral di latar terang |
| White | `#FFFFFF` | Latar kartu/permukaan |
| Emas legacy | `#F2B632` (`--color-gold`) | Hanya aksen logo/legacy, bukan palet utama, bukan warna teks di putih |

Token pendukung: `--color-text #0F172A`, `--color-text-muted #475569`,
`--color-text-muted-on-dark #A8C3D8`, `--color-border #E7DFD2`,
`--color-border-input #64748B`, status danger/success/warning beserta
permukaannya. Aturan kontras dihitung WCAG dan ditulis di kepala
`globals.css`:

- Turquoise `#16B8AD` di putih hanya 2,47:1 → teks memakai turunan
  `#0E7870` (5,33:1 di putih). Teks di atas turquoise memakai navy (5,71:1);
  turquoise di atas navy juga 5,71:1 (label besar di header).
- Coral `#F47C61` di putih 2,66:1 → teks memakai `#AB5744` (5,03:1); teks di
  atas coral memakai navy (5,32:1).
- Putih di atas navy 14,13:1; muted-on-dark di atas navy 7,71:1.

## Tipografi

Plus Jakarta Sans via `next/font/google` di `web/src/app/layout.tsx`
(variabel `--font-jakarta`), di-self-host otomatis oleh Next.js saat build —
browser tidak meminta ke Google Fonts. `--font-sans` jatuh ke system-ui dst.
bila font gagal. Skala teks: xs 12/16, sm 14/20, base 16/24, lg 20/28,
xl 28/34, display 40/44.

## Spacing, radius, bayangan, gerak, layout

- Spacing basis 4px: `--space-0…24` (0, 4, 8, 12, 16, 20, 24, 32, 40, 48,
  64, 80, 96).
- Radius: sm 6, md 10, lg 16, xl 24, kartu besar `--radius-card` 28, pill 999.
- Bayangan ber-tint navy: `--shadow-sm`, `--shadow-card`, `--shadow-pop`.
- Gerak: fast 120ms, base 200ms, slow 300ms, easing
  `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Layout: lebar maks 1200px, header web 64px, header mobile 56px, bottom nav
  64px, sidebar CMS 240px. Mobile-first; navigasi bawah di mobile.

## Homepage 12 bagian (commit `4ae7566`)

1. Header/nav (chrome bersama, termasuk tombol musik).
2. Hero foto wisata Belitung.
3. Pencarian (kotak cari + pintasan jelajah).
4. Info cepat: cuaca BMKG, gelombang Open-Meteo Marine (berlabel sumber,
   bukan BMKG), salat berikutnya, terbit–terbenam perhitungan astronomi
   Tanjung Pandan (05.39–17.56 WIB pada 19 Des 2026).
5. Jelajahi iTAP.
6. Wisata pilihan — artikel wisata nyata.
7. Kuliner lokal — artikel kuliner nyata.
8. Cerita & sejarah — artikel nyata.
9. Berita terbaru — artikel berita nyata.
10. Data & info daerah — harga pangan, kurs, lowongan nyata.
11. Produk & layanan digital — produk, jasa, kedai nyata.
12. Footer informatif (termasuk tautan medsos resmi).

Komponen bersama: `site-chrome.tsx` (header/nav/bottom-nav/footer),
`ui.tsx`, `home-ui.tsx`, `daily-ui.tsx`, `article-card.tsx`,
`official-links.tsx` (ikon resmi), `music-player.tsx`. Ikon memakai
`lucide-react`/ikon resmi, bukan emoji.

## Musik latar (commit `70cd1b8`) — dilarang dihapus

- Satu instance `Audio` bersama (module singleton + hitung mount) di
  `web/src/components/music-player.tsx`; tidak ada duplikasi antar halaman.
- State UI sinkron dengan event audio sebenarnya (play/pause/error), bukan
  asumsi klik.
- Volume bisa diatur (slider desktop; di HP tombol volume perangkat),
  tersimpan di `localStorage` kunci `itap_music_volume`, menjadi target fade
  1.500 ms. Preferensi on/off di kunci `itap_music` (kompatibel format lama).
- MediaSession API untuk kontrol play/pause di notifikasi/layar kunci Android
  bila tersedia.
- Autoplay tidak dipaksa: bila preferensi on, mulai pada interaksi pertama,
  patuh kebijakan autoplay Android/Chrome. `preload="none"` agar tidak
  membebani load awal (file ±1,17 MB hanya dimuat saat diputar).

## Aksesibilitas (sinyal statis audit; uji nyata NOT TESTED)

Skip-link `#konten`, `aria-label` luas, `focus-visible`, bottom nav berlabel,
e2e axe di beranda/info harian (tidak dijalankan ulang di tahap ini).
Kelemahan tercatat: sebagian `<img>` mentah vs `next/image`, target sentuh
header 40px (di bawah anjuran 44–48px), `prefers-reduced-motion` belum
terverifikasi menyeluruh. Visual browser/Android asli: **NOT TESTED**.

## Pembaruan v2.1 (19 Desember 2026)

- **Penyelarasan token menyeluruh**: 51 file halaman/komponen diselaraskan
  ke token di `globals.css`; warna kanal kini token (`lib/channel-style.ts`
  memetakan ke token, bukan palet Tailwind mentah bebas). Jangan hardcode
  hex/class palet baru di komponen.
- **Responsive Fase 2.1**: nav desktop 11/11 item satu baris di
  1280–1536px (pil kompak ≥lg, tidak ada item dihilangkan); mobile
  360–430px tanpa overflow horizontal, pil digeser dengan fade petunjuk,
  pil aktif ter-geser otomatis ke area terlihat; search bar proporsional
  (placeholder utuh di 360px); kartu info cepat tanpa truncate yang
  memotong label/sumber; safe-area (`viewportFit: cover`, bottom nav +
  padding footer memakai `env(safe-area-inset-bottom)`); target sentuh
  mobile ≥44px (pengecualian terukur: pil nav desktop 40px untuk mouse,
  skip-link sr-only). Bukti per viewport: `RESPONSIVE_QA.md`.
- **Banner demo**: logika seed/preview/force (tampil bila mode seed aktif,
  environment preview, atau `NEXT_PUBLIC_DEMO_BANNER=true`); teks banner
  dinetralkan, tidak lagi mengklaim data palsu.
- **Metadata & loading**: layout metadata per halaman (judul + noindex
  halaman privat), `loading.tsx` per segmen + komponen `page-loading`,
  sitemap/robots diperbarui.
- **Aksesibilitas**: alt/label/target sentuh diperbaiki; axe 0 violations
  di `/`, `/cari`, `/info-harian` pada QA lokal v2.1 (setelah fix aria
  logo). Android asli dan Lighthouse tetap **NOT TESTED**.
- **PWA**: manifest `theme_color` navy `#082c50`, `background_color`
  `#faf6ee`, ikon existing /icon.png 512 + /apple-icon.png 180; `offline.html`
  halaman cadangan; update service worker terkontrol lewat tombol muat
  ulang (bukan reload paksa).
- Musik latar tetap dipertahankan utuh; QA v2.1 membuktikan
  play/pause/preferensi jalan (elemen audio dibuat JS, bukan di DOM awal).
