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
| Berita | ADA-web | `/kanal/berita`, cron Google News RSS + enrich foto, seksi berita beranda | Agregasi + artikel redaksi/kontributor |
| Cerita/sejarah/budaya | ADA-web | `/kanal/sejarah\|budaya\|legenda`, `/budaya`, seksi cerita beranda | Dua jalur konten paralel (artikel kanal vs budaya) |
| Kuliner | ADA-web | `/kanal/kuliner`, `/kedai` (menu, GrabFood/GoFood, JSON-LD), seksi kuliner beranda | — |
| Trip/itinerary | SEBAGIAN | AI itinerary `/ai`; API simpan itinerary 501. Statis: rencana 1–3 hari hardcoded | Rencana tersimpan belum berfungsi |
| Video/edukasi | SEBAGIAN | Tidak ada pemutar/kanal video di web; edukasi via artikel, kelas AI di `/produk`, jasa video AI di `/jasa` | Kesenjangan vs visi konten video |
| Ebook | SEBAGIAN | Katalog `/produk`, beli via WhatsApp; statis via Lynk.id + PDF privat | Tidak ada pembaca ebook di web |
| Pencarian | ADA-web | `/cari` + `api/search`, filter kanal/kategori/tanggal/urutan; kotak cari beranda | — |
| Pencarian AI | ADA-web | `/ai` chat Gemini + sumber kurasi | Tanpa `GEMINI_API_KEY` → 501 jujur; status kunci produksi NOT TESTED |
| Riwayat pencarian | TIDAK ADA (web) | Statis: localStorage. Web hanya riwayat penerjemah (maks 20) | — |
| Bookmark/tersimpan | ADA-web | Tabel `bookmarks`, `/akun/tersimpan`, `api/me/saved` | Butuh login untuk sinkron server |
| Akun | ADA-web | `/masuk`, `/pengaturan`, `/verifikasi`, `/hapus-akun`, peran kontributor/redaksi | WhatsApp OTP belum aktif (503 fail-closed) |
| Bahasa | ADA-web | ID/EN, `language-provider.tsx`, `lib/i18n.ts` | — |
| Notifikasi | SEBAGIAN | Toggle in-app + tabel `devices`; **tanpa push**. Statis: Web Push penuh | Push cuaca/gempa hilang di web |
| PWA/install/offline | TIDAK ADA (web) | Statis lengkap: manifest + service worker + install prompt + offline | Pengguna live kehilangan install/offline |
| Marketplace/jual beli | ADA-web | `/jual-beli` CRUD, foto, chat realtime, moderasi, laporan, blokir | Gerbang email terverifikasi + setuju aturan |
| Produk digital | ADA-web | `/produk` + aktivasi lisensi server-side; seksi produk beranda | Beli via WhatsApp; statis via Lynk/QRIS |
| UMKM | SEBAGIAN | Jasa website UMKM di `/jasa`; tidak ada direktori UMKM | — |
| Generator AI | ADA-statis | `generator/` Epic Video Generator + studio; rute web `/generator` 404 | Generate butuh API key Gemini pembeli sendiri |
| Kasir | ADA-statis | `kasir/` POS localStorage + lisensi lokal; web `/kasir/*` redirect ke `/kedai` | Data kasir hanya di perangkat pengguna lama |
| Undangan digital | SEBAGIAN | Web `/undangan` = halaman penampung "sedang diperbarui" + WhatsApp (noindex). Penuh di statis `undangan/` + `u/` | Tautan undangan lama tamu putus (diakui di kode) |
| QRIS | ADA-statis | Gambar QRIS kedai di statis; nol di `web/src` | Pembayaran web hanya WhatsApp/Lynk |
| WhatsApp | ADA-web | CTA wa.me produk/jasa/kedai/undangan; chatbot sebagai jasa | Nomor hardcoded di beberapa file statis (duplikasi) |
| Jasa digital | ADA-web | `/jasa` (website UMKM, chatbot WA, video AI, kelas, iklan); seksi layanan beranda | Statis: halaman jualan terpisah, kini 404 di web |
| PPOB/pulsa | ADA-statis | `ppob.js` order manual WA, `admin/ppob/`; harga JSON kosong | Belum ada di web |
| CCTV | ADA-statis | `cctv.js` + data + workflow | Belum ada di web |
| Lowongan | ADA-web | `/lowongan`, data JSON + cron/scripts; kartu data beranda | Tautan sumber asli |
| Harga pangan | ADA-web | `/harga-pangan` (ADAT Belitung); kartu data beranda | Tanggal sumber dipertahankan apa adanya |
| BBM/transport/darurat | ADA-web | `/info-harian/bbm\|transport\|darurat` + link resmi operator | Jadwal pesawat/kapal = panduan + link, bukan data live |
| Musik latar | ADA-web (diperbaiki Fase 2) | `web/src/components/music-player.tsx` | Singleton, state sinkron, volume tersimpan, MediaSession; detail di `DESIGN_SYSTEM.md`/`CHANGELOG.md`. Uji Android nyata NOT TESTED |

## Kesenjangan yang menunggu keputusan pemilik

PWA/push, generator, kasir, undangan penuh, QRIS, PPOB, CCTV, data wilayah,
riwayat pencarian: migrasi ke `web/`, redirect, atau arsip — belum diputuskan
dan tidak dieksekusi di Fase 1–2. Rute jualan lama yang 404 (`/generator`,
`/kelas-ai`, `/jasa-web`, `/jasa-chatbot`, `/paket-kreator`, `/prompt-pack`,
`/iklan`) juga menunggu keputusan redirect.
