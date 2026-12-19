# FEATURE RECOVERY ROADMAP iTAP v2.1 — audit + status setelah implementasi

- Tanggal: 19 Desember 2026. Worktree `~/workspace/itap-v2-worktree`, branch
  `redesign/itap-v2` @ `41714b5`. Bahan awal: `MASTER_PROMPT_V2.1.md`,
  `docs/itap-v2/{PROJECT_AUDIT,FEATURE_INVENTORY,ARCHITECTURE}.md`,
  `AUDIT_NOTES.md` — semua klaim di bawah **diverifikasi ulang ke kode**
  (grep/baca file); yang tidak bisa dibuktikan dari repo ditandai NOT TESTED.
- Audit awal **tidak mengubah kode repo, tidak commit, tidak uji live/browser**.
  Status sesudah implementasi v2.1 (19 Des 2026) ada di bagian akhir dokumen;
  baris/§ yang bertentangan dengan bagian itu dianggap superseded.
  "Tersedia" = terbukti dari kode/jalur data, bukan uji production.
- Aturan pemilik yang mengikat roadmap ini: jangan hapus fitur; pembayaran /
  layanan berbayar / CCTV = **rekomendasi menunggu persetujuan, jangan bangun**;
  merge/deploy/DB production/auth/billing wajib izin.

## 1. Peta 3 ekosistem

| Ekosistem | Isi terverifikasi | Teknologi | Status |
|---|---|---|---|
| **A. Web live `web/`** | 42 `page.tsx`, 94 route API (`web/src/app/api/**/route.ts`), 33 tabel Drizzle, 12 migrasi, 2 Edge Function (`delete-account`, `whatsapp-otp`), 7 cron Vercel (`web/vercel.json`, region `sin1`) | Next.js 15.1 App Router, React 19, TS, Tailwind v4, Drizzle+`postgres`, Supabase Auth/Postgres/Storage | Live di itapbelitung.my.id (Root Directory Vercel=`web`); status env production NOT TESTED |
| **B. Statis lama (root repo)** | 32 file HTML: SPA `index.html` + modul JS (berita/cctv/data/komunitas/loker/ppob/publik/push/pwa/views), sub-app `generator/`, `kasir/`, `undangan/`+`u/`, `akun/`, `admin/ppob/`, 6 halaman jualan; PWA lengkap (`manifest.webmanifest`, `sw.js`, `push.js`); SQL+5 Edge Function di `supabase/` root; 5 workflow GitHub Actions memperbarui `data/*.json` | HTML/CSS/JS vanilla, Supabase JS via CDN, localStorage/IndexedDB | **Tidak terlayani di domain utama**, tapi workflow/Edge Function lama mungkin masih jalan (NOT TESTED live) — sumber fitur belum termigrasi |
| **C. Mobile `mobile/` + `android/`** | Expo: layar Home/Cuaca/Salat/Transport/CCTV(placeholder)/Harga/BBM/Budaya/Kreator/Penerjemah/Gempa/Statistik/Darurat/AI/Kanal/Cari/JualBeli+Chat/Akun (`mobile/src/navigation/RootNavigator.tsx`); `android/` WebView membuka domain live + APK uji (bukan Play Store, `android/BUILD.txt`) | Expo 52/RN 0.76, Supabase JS, API web; Gradle/Java WebView | Uji; CCTV mobile = placeholder jujur (`CctvScreen.tsx`); push mobile belum ada (komentar `mobile/src/lib/devices.ts`: tanpa Firebase+expo-notifications tak ada token FCM) |

Dua skema Supabase hidup berdampingan (proyek web via env vs proyek lama
hardcoded di `config.js` statis) — akun kedua sistem tidak saling kenal.
Dua sistem cron paralel menulis dua salinan data (DB vs `data/*.json`).

## 2. Tabel fitur

Legenda kolom Status: **WEB** tersedia di web · **STATIS** hanya statis lama ·
**MOBILE** hanya/lebih lengkap di mobile · **BELUM** belum ada di mana pun ·
**RUSAK** ada tapi stub/putus · **DB** butuh database · **API** butuh API eksternal.
Satu fitur bisa berstatus gabungan.

| Fitur | Status | Bukti kode | Catatan / kebutuhan |
|---|---|---|---|
| Cuaca BMKG, gempa TEWS, salat MyQuran, gelombang Open-Meteo, terbit–terbenam | WEB (+API) | `/info-harian/*`, `lib/daily-sources.ts`, `lib/sea-sun.ts` | Snapshot DB + refresh-saat-baca; gelombang bukan BMKG, berlabel |
| Kurs/IHSG/emas, harga pangan ADAT, lowongan, BBM/transport/darurat | WEB (+API) | `/kurs`, `/harga-pangan`, `/lowongan`, `/info-harian/*`, cron daily-prices | Emas proksi COMEX & kurs mid-market dilabeli; jadwal transport = link resmi, bukan live |
| Kanal berita/wisata/kuliner/sejarah/budaya/legenda, artikel, budaya | WEB (+DB) | `/kanal/[channel]`, `/artikel/[slug]`, `/budaya`, cron daily-news (Google News RSS) | Wisata = artikel, bukan direktori tempat |
| Pencarian kata kunci | WEB (+DB) | `/cari`, `api/search`, indeks GIN `search_vector`/trgm di migrasi 0001 | Filter kanal/kategori/tanggal |
| AI chat + penerjemah (Gemini) | WEB bersyarat (+API) | `/ai`, `/penerjemah`, `lib/server/gemini.ts` (timeout 20 dtk/model, fallback 3 model) | Tanpa kunci → 501 jujur; kunci production NOT TESTED |
| Simpan itinerary AI | **WEB v2.1** (+DB) | `api/ai/itineraries{,/[id]}` terimplementasi: auth, ownership, validasi, rate limit; 503 jujur tanpa DB | Uji DB production live NOT TESTED |
| AI feedback | **WEB v2.1** | `api/ai/feedback` terimplementasi (auth, ownership, validasi, rate limit; 503 tanpa DB) | `reason` bebas belum tersimpan — butuh migrasi kolom, keputusan pemilik |
| Akun email/password, email OTP, Google OAuth, reset, hapus akun | WEB (+DB/API) | `/masuk`, `api/auth/*`, Edge `delete-account` | Google cek settings timeout 5 dtk |
| WhatsApp OTP | **Belum aktif** (+API berbayar potensial) | `api/auth/whatsapp-otp/send` kini timeout 10 dtk (v2.1); fail-closed 503 bila env Meta kosong | Aktivasi butuh env Meta WA Business+template — keputusan pemilik/biaya |
| Marketplace jual-beli + chat + moderasi + blokir/lapor | WEB (+DB) | `/jual-beli/*`, `/chat/*`, `api/listings/*`, `api/threads/*`, `api/admin/*` | Gerbang email terverifikasi + aturan |
| Kontributor/redaksi, komentar, info warga | WEB (+DB) | `/kontributor/*`, `/redaksi`, `api/contributions/*`, `api/info-submissions` | Poin kontribusi via fungsi DB |
| Produk digital + lisensi server-side | WEB (+DB) | `/produk`, `api/license/*`, migrasi 0007 (hash/salt RLS-deny) | Beli via WA; katalog seed memuat Epic Generator, iTAP Kasir, ebook, prompt pack, paket kreator |
| Jasa digital (web UMKM, chatbot WA, video AI, kelas K1/K2, iklan) | WEB | `/jasa`, seed `services` | Halaman jualan statis terpisah kini 404 (lihat §4) |
| Kedai menu + GrabFood/GoFood link | WEB | `/kedai`, `api/kedai/menu` | Tanpa pemesanan/pembayaran di situs |
| Musik latar | WEB | `components/music-player.tsx` | Mandat: dilarang hapus; uji Android NOT TESTED |
| Bahasa ID/EN | WEB | `language-provider.tsx`, `lib/i18n.ts` | Tanpa hreflang |
| Bookmark/tersimpan | WEB sebagian (+DB) | Tabel `bookmarks` **hanya `listing_id`** (skema+migrasi); `/akun/tersimpan`, `api/me/saved` | Bookmark artikel: klaim audit lama tidak terbukti di skema — perlu verifikasi UI; anggap **belum** untuk artikel sampai dibuktikan |
| Riwayat pencarian | **WEB lokal v2.1** | `/cari` + `localStorage` perangkat, bisa dihapus; statis lama `itap_recent` | Sinkron akun belum |
| PWA install/offline | **WEB v2.1** | Manifest + ikon 192/512/maskable, `sw.js` network-first halaman publik (`/api`+pribadi tak di-cache), `offline.html`, update tombol muat ulang | Push belum; Android asli/offline putus jaringan NOT TESTED |
| Push notification web | **STATIS** (web BELUM) | Statis `push.js`+Edge `push-alert`+workflow 15 mnt, tabel lama `push_subscriptions/push_state`; web hanya toggle in-app `/pengaturan` + tabel `devices` (FCM token) tanpa pengirim | Lihat §3.2; butuh DB (subscription) + VAPID baru |
| Push mobile | BELUM | `mobile/src/lib/devices.ts` komentar eksplisit; tak ada expo-notifications di `package.json` | Butuh Firebase/EAS — biaya/keputusan |
| AI generator (Epic Video Generator+studio) | **STATIS** (+API kunci pembeli) | `generator/index.html`, `studio.html/js`, `lock.js` lisensi localStorage; web hanya katalog+lisensi, `/generator` 404 | Lihat §3.3 |
| Kasir/POS | **STATIS** | `kasir/app.html+app.js`, data localStorage perangkat, `lock.js`; web `/kasir/*` redirect 307→`/kedai` | Lihat §3.4; data pengguna lama terjebak di perangkat |
| Undangan digital | **SEBAGIAN v2.1**: builder lokal web; penuh **STATIS** | Web `/undangan` builder lokal gratis tanpa server + penampung WA; penuh di `undangan/`+`u/`+SQL lama; `/u/*` redirect →`/undangan` | RSVP/tautan tamu/amplop belum — DB+pembayaran+keputusan; tautan tamu lama tetap putus (§3.5) |
| QRIS | **STATIS** | Gambar QRIS di `index.html`, `generator/`, `kasir/`, `paket-kreator/`, `prompt-pack/`; nol di `web/src` | Pembayaran = keputusan pemilik, jangan bangun (§3.6) |
| PPOB/pulsa | **STATIS** (sebagian rusak) | `ppob.js` order manual WA, `admin/ppob/`; `data/ppob-harga.json` kosong 3 byte | Layanan berbayar — tunggu persetujuan (§3.7) |
| CCTV | **STATIS**; MOBILE placeholder | `cctv.js`+`data/cctv.json` (6,2 KB)+workflow 2 jam; mobile `CctvScreen` placeholder jujur; web tidak ada | CCTV = tunggu persetujuan (§3.8); izin/privasi sumber stream belum terverifikasi |
| Data geografis/wilayah (desa/penduduk) | **STATIS** | `data-belitung.js`, panel data di `index.html` | Migrasi konten statis ke web murah; sumber & tanggal data perlu dicantumkan ulang |
| Trip statis 1–3 hari | STATIS | Rencana hardcoded `app.js` | Digantikan AI itinerary bila route simpan diperbaiki |
| Ebook reader | BELUM (katalog WEB) | `/produk` katalog; statis Lynk.id+PDF privat akun lama | Butuh DB entitlement + storage privat; terkait pembayaran |
| Direktori UMKM / direktori wisata terstruktur | BELUM | Hanya jasa UMKM di `/jasa`, wisata via artikel | Butuh DB + kurasi |
| Video/edukasi channel | BELUM sebagian | Tak ada pemutar/kanal video web; jasa video AI & kelas di katalog | Embed YouTube murah bila URL kanal tersedia dari pemilik |
| Statistik daerah | MOBILE (+STATIS panel angka) | `StatsScreen.tsx`; web kartu data beranda sebagian | Periksa sumber data mobile sebelum migrasi (NOT TESTED) |
| Kreator (mobile) | MOBILE | `CreatorScreen.tsx` | Isi/sumber NOT TESTED di audit ini |
| Akun statis lama (shop_orders/entitlements/reviews/favorites) | STATIS (+DB lama) | `akun/`, `supabase/itap-akun.sql` | Entitlement pembeli lama berisiko hilang bila proyek lama dimatikan — inventarisasi sebelum arsip |

## 3. Evaluasi fitur yang diminta

### 3.1 PWA — rekomendasi: bangun (Now, tanpa biaya layanan)
Manifest + service worker di `web/` (precache shell/ikon, network-first untuk
data harian, offline fallback jujur, **jangan cache halaman akun/API
berauth** — pola purge URL sensitif dari `sw.js` lama layak ditiru).
Risiko: SW basi mengunci pengguna di versi lama (mitigasi: versioning +
skipWaiting terkontrol + halaman offline), cache data harga/cuaca basi
(mitigasi: network-first + label waktu). Biaya: nol layanan; usaha kecil–sedang.
Tidak butuh DB/API baru. Uji wajib: install Android Chrome, offline, update SW.

### 3.2 Push notification — rekomendasi: bangun bertahap (Next), VAPID sendiri
Web Push standar (VAPID) gratis, tanpa Firebase untuk web. Butuh: tabel
subscription baru di DB web (jangan pakai proyek lama), endpoint
subscribe/unsubscribe ber-auth atau anonim-terbatas, pengirim dari cron yang
sudah ada (cuaca/gempa), opt-in eksplisit, rate-limit, dan kebijakan frekuensi.
Risiko: spam notifikasi merusak kepercayaan; kunci VAPID lama di proyek statis
jangan dipakai ulang membabi buta (subscription lama terikat origin+SW lama —
pengguna harus opt-in ulang). Mobile push (FCM/Expo) terpisah dan berbau
layanan eksternal — keputusan pemilik. **Jangan aktifkan pengiriman massal
tanpa persetujuan pemilik soal jenis & frekuensi notifikasi.**

### 3.3 AI generator — rekomendasi: migrasi sebagai halaman web berlisensi (Next), bukan bangun ulang
Nilai jualnya prompt-builder client-side; generate gambar memakai kunci Gemini
pembeli sendiri di statis. Jalur aman: port UI ke route web (mis. `/generator`)
di belakang lisensi server-side yang sudah ada (produk `generator` di enum
lisensi), buang `lock.js` localStorage yang bisa dipalsukan. Risiko: XSS dari
port kode lama (`innerHTML`), kunci API pembeli di browser (tetap model BYOK —
jelaskan ke pembeli), biaya bila beralih ke kunci server (kuota Gemini =
biaya; **jangan** tanpa persetujuan). Butuh DB: tidak (lisensi sudah ada);
API: BYOK. Redirect `/generator/`→`/produk` sementara (lihat §4) sampai port siap.

### 3.4 Kasir/POS — rekomendasi: port client-side berlisensi + ekspor/impor data (Next/Later)
POS statis menyimpan data di localStorage perangkat — migrasi **tidak boleh**
menghapus akses pengguna lama ke datanya. Jalur: route web `/kasir` (mengganti
redirect ke `/kedai` setelah siap) dengan penyimpanan lokal (IndexedDB) +
lisensi server-side produk `kasir` yang sudah ada + fitur ekspor/impor JSON
agar data lama bisa dipindah manual. Sinkron cloud multi-perangkat = DB baru +
konflik data + tanggung jawab data keuangan pengguna — Later, keputusan pemilik.
Risiko: kehilangan data saat ganti HP (mitigasi ekspor), lisensi lokal lama
palsu-able, `document.write` cetak struk perlu diganti. Tanpa pembayaran di
dalam POS (QRIS terpisah, §3.6).

### 3.5 Undangan digital — rekomendasi: keputusan pemilik dulu (Later), ini produk terbesar yang hilang
Skema lama lengkap (invitations, rsvps, wishes, orders, invitation_private,
undangan_settings + 12+11+5 policy + trigger expiry) tapi di proyek Supabase
lama, dengan pembayaran/amplop. Membangun ulang di web = DB baru (migrasi
skema+RLS), editor, viewer publik `/u/[slug]`, RSVP anti-spam, musik, masa
aktif/paket — usaha besar. Alternatif jujur: tetap penampung WA seperti
sekarang. Yang mendesak bukan fitur tapi **tautan tamu lama yang putus** dan
data undangan lama yang mungkin masih aktif berbayar — inventarisasi proyek
lama (read-only, izin pemilik) sebelum memutuskan. Terkait pembayaran →
jangan bangun sebelum persetujuan.

### 3.6 QRIS — rekomendasi: TUNGGU PERSETUJUAN, jangan bangun
QRIS statis gambar (kedai) vs QRIS dinamis via payment gateway adalah dua hal
berbeda: yang pertama sekadar menampilkan gambar QR milik merchant, yang kedua
layanan berbayar (fee, KYC, webhook, rekonsiliasi). Menampilkan ulang gambar
QRIS kedai di `/kedai` pun sebaiknya atas konfirmasi pemilik (gambar lama bisa
kedaluwarsa/berganti merchant). Gateway pembayaran apa pun: keputusan pemilik.

### 3.7 PPOB — rekomendasi: TUNGGU PERSETUJUAN, jangan bangun
Model lama order manual WA + admin manual, data harga kosong (rusak sebagian).
PPOB sungguhan butuh aggregator berbayar, deposit, margin, penanganan gagal/
refund — layanan keuangan. Jangan bangun; bila pemilik mau, mulai dari
katalog harga manual yang jujur, bukan transaksi otomatis.

### 3.8 CCTV — rekomendasi: TUNGGU PERSETUJUAN, jangan bangun
Sumber lama `cctv.belitung.go.id`+stream YouTube, status dicek workflow 2 jam.
Sebelum tampil di web: verifikasi izin menampilkan ulang, privasi (wajah/plat),
keandalan stream, dan beban bandwidth/embedding. Mobile sudah placeholder
jujur — pertahankan sampai keputusan. Jangan proxy stream tanpa izin.

### 3.9 Riwayat pencarian & bookmark
Riwayat pencarian: port localStorage statis (maks 6, hapus per item/semua,
tanpa DB, tanpa kirim ke server) — Now, murah, risiko privasi rendah bila
hanya lokal. Bookmark: listing sudah server-side; bookmark artikel belum
terbukti (tabel hanya `listing_id`) — pilihan: perluas skema (kolom
`article_id` nullable + unique parsial, migrasi DB = izin pemilik) atau
bookmark lokal. Rekomendasi: lokal dulu, skema menyusul bila dibutuhkan sinkron.

## 4. URL lama: 404 & redirect terverifikasi

Sumber daftar URL lama: `sitemap.xml` root (24 URL, lastmod Nov 2026) +
file HTML statis nyata di repo. Tujuan web dibuktikan dari `page.tsx` yang ada
dan isi seed katalog. Redirect yang **sudah ada** di `web/next.config.ts`
terverifikasi: `/berita|/wisata|/kuliner`→`/kanal/*` (308), `/daftar`→`/masuk`
(308), `/akun`→`/pengaturan` (307), `/kasir{,/:path*}`→`/kedai` (307),
`/u{,/:path*}`+`/undangan/:path+`→`/undangan` (307), `/favicon.ico`→`/icon.png`.

### 4.1 Usulan redirect baru (tujuan terbukti ada — aman diajukan ke pemilik)

| URL lama (nyata di statis/sitemap) | Status web kini | Tujuan usulan | Bukti tujuan |
|---|---|---|---|
| `/generator/`, `/generator/studio.html` | 404 | `/produk` (307, sementara sampai port generator) | Katalog seed memuat "iTAP Epic Video Generator" |
| `/kasir/app.html`, `/kasir/buatkode.html` | 404* | `/kedai` (307) | Konsisten redirect `/kasir/*` yang sudah ada — *perlu cek: pola `/kasir/:path*` kemungkinan sudah menangkap `.html`; verifikasi saat implementasi, jangan dobel |
| `/iklan/` | 404 | `/jasa` (307) | Seed jasa memuat "Slot Iklan iTAP" |
| `/jasa-web/` | 404 | `/jasa` (307) | Seed "Jasa Website UMKM" |
| `/jasa-chatbot/` | 404 | `/jasa` (307) | Seed "Jasa Chatbot WhatsApp" |
| `/kelas-ai/` | 404 | `/jasa` (307) | Seed "Kelas K1/K2" ada di daftar jasa |
| `/paket-kreator/` | 404 | `/produk` (307) | Seed "Paket Hemat Kreator" |
| `/prompt-pack/` | 404 | `/produk` (307) | Seed "100 Prompt Sinematik" + "AI Prompt Pack" |
| `/privasi.html` | 404 | `/privasi` (308) | `web/src/app/privasi/page.tsx` ada |
| `/undangan/tema/`, `/cari/`, `/masuk/`, `/akun/`, `/pesan/`, `/sunting/`, `/admin/` | Sudah tertangkap `/undangan/:path+`→`/undangan` (307) | Biarkan | Terverifikasi di next.config |
| `/undangan/privasi/`, `/syarat/`, `/refund/` | Tertangkap pola di atas → `/undangan` | Lebih tepat `/privasi` & `/ketentuan` untuk privasi/syarat; refund **jangan** diarahkan ke halaman yang tak membahas refund | `/privasi`,`/ketentuan` ada; refund tidak ada padanannya |
| `/akun/` | Tertangkap `/akun`→`/pengaturan`? (trailing slash perlu verifikasi) | `/pengaturan` (307) | Halaman ada |
| `/credits.html` | 404 | **Jangan redirect** sampai halaman kredit foto dibuat di web (kredit ada di `web/public/images/konten/KREDIT.md`, bukan halaman) | Tidak ada tujuan setara terbukti |

### 4.2 Jangan redirect (tidak terbukti / berisiko)

- `/u/<slug-undangan>` per tamu: sudah ke `/undangan` penampung — jangan
  janjikan pemulihan tautan per undangan tanpa data proyek lama.
- `/admin/ppob/`, `/generator/index.v*.bak.html`, `/offline.html`: internal/
  cadangan — biarkan 404 (jangan ekspos permukaan admin lama).
- URL panel SPA lama (hash/query panel `index.html`): pemetaan panel→route web
  belum terinventarisasi dari kode — jangan tebak; inventarisasi dulu bila
  tautan hash lama masih beredar.
- Semua redirect usulan di atas **belum diterapkan** (audit read-only);
  penerapan = perubahan `next.config.ts` atas persetujuan, lalu uji status
  HTTP tiap URL di preview sebelum merge.

## 5. Prioritas P0–P3 + Now/Next/Later

Biaya = layanan/uang (bukan jam kerja); usaha = S/M/L kasar.

| Prio | Item | Horizon | Biaya | Usaha | Risiko utama |
|---|---|---|---|---|---|
| P0 | Redirect URL jualan lama §4.1 (307) + verifikasi trailing-slash/`.html` | Now | 0 | S | Salah tujuan = sinyal SEO basi; mitigasi tabel terbukti |
| P0 | Inventarisasi read-only proyek Supabase lama (undangan aktif? entitlement? subscription push?) sebelum apa pun dimatikan/diarsip | Now | 0 | S | Kehilangan data pelanggan berbayar bila asal arsip |
| P1 | PWA manifest+SW+offline jujur di web | Now | 0 | M | SW basi/cache data lama — versioning+network-first |
| P1 | Riwayat pencarian lokal di `/cari` | Now | 0 | S | Privasi lokal — sediakan hapus riwayat |
| P1 | Perbaiki stub itinerary+AI feedback (skema sudah ada) | Now/Next | 0 (Gemini sudah jalan) | S–M | Spam/kuota — pakai rate-limit pola existing |
| P1 | Timeout fetch WhatsApp-OTP & hapus-akun (lihat API_INVENTORY) | Now | 0 | S | Request menggantung |
| P2 | Push web VAPID (opt-in, cuaca/gempa, frekuensi disetujui pemilik) | Next | 0 | M–L | Spam notifikasi, subscription basi |
| P2 | Port generator berlisensi server-side (BYOK) | Next | 0 bila BYOK | M | XSS port lama; kebingungan kunci pembeli |
| P2 | Data wilayah/geografis ke web + halaman kredit foto | Next | 0 | S | Data basi tanpa tanggal sumber |
| P2 | Bookmark artikel (lokal dulu; skema bila sinkron dibutuhkan) | Next | 0 | S | Migrasi DB butuh izin |
| P3 | Port kasir client-side + ekspor/impor | Later | 0 | L | Data keuangan pengguna, kehilangan data |
| P3 | Undangan digital bangun ulang | Later | Potensial berbayar | L | Pembayaran, data tamu, masa aktif — **persetujuan pemilik** |
| P3 | QRIS dinamis/gateway, PPOB transaksi, CCTV tampil, push mobile FCM, WhatsApp OTP aktif | Later | **Berbayar** | M–L | Keuangan/izin/privasi — **tunggu persetujuan, jangan bangun** |
| P3 | Satukan cron & sumber data (DB vs JSON), arsip root statis ke tag/branch | Later | 0 | M | Menghapus fitur diam-diam bila urutan salah |

## 6. Keputusan pemilik yang dibutuhkan

1. Setuju redirect §4.1 diterapkan (semua 307 kecuali `/privasi.html` 308)?
2. Push web: jenis notifikasi (cuaca/gempa saja?) + frekuensi maksimum?
3. Generator/kasir: port berlisensi (BYOK/lokal) atau tetap katalog+WA?
4. Undangan: bangun ulang, tetap penampung WA, atau inventarisasi data lama dulu?
5. QRIS/PPOB/CCTV/push mobile/WA OTP: tetap ditahan (rekomendasi audit) atau ada yang mau dibuka dengan anggaran?
6. Nasib root statis & proyek Supabase lama setelah migrasi: arsip tag/branch (rekomendasi), bukan hapus.

## Status setelah implementasi v2.1 (19 Desember 2026)

Sudah dikerjakan di branch `redesign/itap-v2` (belum merge/deploy):

- **§3.1 PWA: SELESAI dasar** — manifest + ikon 192/512/maskable dari ikon
  existing, `sw.js` network-first halaman publik, `/api` dan halaman
  pribadi tidak pernah di-cache, `offline.html`, update terkontrol tombol
  muat ulang. Uji install Android asli + offline putus jaringan NOT TESTED.
- **§3.9 Riwayat pencarian & bookmark: SELESAI lokal** — riwayat pencarian
  dan bookmark artikel (`/artikel/tersimpan`) hanya `localStorage`, bisa
  dihapus; sinkron akun/skema belum (keputusan pemilik bila dibutuhkan).
- **Stub itinerary + AI feedback: SELESAI** — auth, ownership, validasi,
  rate limit, 503 jujur tanpa DB; `reason` feedback belum tersimpan
  (migrasi kolom = keputusan pemilik).
- **§4.1 Redirect URL lama: DITERAPKAN + terverifikasi QA** —
  `/generator`, `/paket-kreator`, `/prompt-pack` → `/produk`; `/iklan`,
  `/jasa-web`, `/jasa-chatbot`, `/kelas-ai` → `/jasa`; `/privasi.html` →
  `/privasi`. §4.2 (jangan redirect) tetap berlaku.
- **Undangan builder lokal gratis** di `/undangan` (tanpa server) —
  bukan layanan penuh §3.5.
- Pendukung: responsive Fase 2.1, keamanan (`/api/img`, timeout, rate
  limit, header), visual/SEO/a11y, lint ESLint 9 — lihat dokumen terkait.

Masih rekomendasi menunggu persetujuan (tidak dibangun): §3.2 push
(VAPID/env), §3.3 port AI generator berlisensi/BYOK + biaya, §3.4
kasir/POS penuh, §3.5 undangan penuh, §3.6 QRIS dinamis, §3.7 PPOB
transaksi, §3.8 CCTV. Prioritas §5 baris P0 redirect/P1 PWA/riwayat/stub/
timeout kini selesai; sisanya tetap antre keputusan pemilik.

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
