# Inventaris Fitur iTAP Belitung (audit 19 Desember 2026)

Legenda: **ADA-web** = ada di aplikasi live `web/`; **ADA-statis** = hanya di
root lama (tidak terlayani domain utama); **SEBAGIAN**; **TIDAK ADA**.
"Fungsi" = bukti kode/jalur data saat audit; uji live NOT TESTED kecuali
disebut. Prinsip master prompt: pertahankan semua fitur existing; fitur rusak
didokumentasikan, tidak dihapus diam-diam.

| Fitur | Status | Lokasi/bukti | Catatan |
|---|---|---|---|
| Cuaca | ADA-web | `/info-harian/cuaca`, BMKG `lib/daily-sources.ts`, kartu beranda | Snapshot DB + refresh-saat-baca; link resmi BMKG/Google |
| Gelombang | ADA-web | `lib/sea-sun.ts` Open-Meteo Marine, kartu info cepat beranda | Bukan BMKG, dilabeli sumber; gagal = kosong jujur |
| Gempa (BMKG TEWS) | ADA-web | `/info-harian/gempa` | Gempa nasional terbaru, bukan khusus Belitung |
| Salat | ADA-web | `/info-harian/salat`, MyQuran/Kemenag, countdown WIB, link ChatHPT | Statis lama memakai Aladhan |
| Terbit/terbenam | ADA-web | Halaman salat + hitung astronomi `sea-sun.ts` di beranda (05.39–17.56 WIB, 19 Des 2026) | — |
| Kurs/IHSG/emas | ADA-web | `/kurs`, Yahoo Finance via cron | Kurs mid-market (bukan e-rate BCA), emas proksi COMEX — dilabeli |
| Geografis/data daerah | SEBAGIAN | Web: harga pangan, BBM, transport, darurat, lowongan. Wilayah/desa/penduduk hanya statis (`data-belitung.js`) | Data wilayah belum migrasi ke web |
| Wisata | ADA-web | `/kanal/wisata`, artikel, seksi wisata pilihan beranda | Konten artikel, bukan direktori tempat terstruktur |
| Berita | ADA-web | `/berita` laman lengkap filter sumber/kategori + kredit sumber, `/kanal/berita`, cron Google News RSS + enrich foto | Agregasi berlabel sumber + artikel redaksi/kontributor |
| Cerita/sejarah/budaya | ADA-web | `/kanal/sejarah\|budaya\|legenda`, `/budaya`, seksi cerita beranda | Dua jalur konten paralel (artikel kanal vs budaya) |
| Kuliner | ADA-web | `/kanal/kuliner`, `/kedai` (menu, GrabFood/GoFood, JSON-LD), seksi kuliner beranda | — |
| Trip/itinerary | ADA-web (v2.1) | AI itinerary `/ai`; API simpan itinerary terimplementasi (auth, ownership, validasi, rate limit; 503 jujur tanpa DB). Statis: rencana 1–3 hari hardcoded | Uji DB production live NOT TESTED |
| Video/edukasi | SEBAGIAN | Tidak ada pemutar/kanal video di web; edukasi via artikel, kelas AI di `/produk`, jasa video AI di `/jasa` | Kesenjangan vs visi konten video |
| Ebook | SEBAGIAN | Katalog `/produk`, beli via WhatsApp; statis via Lynk.id + PDF privat | Tidak ada pembaca ebook di web |
| Pencarian | ADA-web | `/cari` + `api/search`, filter kanal/kategori/tanggal/urutan; kotak cari beranda | — |
| Pencarian AI | ADA-web | `/ai` chat Gemini + sumber kurasi | Tanpa `GEMINI_API_KEY` → 501 jujur; status kunci produksi NOT TESTED |
| Riwayat pencarian | ADA-web lokal (v2.1) | `/cari` + `localStorage` perangkat, bisa dihapus | Sinkron akun belum; tidak dikirim ke server |
| Bookmark/tersimpan | ADA-web | Tabel `bookmarks` (listing, butuh login), `/akun/tersimpan`, `api/me/saved`; **v2.1**: bookmark artikel lokal `/artikel/tersimpan` (`localStorage`, bisa dihapus) | Sinkron akun untuk artikel belum |
| Akun | ADA-web | `/masuk`, `/pengaturan`, `/verifikasi`, `/hapus-akun`, peran kontributor/redaksi | WhatsApp OTP belum aktif (503 fail-closed) |
| Bahasa | ADA-web | ID/EN, `language-provider.tsx`, `lib/i18n.ts` | — |
| Notifikasi | SEBAGIAN | Toggle in-app + tabel `devices`; **tanpa push**. Statis: Web Push penuh | Push cuaca/gempa hilang di web |
| PWA/install/offline | ADA-web (v2.1) | Manifest + ikon existing 512/180, `sw.js` network-first halaman publik (`/api` + halaman pribadi tak pernah di-cache), `offline.html`, update via tombol muat ulang | Push belum; install/offline Android asli NOT TESTED |
| Marketplace/jual beli | ADA-web | `/jual-beli` CRUD, foto, chat realtime, moderasi, laporan, blokir | Gerbang email terverifikasi + setuju aturan |
| Produk digital | ADA-web | `/produk` + aktivasi lisensi server-side; seksi produk beranda | Beli via WhatsApp; statis via Lynk/QRIS |
| UMKM | SEBAGIAN | Jasa website UMKM di `/jasa`; tidak ada direktori UMKM | — |
| Generator AI | ADA-statis | `generator/` Epic Video Generator + studio; **v2.1**: `/generator` redirect → `/produk` | Port berlisensi/BYOK + biaya = keputusan pemilik; generate butuh API key Gemini pembeli sendiri |
| Kasir | ADA-statis | `kasir/` POS localStorage + lisensi lokal; web `/kasir/*` redirect ke `/kedai` | Data kasir hanya di perangkat pengguna lama |
| Undangan digital | SEBAGIAN (v2.1) | Web `/undangan`: builder lokal gratis tanpa server + penampung layanan penuh via WhatsApp. Penuh di statis `undangan/` + `u/` | RSVP/tautan tamu/amplop belum — butuh DB+pembayaran+keputusan; tautan lama tamu tetap putus |
| QRIS | ADA-statis | Gambar QRIS kedai di statis; nol di `web/src` | Pembayaran web hanya WhatsApp/Lynk |
| WhatsApp | ADA-web | CTA wa.me produk/jasa/kedai/undangan; chatbot sebagai jasa | Nomor hardcoded di beberapa file statis (duplikasi) |
| Jasa digital | ADA-web | `/jasa` (website UMKM, chatbot WA, video AI, kelas, iklan); seksi layanan beranda | **v2.1**: `/iklan`, `/jasa-web`, `/jasa-chatbot`, `/kelas-ai` redirect → `/jasa`; `/paket-kreator`, `/prompt-pack` → `/produk`; `/privasi.html` → `/privasi` |
| PPOB/pulsa | ADA-statis | `ppob.js` order manual WA, `admin/ppob/`; harga JSON kosong | Belum ada di web |
| CCTV | ADA-web | `/info-harian/cctv`, 29 kamera portal resmi cctv.belitung.go.id ditautkan ke live resminya (19 Des 2026) | Tanpa embed stream (belum ada izin embed); Beltim belum ada portal publik resmi |
| Lowongan | ADA-web | `/lowongan`, data JSON + cron/scripts; kartu data beranda | Tautan sumber asli |
| Harga pangan | ADA-web | `/harga-pangan` (ADAT Belitung); kartu data beranda | Tanggal sumber dipertahankan apa adanya |
| BBM/transport/darurat | ADA-web | `/info-harian/bbm\|transport\|darurat` + link resmi operator | Jadwal pesawat/kapal = panduan + link, bukan data live |
| Musik latar | ADA-web (diperbaiki Fase 2) | `web/src/components/music-player.tsx` | Singleton, state sinkron, volume tersimpan, MediaSession; detail di `DESIGN_SYSTEM.md`/`CHANGELOG.md`. Uji Android nyata NOT TESTED |

## Kesenjangan yang menunggu keputusan pemilik

(Fase 1–2) PWA/push, generator, kasir, undangan penuh, QRIS, PPOB, CCTV,
data wilayah, riwayat pencarian dan redirect rute jualan lama menunggu
keputusan. **v2.1**: PWA dasar, riwayat pencarian lokal, bookmark artikel
lokal, undangan builder lokal, dan redirect rute lama sudah dikerjakan;
push, generator, kasir, undangan penuh, QRIS, PPOB, CCTV, data wilayah
tetap menunggu keputusan pemilik (lihat bagian v2.1 di akhir).

## Pembaruan v2.1 (19 Desember 2026)

Baris tabel di atas sudah diperbarui untuk fitur yang berubah. Tambahan
yang tidak punya baris sendiri:

- **AI feedback**: dari stub 501 menjadi implementasi nyata (auth,
  ownership, validasi, rate limit; 503 jujur tanpa DB). `reason` bebas
  belum tersimpan — butuh migrasi kolom (keputusan pemilik).
- **Responsive**: nav desktop 11/11 di 1280–1536, mobile tanpa overflow
  360–430, safe-area, target 44px, banner demo logika seed/preview/force
  (`RESPONSIVE_QA.md`).
- **Keamanan**: `/api/img` redirect manual maks 3 hop + streaming 20 MB,
  timeout fetch server (Resend 8 dtk, WhatsApp OTP 10 dtk, hapus akun
  10 dtk, dll), rate limit diperluas + `Retry-After` + cap bucket
  (in-memory, batas didokumentasikan), header HSTS +
  `upgrade-insecure-requests` + `X-Permitted-Cross-Domain-Policies`.
- **Visual/SEO/a11y**: 51 file diselaraskan token, metadata per halaman,
  loading states, token warna kanal, sitemap/robots, alt/label/target
  sentuh. Lint ESLint 9 flat: 0 error, 7 warning `exhaustive-deps` `t`.
- QA v2.1 PASS lokal (build/typecheck/lint, unit 17/17 + 6/6,
  `qa-final.mjs`: 12 bagian, 54/54 link internal, overflow 0, axe 0 di
  `/` `/cari` `/info-harian`, musik, manifest/SW/offline/redirect).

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

## Tambahan 19 Des 2026 (nomor penting, CCTV, direktori, panduan kanal)

| Fitur | Status | Bukti | Catatan |
|---|---|---|---|
| Nomor Penting Belitung + Beltim | ADA-web | `/info-harian/darurat` + alias `/nomor-penting`, data `web/src/lib/important-numbers.ts` | Hanya nomor terverifikasi sumber resmi; celah dicatat di halaman |
| Direktori Lokasi | ADA-web | `/direktori`, 52→90 entri `web/src/lib/directory-data.ts` (19 Des 2026) | UMKM 9→13/geosite 24/wisata 10→24/situs & budaya 0→10/tambang terverifikasi 5→10/kebun 4→9, 12 kecamatan, Maps + sumber |
| Pelayanan Publik | ADA-web | `/pelayanan-publik`, 35→41 layanan `web/src/lib/public-services.ts` (19 Des 2026) | Capil/perizinan-NIB/UMKM/wisata/kesehatan/pajak kedua kabupaten + PSC 119 Belitung, PDAM kedua kabupaten, KSOP/UPP MaritimHUB, BKPSDM Beltim |
| Panduan kanal + link dinas | ADA-web | `web/src/lib/channel-guides.ts` di `/kanal/[channel]` + artikel | Budaya/sejarah/wisata/kuliner/legenda detail bersumber |

## Kelompok terpadu + Data Belitung per kecamatan (19 Des 2026)

- `/jelajah` indeks 6 kelompok; `/jelajah/cuaca-info`,
  `/jelajah/wisata-geopark`, `/jelajah/kuliner-umkm`,
  `/jelajah/cerita-belitong`, `/jelajah/layanan-publik`,
  `/jelajah/data-belitung` hub terpadu ber-tab + breadcrumb.
- Ekonomi & Harga Hari Ini (kurs/IHSG/emas, pangan, BBM, lowongan)
  di hub Cuaca & Info Harian, bukan Data Belitung.
- `/data-belitung/kecamatan`: 12 kecamatan, 88 desa/kelurahan,
  penduduk/wisata/komoditi/budaya per desa berlabel sumber resmi;
  belum terverifikasi ditandai per kolom. Pengisian Tier A 19 Des 2026
  (26 sel): wisata 62→67/88 (termasuk 1 rencana + 1 potensi berlabel),
  komoditi 50→61/88, budaya 45→55/88.
