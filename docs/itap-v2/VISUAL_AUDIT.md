# AUDIT VISUAL FASE 3 — iTAP v2.1 

- Tanggal: 19 Desember 2026. Worktree `~/workspace/itap-v2-worktree`, branch `redesign/itap-v2` @ `41714b5`, app `web/`.
- Metode: baca kode (layout/token/komponen/42 `page.tsx`) + pemindaian pola. **Tidak mengubah kode, tidak build, tidak render browser** — temuan visual = bukti class/struktur; hasil piksel nyata = NOT TESTED (Fase 2.1/10).
- Acuan: `MASTER_PROMPT_V2.1.md` (navy `#082C50`/turquoise `#16B8AD`/sand `#F1E7D5`/coral `#F47C61`, Plus Jakarta Sans), `docs/itap-v2/PROJECT_AUDIT.md`, `AUDIT_NOTES.md` — diverifikasi ulang ke kode head saat ini (sudah ada Fase 1–2: token + homepage 12 bagian + fix musik; catatan lama soal Inter/palet campuran sudah tidak berlaku).

## Fondasi bersama (yang sudah konsisten)

- **Satu layout untuk semua halaman**: `web/src/app/layout.tsx` — banner demo kondisional, `SiteHeader`, `<main id="konten" class="mx-auto w-full max-w-[1200px] px-4">`, `SiteFooter`, `BottomNav`. Tidak ada layout per-segmen kecuali `masuk/layout.tsx` (hanya metadata). Jadi header/footer/nav/bottom-nav identik di 42 halaman — konsistensi chrome terjamin struktural.
- **Token terpusat**: `web/src/app/globals.css` — palet master prompt + turunan kontras-aman (`--color-turquoise-ink #0E7870` 5,33:1, `--color-coral-ink #AB5744` 5,03:1, larangan teks turquoise/coral murni di latar terang terdokumentasi), skala teks/spacing/radius/shadow/motion, `@theme inline` untuk Tailwind v4. Font Plus Jakarta Sans via `next/font` (`layout.tsx:15-19`, self-host, swap).
- **Komponen bersama**: `components/ui.tsx` (Button/ButtonLink/Field/TextInput/TextArea/SelectInput/Switch/Badge/StatusBadge/Banner/EmptyState/skeleton/Pagination/LanguagePicker), `daily-ui.tsx` (DailyStamp/DailyEmpty/DailyUnparsed), `home-ui.tsx`, `article-card.tsx`, `listing-card.tsx`, `site-chrome.tsx` (359 baris). 27 dari 42 halaman mengimpor `ui.tsx`; sisanya delegasi ke client component lokal (ai/cari/penerjemah/kontributor-tulis) atau halaman teks sederhana (privasi/ketentuan/darurat/jasa/info-harian hub).
- **Hardcode warna nyaris nol di halaman**: hanya 1 hex di seluruh `web/src/app` (`redaksi/page.tsx`). Pengecualian sistematis: `lib/channel-style.ts` (29 class palet Tailwind) + `components/license-activate-form.tsx` (2) — lihat V5.
- **Aksesibilitas dasar kuat**: skip-link `#konten` (`site-chrome.tsx:101`), `:focus-visible` global + `prefers-reduced-motion` (`globals.css`), `aria-current="page"` di nav pil & bottom nav, indikator aktif bottom nav, input `text-base` (16px, anti auto-zoom iOS, `ui.tsx:92`), tabel dibungkus `overflow-x-auto` + `tabIndex={0}` + `role="region"` + aria-label (harga-pangan, cuaca, salat, kurs, kontributor, redaksi), `EmptyState titleAs="h1"` menjaga hierarki judul di state kosong/login-gate, banner demo `role="region"`.
- **State kosong/error**: `EmptyState`/`DailyEmpty` dipakai di 21 file app; `error.tsx` + `not-found.tsx` + `loading.tsx` global ada. Pola `py-8` untuk halaman konten dan `py-10` + `max-w-md/xl` untuk halaman form/akun cukup seragam; `h1 text-xl font-bold text-ink` adalah pola judul dominan (±30 halaman).

## Inventaris 42 route per 12 kelompok

Catatan: `/kanal/[channel]` adalah **satu template** yang melayani 6 kanal (berita, kuliner, wisata, sejarah, budaya, legenda) — dihitung sekali di kelompok 2, dirujuk silang di kelompok 3/4/5. Halaman tipis (ai, cari, penerjemah, kontributor/tulis) mendelegasikan UI ke client component di folder yang sama.

| # | Kelompok | Route (file `web/src/app/.../page.tsx`) | Catatan visual |
|---|---|---|---|
| 1 | Homepage | `/` (`page.tsx`, 574 baris) | 12 bagian, `home-ui.tsx`; h1 `text-4xl md:text-5xl` (di luar token display), aria terbanyak (33), breakpoint terbanyak (sm6/md8/lg5) |
| 2 | Informasi/berita | `/kanal/[channel]`, `/artikel/[slug]` (+`article-content.tsx`, `comments.tsx`) | Template kanal: h1 `md:text-display`, filter-form lokal; artikel `max-w-3xl py-8`, kartu terkait via `article-card` |
| 3 | Wisata | `/kanal/wisata` (template kanal), seksi wisata pilihan di `/` | Tidak ada direktori tempat terstruktur; identitas wisata = label kanal teal (`channel-style.ts`) |
| 4 | Kuliner | `/kanal/kuliner` (template kanal), `/kedai` | Kedai: menu + CTA GrabFood/GoFood/WA, JSON-LD; label kanal oranye |
| 5 | Sejarah/budaya | `/kanal/sejarah|budaya|legenda`, `/budaya`, `/budaya/[slug]` | Dua jalur paralel (artikel kanal vs `culture_stories`); `/budaya/[slug]` grid md: (4 breakpoint md, tanpa sm/lg) |
| 6 | Data daerah | `/harga-pangan`, `/kurs`, `/lowongan` | Tabel + stamp sumber; lowongan filter raw input lokal (2) |
| 7 | Cuaca/info harian | `/info-harian` + `cuaca, salat, gempa, bbm, transport, darurat, kirim` (8) | `daily-ui` hanya di cuaca/gempa/salat/transport; hub & darurat tanpa komponen bersama; `kirim` form tanpa metadata |
| 8 | Marketplace | `/jual-beli`, `/jual-beli/[id]`, `/jual-beli/pasang`, `/jual-beli/aturan`, `/chat`, `/chat/[id]`, `/akun/penawaranku`, `/akun/tersimpan` (8) | `listing-card` di daftar/tersimpan; `<img>` mentah 3× (detail 2, pasang 1); chat tanpa breakpoint sama sekali |
| 9 | Akun | `/masuk` (+layout metadata), `/verifikasi`, `/pengaturan`, `/hapus-akun` | Form `max-w-md py-10` (masuk/verifikasi), hapus-akun `max-w-xl`; raw input: verifikasi 5, masuk 3 |
| 10 | Layanan digital | `/produk`, `/jasa`, `/undangan`, `/ai`, `/ai/rencana/[id]`, `/penerjemah` (6) | Undangan = EmptyState penampung (noindex, jujur); ai/penerjemah delegasi client (`ai-chat.tsx`, `translator-client.tsx`) |
| 11 | Dashboard admin | `/redaksi` (724 baris), `/kontributor`, `/kontributor/tulis`, `/kontributor/tulis/[id]` (+`editor.tsx`) | Redaksi: 1 hex hardcode satu-satunya, raw input/button 7, tabel overflow benar; kontributor tabel + aria 12 |
| 12 | Pendukung | `/cari` (+`search-client.tsx`), `/privasi`, `/ketentuan` + `loading.tsx`/`error.tsx`/`not-found.tsx` global | Cari: Suspense + skeleton (satu-satunya); legal `max-w-3xl py-8` konsisten dengan artikel |

Total: 1+2+0 unik+1+2+3+8+8+4+6+4+3 = **42 halaman** ✓ (kanal dihitung sekali).

## Temuan terurut dampak + perbaikan aman yang disarankan

### V1 (tinggi) — Target sentuh sistematis di bawah 44px — **DIPERBAIKI v2.1** (target mobile ≥44px; pengecualian pil desktop 40px mouse + skip-link sr-only; bukti `RESPONSIVE_QA.md`)
Bukti: `ui.tsx:32` Button md `h-10` (40px) = ukuran default semua tombol; input `h-10` (`ui.tsx:92`); Pagination `h-10 w-10` (`ui.tsx:242-265`); LanguagePicker `h-8` (`ui.tsx:284`); header tombol `h-10`/`size-10` (`site-chrome.tsx:126-158`); pil kanal `h-9` (36px, `site-chrome.tsx:174`); total `h-10` 50×, `h-8` 11×, `h-9` 4× di `web/src`. Bottom nav & footer CTA sudah `min-h-11`/besar (benar).
Perbaikan aman: naikkan token ukuran di satu tempat — `ui.tsx` buttonSizes md `h-10→min-h-11`, inputBase `h-10→min-h-11`, Pagination `h-10→h-11 w-11`, LanguagePicker `h-8→h-9` + padding; `site-chrome.tsx` pil `h-9→h-10` dan tombol header `size-10→size-11` (cek lebar header 360px sesudahnya). Satu file dominan, dampak semua halaman. Uji viewport Fase 2.1 wajib sesudahnya.

### V2 (tinggi) — Bottom nav tanpa safe-area; kompensasi footer rapuh — **DIPERBAIKI v2.1** (`viewportFit: cover`, bottom nav + padding footer `env(safe-area-inset-bottom)`; notch perangkat asli NOT TESTED)
Bukti: `site-chrome.tsx:254-255` nav `fixed inset-x-3 bottom-3 md:hidden`, **nol** `env(safe-area-inset-*)` di seluruh `web/src`; kompensasi hanya `pb-24 md:pb-0` di footer (`site-chrome.tsx:282`). Di Android gesture-bar / iPhone home-indicator, nav bisa menempel area gestur; halaman yang footer-nya pendek tetap aman karena pb-24, tapi tidak ada jaminan untuk konten fixed lain (mis. composer chat).
Perbaikan aman: `bottom-[max(0.75rem,env(safe-area-inset-bottom))]` pada nav + `viewportFit: "cover"` via export `viewport` di `layout.tsx` (saat ini tidak ada export viewport sama sekali). Dua file.

### V3 (tinggi, Fase 2.1) — Nav desktop selalu mode geser, tanpa affordance — **DIPERBAIKI v2.1** (11/11 item satu baris 1280–1536; mobile geser + fade + pil aktif auto-scroll)
Bukti: baris pil kanal memakai `.swipe-row` (`site-chrome.tsx:165`, `globals.css` components: `overflow-x:auto`, scrollbar disembunyikan) di **semua** lebar, termasuk 1280–1536px; ±13 item pil + tidak ada fade/chevron penanda bisa digeser. Ini persis keluhan "desktop nav terpotong" master prompt — dari kode, item memang tersembunyi di scroll horizontal tanpa petunjuk.
Perbaikan aman (perlu uji 1536/1440/1366/1280): di `lg:` ubah baris jadi `flex-wrap`/overflow visible dengan font/padding lebih rapat, atau kelompokkan item sekunder ke dropdown "Lainnya"; tambahkan mask fade kanan untuk mode geser mobile. File: `site-chrome.tsx` + `.swipe-row` di `globals.css`. Jangan hilangkan item penting (aturan master prompt).

### V4 (sedang) — Hierarki tipografi datar & di luar token di titik menonjol — **DIPERBAIKI v2.1** (51 file halaman/komponen diselaraskan token)
Bukti: ±30 halaman h1 identik `text-xl font-bold` (token xl=28px) tanpa skala desktop; hanya kanal & jual-beli yang `md:text-display`; homepage h1 `text-4xl md:text-5xl leading-[1.05]` (class mentah, bukan `--text-display` 40/44); `text-[11px]` 16× (label bottom nav, badge BELITUNG, strip) dan `text-[10px]/[13px]/[34px]` lepas. Token `--text-display` ada tapi jarang dipakai.
Perbaikan aman: tetapkan pola h1 halaman = `text-xl md:text-display` di halaman daftar/kanal (satu pola, banyak file — lakukan per kelompok), homepage pakai token display, ganti `text-[11px]` berulang jadi utility/token `--text-2xs` di `globals.css`. Murni class, tanpa ubah struktur.

### V5 (sedang) — Warna kanal di luar sistem token/identitas palet — **DIPERBAIKI v2.1** (token warna kanal di `lib/channel-style.ts`/`globals.css`)
Bukti: `lib/channel-style.ts:8-15` — 6 keluarga hue Tailwind mentah (blue/orange/teal/amber/purple/rose, 29 class) untuk label + gradasi placeholder artikel; `license-activate-form.tsx` 2 class palet. Kontras teks -700 diklaim ≥4.5 (komentar), tetapi identitas visual kanal tidak selaras navy/turquoise/sand/coral dan tidak bisa diganti dari token.
Perbaikan aman: petakan ke token turunan di `globals.css` (mis. `--color-kanal-berita` dst. tetap beda hue tapi terdaftar + terverifikasi kontras), atau sederhanakan ke turquoise-ink/coral-ink/navy/gold-ink. File: `channel-style.ts` + `globals.css`. Keputusan rasa = pemilik; jangan ubah diam-diam.

### V6 (sedang) — Lebar kontainer & ritme vertikal tidak satu pola — **DIPERBAIKI v2.1** (penyelarasan 51 file; overflow 0 terukur 360–430 + 1280–1536)
Bukti: main `max-w-[1200px] px-4` tanpa `sm:px-6` (`layout.tsx`); halaman dalam memilih sendiri: `max-w-3xl` (artikel/privasi/ketentuan), `max-w-md` (masuk/verifikasi), `max-w-xl` (hapus-akun), sisanya full 1200; `py-8` vs `py-10` tanpa aturan tertulis; footer `rounded-t-[28px]` (satu-satunya `rounded-[28px]` lepas, padahal token `--radius-card:28px` ada).
Perbaikan aman: dokumentasikan 3 lebar baku (konten 1200 / baca 3xl / form md) di DESIGN_SYSTEM + samakan `py-8` konten, `py-10` form; `layout.tsx` tambah `sm:px-6`; footer pakai `rounded-t-card` bila token diekspos ke Tailwind.

### V7 (sedang) — Loading state hanya global; skeleton halaman-spesifik minim — **DIPERBAIKI v2.1** (`loading.tsx` per segmen + `page-loading`)
Bukti: hanya `app/loading.tsx` (skeleton mirip homepage: hero navy + 3 kartu) untuk **semua** navigasi — pindah ke /chat atau /redaksi menampilkan skeleton homepage sesaat; tidak ada `loading.tsx` per segmen; Suspense+skeleton hanya di `/cari`. Komponen `CardSkeleton/ArticleCardSkeleton` ada di `ui.tsx` tapi pemakaian terbatas.
Perbaikan aman: tambah `loading.tsx` ramping per kelompok berat (jual-beli, chat, redaksi, info-harian, kanal) memakai skeleton `ui.tsx` yang sudah ada. File baru saja, nol risiko regresi visual halaman jadi.

### V8 (sedang) — Metadata hilang di 12 halaman (judul tab default, tanpa noindex eksplisit) — **DIPERBAIKI v2.1** (layout metadata per halaman + sitemap/robots diperbarui)
Bukti: tanpa `metadata`/`generateMetadata`: `akun/penawaranku`, `akun/tersimpan`, `chat`, `chat/[id]`, `hapus-akun`, `info-harian/kirim`, `jual-beli/aturan`, `jual-beli/pasang`, `kontributor`, `pengaturan`, `redaksi`, `verifikasi`. (`masuk` aman via `masuk/layout.tsx`.) Kebanyakan login-gated — justru harus `robots:{index:false}` + judul benar, bukan default situs. Dampak visual: judul tab/riwayat/share tidak membedakan halaman.
Perbaikan aman: tambah `export const metadata` judul + noindex per file di atas (pola `undangan/page.tsx` sudah benar). Murni metadata.

### V9 (rendah-sedang) — Form mentah melewati komponen bersama — **DIPERBAIKI SEBAGIAN v2.1** (penyelarasan token/label/target sentuh 51 file; migrasi form mentah bertahap berlanjut)
Bukti: raw `<input>/<select>/<textarea>/<button>` terbanyak `redaksi/page.tsx` 7, `cari/search-client.tsx` 7, `verifikasi/page.tsx` 5, `ai/ai-chat.tsx` 5, `penerjemah/translator-client.tsx` 4, `masuk/page.tsx` 3, `editor.tsx` 3 — risiko gaya fokus/error/label menyimpang dari `Field/TextInput` (yang sudah punya `aria-invalid`, error `role="alert"`, border token).
Perbaikan aman: migrasi bertahap per file ke `ui.tsx` saat file disentuh; prioritaskan verifikasi/masuk (form publik). Jangan refactor massal sekaligus.

### V10 (rendah) — Sisa legacy & detail kecil — **SEBAGIAN v2.1** (alt/label/target sentuh diperbaiki; sisa legacy di bawah tetap dicatat)
- Token emas dipertahankan (`--color-gold #F2B632` dll.) hanya aksen logo/legacy — terdokumentasi, tapi pastikan tidak merembes ke UI baru (grep pemakaian saat Fase 3 lanjutan).
- `<img>` mentah 3× di marketplace (detail/pasang) vs `next/image` di tempat lain — potensi CLS/ukuran; ganti bila sumber foto listing memungkinkan (perlu cek domain remote).
- Tabel BBM (`info-harian/bbm/page.tsx:45-46`) `overflow-hidden` tanpa wrapper scroll + tanpa `tabIndex/region` seperti tabel lain; 2 kolom sempit jadi risiko kecil, tapi samakan pola.
- Strip header `text-white/75` & pil `text-white/85`, `border-white/25 bg-white/10` — opacity putih lepas, bukan token `muted-on-dark`; kontras di atas navy kemungkinan aman, tapi tidak terdaftar di token.
- Mayoritas halaman 0 breakpoint `md:/lg:` (fluid penuh) — bukan cacat, tapi berarti uji desktop 1280–1536 (Fase 2.1) belum tentu pernah menyentuh halaman selain homepage/kanal/jual-beli/kedai.

## Per kelompok — ringkas konsistensi

1. **Homepage**: paling matang (token, aria, breakpoint, sumber+waktu di kartu info). Menyimpang: h1 off-token (V4), komponen lokal seksi masih di `page.tsx` 574 baris.
2. **Berita**: template kanal + artikel konsisten (`article-card`, max-w-3xl baca). Label warna kanal = V5.
3. **Wisata**: tidak punya permukaan visual sendiri selain kanal + seksi homepage — keputusan produk, bukan cacat kode.
4. **Kuliner**: kedai konsisten token; kanal kuliner = V5.
5. **Sejarah/budaya**: dua jalur konten = dua pola kartu (artikel vs budaya) yang perlu disamakan rasa; `/budaya/[slug]` breakpoint md saja.
6. **Data daerah**: tabel + stamp sumber pola terbaik untuk ditiru; lowongan form mentah kecil.
7. **Info harian**: `daily-ui` belum dipakai hub/darurat/bbm/kirim — samakan stamp/empty; BBM = V10; kirim = V8.
8. **Marketplace**: listing-card konsisten; img mentah + chat tanpa breakpoint + metadata hilang (V8/V10).
9. **Akun**: pola form max-w-md baik; raw input verifikasi/masuk (V9); metadata (V8).
10. **Layanan digital**: produk/jasa konsisten; undangan penampung jujur; ai/penerjemah client-heavy, raw form (V9).
11. **Admin**: redaksi terbesar & paling menyimpang (hex, raw form, 724 baris satu file) — wajar untuk dashboard, tapi kandidat pemecahan komponen; kontributor lebih rapi.
12. **Pendukung**: cari contoh Suspense benar; legal konsisten; loading global = V7.

## NOT TESTED
Render piksel/viewport nyata (1536–360), kontras terukur di browser, keyboard Android pada search, bottom nav vs konten di perangkat, axe/Lighthouse. Semua masuk Fase 2.1 + Fase 10.

## Status setelah implementasi v2.1 (19 Desember 2026)

Judul temuan V1–V10 di atas ditandai statusnya. Bukti QA lokal:
`web/tests/qa-final.mjs` — homepage 12 bagian, 54/54 link internal,
overflow 0 di 360/390/1280/1440, axe 0 violations di `/`, `/cari`,
`/info-harian` (setelah fix aria logo); rentang viewport penuh di
`RESPONSIVE_QA.md`. Banner demo kini logika seed/preview/force. PWA
(manifest/ikon/offline/update terkontrol), riwayat pencarian + bookmark
artikel lokal, undangan builder lokal ditambahkan tanpa mengubah chrome.

**NOT TESTED v2.1 (eksplisit):** Android asli, offline sungguhan saat
jaringan putus, RLS/DB production live, Lighthouse, E2E existing penuh,
link eksternal. Render piksel di perangkat pemilik tetap gerbang kualitas
sebelum merge PR #65/deploy.
