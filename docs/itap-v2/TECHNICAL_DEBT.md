# TECHNICAL DEBT & BACKLOG P0–P3 — iTAP v2.1 

- Tanggal: 19 Desember 2026. Branch `redesign/itap-v2` @ `41714b5`, worktree `~/workspace/itap-v2-worktree`.
- Sumber: verifikasi kode head ini + `MASTER_PROMPT_V2.1.md`, `docs/itap-v2/PROJECT_AUDIT.md`, `SECURITY_AUDIT.md`, `AUDIT_NOTES.md`, draft pendamping `VISUAL_AUDIT.draft.md` (V1–V10) & `SECURITY_PRIORITIES.draft.md` (S1–S8).
- Aturan main: merge main/deploy production/DB production/domain/DNS/billing/auth/hapus fitur = persetujuan Teguh. Item bertanda **[izin]** berhenti di titik keputusan pemilik.
- Format tiap item: Tujuan · Lingkup · Dependensi · Risiko · Kompleksitas (S/M/L/XL) · Hasil · Kriteria penerimaan.

Prioritas: **P0** = keamanan/kebenaran data live. **P1** = fondasi yang menghalangi fase berikut. **P2** = kualitas/konsistensi. **P3** = bersih-bersih & nice-to-have.
Roadmap: **Now** = branch ini sebelum review/merge. **Next** = sesudah keputusan pemilik/Fase 4–5. **Later** = sesudah fondasi beres.

---

## NOW

### P0-1. Tutup SSRF redirect + batas streaming `/api/img` (S1) — **SELESAI v2.1** (`lib/img-proxy.ts`, redirect manual maks 3 hop tervalidasi, streaming 20 MB, unit test 6/6; risiko sisa DNS rebinding)
- Tujuan: proxy gambar tidak bisa diarahkan ke host internal; memori fungsi terlindung.
- Lingkup: `web/src/app/api/img/route.ts` saja — redirect manual tervalidasi per hop (maks 3), baca body streaming berbatas 20 MB, unit test fetch-mock.
- Dependensi: tidak ada. · Risiko: rendah (fallback 404→URL asli sudah ada). · Kompleksitas: S.
- Hasil: patch persis di SECURITY_PRIORITIES S1 diterapkan + test hijau.
- Kriteria penerimaan: redirect ke IP literal/localhost/`*.vercel.app`/http ditolak 404; redirect publik→publik 200 WebP; body >20 MB ditolak tanpa membaca penuh; gambar berita existing tetap tampil (cek preview).

### P0-2. Timeout semua fetch server yang menggantung (S2) — **SELESAI v2.1** (Resend 8 dtk, WhatsApp OTP 10 dtk, hapus akun 10 dtk, fetch server lain)
- Tujuan: tidak ada request server tanpa batas waktu.
- Lingkup: `web/src/lib/email.ts:24` (8 dtk + kontrak `{sent:false}` dipertahankan), `api/auth/whatsapp-otp/send/route.ts:54` (10 dtk), `api/me/route.ts:41` hapus akun (10 dtk).
- Dependensi: tidak ada. · Risiko: sangat rendah. · Kompleksitas: S.
- Hasil: `AbortSignal.timeout` di 3 titik.
- Kriteria penerimaan: grep fetch server tanpa signal = hanya client-side; simulasi upstream lambat → error jujur ≤ timeout, bukan gantung.

### P0-3. Env demo/seed fail-closed di production (S8) — **SELESAI SEBAGIAN v2.1** (banner logika seed/preview/force, seed tak bisa tanpa label; production tanpa `DATABASE_URL` tetap seed berlabel, verifikasi env production masih terbuka)
- Tujuan: seed/banner demo tidak pernah menyamar sebagai production (larangan Fase 2.1).
- Lingkup: guard `VERCEL_ENV !== "production"` di `web/src/app/layout.tsx:50` + `web/src/lib/data.ts:36` (patch persis di S8). Mengubah nilai env production = **[izin]**, terpisah.
- Dependensi: verifikasi perilaku build preview vs production. · Risiko: rendah-sedang (production tanpa DATABASE_URL jadi error jujur — memang diinginkan, tapi harus dikomunikasikan sebelum merge). · Kompleksitas: S.
- Hasil: default aman; demo tetap eksplisit di preview.
- Kriteria penerimaan: preview banner tampil; production tanpa `NEXT_PUBLIC_DEMO_BANNER=false` banner tidak tampil; production tanpa DATABASE_URL tidak menyajikan seed.

### P0-4. Audit RLS live per tabel sebelum rilis data apa pun **[izin akses]**
- Tujuan: bukti, bukan klaim, bahwa anon key tidak bisa membaca data terlarang (prinsip pemilik; catatan 22 Nov SAFE 33/33 belum diuji ulang).
- Lingkup: uji akses anon ke tiap tabel via PostgREST + anon key, laporkan yang terbaca tanpa login; tanpa mengubah policy.
- Dependensi: akses proyek Supabase production/preview + izin pemilik. · Risiko: nol bila read-only. · Kompleksitas: M.
- Hasil: laporan per tabel PASS/FAIL.
- Kriteria penerimaan: 33 tabel teruji, hasil terdokumentasi; temuan FAIL naik jadi P0 perbaikan policy **[izin]**.

### P1-1. Responsive refinement Fase 2.1 (V1–V3) — **SELESAI v2.1** (nav 11/11 di 1280–1536, overflow 0 di 360–430, safe-area, 44px; `RESPONSIVE_QA.md`; Android asli NOT TESTED)
- Tujuan: nav desktop tidak terpotong, mobile tanpa overflow, target sentuh ≥44px, safe-area.
- Lingkup: `site-chrome.tsx` (pil kanal lg: wrap/dropdown + fade mobile, tombol size-11, bottom nav safe-area), `layout.tsx` (viewportFit cover, sm:px-6), `ui.tsx` (button/input/pagination min-h-11), search bar proporsional.
- Dependensi: uji viewport 1536/1440/1366/1280 + 430/412/390/375/360 (browser/perangkat). · Risiko: sedang (header sempit 360px). · Kompleksitas: M.
- Hasil: RESPONSIVE_QA.md berbukti per viewport.
- Kriteria penerimaan: tidak ada item nav penting hilang di 1280; tidak ada overflow-x di 360; bottom nav tidak menutupi konten/gesture bar; tombol utama ≥44px.

### P1-2. Rate limit: sweep Map + batas DB untuk OTP/lisensi (S3 tahap 1–2) — **SELESAI SEBAGIAN v2.1** (sweep + cap 5000 + `Retry-After`, diperluas 25 route; batas DB lintas instance/store bersama belum — P1-6)
- Tujuan: hentikan kebocoran memori bucket; batas sensitif tidak bergantung instance.
- Lingkup: `web/src/lib/rate-limit.ts` sweep/cap; batas per-akun/nomor memakai tabel `whatsapp_otps`/`license_attempts` yang sudah ada (cek skema dulu, tanpa migrasi bila cukup).
- Dependensi: skema existing. · Risiko: rendah. · Kompleksitas: S–M.
- Hasil: bucket terbatas; OTP/lisensi ditegakkan lintas instance.
- Kriteria penerimaan: Map tidak tumbuh tanpa batas pada uji beban kunci unik; percobaan OTP ke-4 dalam sejam ditolak walau instance berganti (simulasi).

### P1-3. Redirect rute jualan lama yang 404 — **SELESAI v2.1** (`/generator` dkk → `/produk`, `/iklan` dkk → `/jasa`, `/privasi.html` → `/privasi`, terverifikasi QA)
- Tujuan: tautan lama medsos/QR/mesin pencari tidak mati.
- Lingkup: `web/next.config.ts` tambah redirect `/generator`, `/kelas-ai`, `/jasa-web`, `/jasa-chatbot`, `/paket-kreator`, `/prompt-pack`, `/iklan` → `/produk` atau `/jasa` yang relevan; `/credits.html`, `/privasi.html` → padanannya.
- Dependensi: keputusan tujuan per rute (pemilik, cepat). · Risiko: rendah. · Kompleksitas: S.
- Hasil: nol 404 untuk rute lama yang dikenal.
- Kriteria penerimaan: tiap rute lama 308/307 ke halaman hidup; sitemap tidak memuat URL mati.

### P2-1. Metadata + noindex 12 halaman (V8) — **SELESAI v2.1** (layout metadata per halaman)
- Tujuan: judul tab benar; halaman login-gated tidak terindeks.
- Lingkup: `export const metadata` di akun/penawaranku, akun/tersimpan, chat, chat/[id], hapus-akun, info-harian/kirim, jual-beli/aturan, jual-beli/pasang, kontributor, pengaturan, redaksi, verifikasi.
- Dependensi: tidak ada. · Risiko: nol. · Kompleksitas: S.
- Hasil: pola `undangan/page.tsx` merata.
- Kriteria penerimaan: tidak ada halaman berjudul default; halaman privat `robots index:false`.

### P2-2. Loading per segmen (V7) + pola kontainer/tipografi (V4, V6) — **SELESAI v2.1** (loading per segmen, 51 file selaras token)
- Tujuan: skeleton sesuai halaman; hierarki judul & lebar baku terdokumentasi.
- Lingkup: `loading.tsx` baru untuk jual-beli/chat/redaksi/info-harian/kanal memakai skeleton `ui.tsx`; h1 `md:text-display` per kelompok; token `--text-2xs` ganti `text-[11px]`; footer `rounded-t-card`.
- Dependensi: P1-1 (hindari konflik file chrome). · Risiko: rendah. · Kompleksitas: M (banyak file, mekanis).
- Hasil: transisi halaman tidak menampilkan skeleton homepage; DESIGN_SYSTEM memuat 3 lebar baku.
- Kriteria penerimaan: navigasi ke 5 segmen menampilkan skeleton sekelas; tidak ada `text-[11px]` baru.

### P2-3. Cron auth constant-time + dokumentasi dua cron (S7 sebagian) — **SELESAI v2.1** untuk constant-time (`timingSafeEqual`); konsolidasi cron tetap P1-5 **[izin]**
- Tujuan: tutup catatan kecil; peta cron tertulis sebelum konsolidasi.
- Lingkup: `web/src/lib/cron-auth.ts:16` timingSafeEqual; dokumen inventaris 7 cron Vercel + 5 workflow GH (jadwal, penulis, pembaca data).
- Dependensi: tidak ada. · Risiko: nol. · Kompleksitas: S.
- Hasil: guard setara, peta untuk keputusan Fase 5.
- Kriteria penerimaan: 401/503 perilaku sama; dokumen menyebut sumber kebenaran saat ini per data.

---

## NEXT

### P0-5. Keputusan nasib root statis + feature recovery Fase 4 **[izin]**
- Tujuan: satu produk, bukan tiga; menutup permukaan XSS (S4) & lisensi localStorage (S5) di akarnya.
- Lingkup: per fitur statis putuskan migrasi/redirect/arsip: PWA+push, generator AI, kasir/POS, undangan penuh, QRIS, PPOB, CCTV, data wilayah, trip, riwayat pencarian, URL lama. Roadmap di FEATURE_RECOVERY_ROADMAP.md.
- Dependensi: keputusan pemilik per fitur; kredit/biaya generate. · Risiko: tinggi bila salah urut (pengguna lama kasir/undangan). · Kompleksitas: XL (bertahap per fitur).
- Hasil: tiap fitur punya status + jalur; root diarsip ke branch/tag sesudah migrasi, tidak dihapus diam-diam.
- Kriteria penerimaan: tidak ada fitur hilang tanpa pengganti/redirect terverifikasi; tautan undangan lama punya jalan keluar.

### P1-4. PWA + push di `web/` — **PWA SELESAI v2.1, push BELUM** (manifest/ikon/SW network-first/offline/update terkontrol; push butuh VAPID/env + keputusan)
- Tujuan: kembalikan install/offline/push yang hilang saat cutover.
- Lingkup: manifest + service worker (precache hemat, network-first data live, purge URL sensitif, offline fallback — port pelajaran `sw.js` v75), install prompt, Web Push (VAPID baru untuk proyek web, tabel `devices` sudah ada, workflow/Edge push-alert disesuaikan).
- Dependensi: P0-5 keputusan; kunci VAPID = kredensial baru **[izin]**. · Risiko: sedang (SW basi mengunci pengguna di versi lama — wajib strategi update). · Kompleksitas: L.
- Hasil: installable di Android, offline dasar, push cuaca/gempa opt-in.
- Kriteria penerimaan: Lighthouse PWA lolos; update SW tidak menjebak versi lama; push hanya ke yang opt-in; musik & bottom nav tidak regresi.

### P1-5. Konsolidasi sumber data & cron Fase 5 (S7) **[izin mematikan workflow]**
- Tujuan: satu sumber kebenaran per data (pangan/kurs/berita/loker/BBM/CCTV).
- Lingkup: DATABASE_MAP.md + API_INVENTORY.md; putuskan DB vs JSON per data; matikan jalur ganda; bukti slot terjadwal keuangan (cek 21 Des) jadi gerbang.
- Dependensi: P0-5, P2-3. · Risiko: sedang-tinggi (data live basi bila salah matikan). · Kompleksitas: L.
- Hasil: satu penulis per data, umur data terlabel sumber+waktu di UI.
- Kriteria penerimaan: tidak ada dua salinan beda umur; workflow yang dimatikan terbukti tidak lagi dibaca halaman live.

### P1-6. Rate limit store bersama (S3 tahap 3) **[izin layanan/biaya]**
- Tujuan: batas konsisten lintas instance untuk semua endpoint sensitif.
- Lingkup: Upstash Redis (sudah disebut di komentar kode) atau setara; ganti implementasi `rate-limit.ts` tanpa ubah pemanggil.
- Dependensi: akun/env/biaya disetujui pemilik. · Risiko: rendah teknis, ada biaya. · Kompleksitas: M.
- Hasil: limit = angka tertulis, bukan × instance.
- Kriteria penerimaan: uji dua instance, batas tetap; fallback saat store mati = fail-closed untuk OTP/lisensi, fail-open tercatat untuk sisanya (keputusan tertulis).

### P1-7. Lisensi kasir/generator server-side (S5) **[izin produk]**
- Tujuan: FULL tidak bisa dipalsukan dari DevTools; hash kode tidak bocor di client.
- Lingkup: validasi ke `api/license/validate` existing + aktivasi per perangkat; jalur offline kasir diputuskan (grace period bertanda tangan vs online-only); `kasir/buatkode.html` keluar dari repo publik.
- Dependensi: P0-5; komunikasi pelanggan lama. · Risiko: sedang (pelanggan lama terkunci bila transisi kasar). · Kompleksitas: L.
- Hasil: pola localStorage-flag pensiun.
- Kriteria penerimaan: set flag manual tidak membuka FULL; kode lama yang sah tetap bisa aktivasi ulang.

### P2-4. Samakan esc() + audit innerHTML data pengguna (S4) — bila statis masih hidup
- Tujuan: tutup XSS tersimpan di permukaan yang masih dipakai.
- Lingkup: `esc()` lengkap `[&<>"']` semua file statis hidup; audit interpolasi `u/invite.js`, `komunitas.js`, `akun/akun.js`, `undangan/*`, `app.js`.
- Dependensi: P0-5 (bila arsip total, item ini gugur). · Risiko: rendah. · Kompleksitas: M.
- Hasil: tidak ada interpolasi data pengguna tanpa escape.
- Kriteria penerimaan: payload uji `<img onerror>` di nama tamu/komentar tampil sebagai teks.

### P2-5. Warna kanal masuk token (V5) + form mentah ke ui.tsx (V9) — **SELESAI SEBAGIAN v2.1** (token warna kanal + 51 file selaras token; migrasi form mentah bertahap berlanjut)
- Tujuan: identitas palet utuh; form satu perilaku fokus/error.
- Lingkup: token kanal di `globals.css` + `lib/channel-style.ts`; migrasi raw input `verifikasi/masuk/search-client/ai-chat/translator-client/redaksi/editor` bertahap saat file disentuh.
- Dependensi: keputusan rasa warna kanal (pemilik). · Risiko: rendah. · Kompleksitas: M.
- Hasil: nol class palet mentah di luar token; form publik semua lewat `Field`.
- Kriteria penerimaan: grep palet Tailwind di `web/src` = 0 di luar definisi token; kontras label kanal terverifikasi ≥4.5.

### P2-6. Pecah file raksasa
- Tujuan: perubahan aman, review mungkin.
- Lingkup: `lib/seed-data.ts` 2.786 baris, `lib/i18n.ts` 2.719, `lib/data.ts` 1.190, `app/redaksi/page.tsx` 724, `app/page.tsx` 574 (komponen seksi → `home-ui.tsx`).
- Dependensi: tidak ada; lakukan per file dengan test/build sesudahnya. · Risiko: sedang (impor sirkular i18n/data). · Kompleksitas: L bertahap.
- Hasil: tidak ada file >±600 baris di jalur panas.
- Kriteria penerimaan: typecheck+build+e2e hijau; perilaku identik (snapshot halaman kunci).

### P2-7. Performance & SEO terukur Fase 7
- Tujuan: angka, bukan rasa — Android kelas bawah Belitung.
- Lingkup: Lighthouse halaman kunci, logo PNG 1,4 MB → WebP/ukuran tepat, foto konten, bundle client (seed/i18n tidak ikut client), hreflang ID/EN, sitemap lengkapi `/ai`/`/undangan`/listing, metadata sisa.
- Dependensi: P2-1. · Risiko: rendah. · Kompleksitas: M.
- Hasil: PERFORMANCE_REPORT.md dengan before/after.
- Kriteria penerimaan: target tertulis tercapai atau penyimpangan dijelaskan; tidak ada regresi visual.

---

## LATER

### P2-8. CSP nonce (lepas unsafe-inline script) + HSTS eksplisit (S-tambahan) — **HSTS SELESAI v2.1** (+`upgrade-insecure-requests`, `X-Permitted-Cross-Domain-Policies`); CSP nonce belum
- Tujuan: XSS di web tidak lagi dibantu inline script bebas.
- Lingkup: nonce per request via middleware + `next.config.ts`; HSTS sesudah audit subdomain HTTPS **[izin domain]**.
- Dependensi: e2e penuh. · Risiko: sedang (script inline pihak ketiga/analytics). · Kompleksitas: M.
- Hasil: `script-src 'self' 'nonce-…'`.
- Kriteria penerimaan: e2e + axe hijau; tidak ada pelanggaran CSP di console halaman kunci.

### P3-1. Lepas file .bak dari tracking (S6) **[izin hapus]**
- Tujuan: repo publik bersih dari versi lama generator.
- Lingkup: `git rm --cached generator/index.v1.bak.html generator/index.v2.bak.html generator/index.v3.bak.html generator/sw.v2.bak.js generator/sw.v3.bak.js` (path persis; isi tidak dicetak di audit). Riwayat git tetap menyimpan — bila pemeriksaan pemilik menemukan secret asli, rotasi kunci wajib.
- Dependensi: izin pemilik + pemeriksaan isi oleh pemilik. · Risiko: rendah. · Kompleksitas: S.
- Hasil: HEAD tanpa .bak; gitignore `*.bak.*` sudah menjaga ke depan.
- Kriteria penerimaan: `git ls-files | grep bak` kosong.

### P3-2. Mobile Expo/WebView Fase 8 — satu jalur saja
- Tujuan: berhenti memelihara dua cangkang (`mobile/` Expo 52 + `android/` WebView APK uji).
- Lingkup: putuskan PWA (P1-4) vs Expo vs WebView; arsipkan yang kalah; `mobile/.env.example` & lockfile bun diselaraskan bila dipertahankan.
- Dependensi: P1-4 hasil. · Risiko: rendah. · Kompleksitas: M (keputusan) / L (bila Expo dilanjutkan).
- Hasil: satu jalur mobile terdokumentasi.
- Kriteria penerimaan: tidak ada APK uji berkunci sekali pakai beredar sebagai rilis.

### P3-3. Bersih-bersih repo & tooling
- Tujuan: kurangi kebingungan salinan.
- Lingkup: branch lokal lama (audit/*, feat/parity-*, fix/*), `scripts/update-data.workflow.yml` duplikat workflow, `CNAME` sisa GitHub Pages, sitemap/robots statis basi, `next lint` deprecated di script `web/package.json:35` → ESLint CLI, unit test minim (baru license + RLS/security pglite; e2e 13 spec jadi andalan).
- Dependensi: P0-5 untuk file statis. · Risiko: rendah. · Kompleksitas: S–M.
- Hasil: satu salinan tiap hal; lint jalan di Next 15.
- Kriteria penerimaan: tidak ada file duplikat identik ter-track; `npm run lint` hijau.

### P3-4. Musik latar penyempurnaan (Fase 9 — dilarang hapus)
- Tujuan: pertahankan + poles, bukan bongkar.
- Lingkup: Media Session API (kontrol notifikasi Android), status sinkron bila audio gagal di tengah, preferensi ikut akun (opsional).
- Dependensi: uji Android nyata. · Risiko: rendah. · Kompleksitas: S–M.
- Hasil: singleton + volume tersimpan (sudah di `70cd1b8`) dilengkapi kontrol sistem.
- Kriteria penerimaan: play/pause dari notifikasi Android bekerja; tidak ada duplikasi audio antar halaman.

---

## Peta utang teknis (ringkas, bukti)

| Utang | Bukti | Item |
|---|---|---|
| Tiga produk satu repo (web live + statis + mobile) | 681 file ter-track; root statis ±7.123 baris | P0-5, P3-2 |
| Dua cron, dua salinan data | `web/vercel.json` 7 job vs 5 workflow GH; `data/` 96K vs `web/src/data/` 116K | P1-5 |
| File raksasa | seed-data 2.786, i18n 2.719, data 1.190, redaksi 724 | P2-6 |
| Hardcode tersebar | WA_NUMBER di `seed-data.ts:2785`, harga/katalog di HTML statis + seed | P0-5/P2-6 |
| Token vs palet mentah | `channel-style.ts` 29 class; emas legacy di globals | P2-5 |
| Form dua jalur | raw input redaksi 7, search-client 7, verifikasi 5 | P2-5 |
| Test timpang | e2e 13 spec; unit hanya license/RLS/security | P3-3 |
| Env fail-open | layout.tsx:50, data.ts:36 default demo/seed | P0-3 |
| Keamanan statis | innerHTML 137, lisensi localStorage, .bak ter-track | P2-4, P1-7, P3-1 |

## Gerbang keputusan pemilik (berhenti di sini)
Merge PR #65 / deploy production · nasib root statis per fitur · store rate-limit berbayar · VAPID/push · migrasi lisensi pelanggan lama · mematikan workflow cron · hapus .bak · env production · HSTS/subdomain · audit RLS production.

## Status utang setelah v2.1 (19 Desember 2026)

Judul item di atas ditandai SELESAI/SEBAGIAN sesuai keadaan. Ringkas:

- **Selesai v2.1**: P0-1, P0-2, P1-1, P1-3, P2-1, P2-2, P2-3
  (constant-time), PWA dasar (P1-4 sebagian), HSTS (P2-8 sebagian),
  token warna kanal (P2-5 sebagian), lint ESLint 9 flat 0 error
  (bagian P3-3; 7 warning `exhaustive-deps` `t` tersisa), stub AI
  feedback/itinerary, riwayat pencarian + bookmark artikel lokal,
  undangan builder lokal.
- **Sebagian**: P0-3 (banner jujur; verifikasi env production terbuka),
  P1-2 (sweep/cap/`Retry-After`/perluasan; lintas instance belum).
- **Belum / blocked keputusan pemilik**: P0-4 RLS live, P0-5 nasib root
  statis, push (VAPID/env), P1-5 konsolidasi cron, P1-6 rate-limit store
  bersama berbayar, P1-7 lisensi kasir/generator + port BYOK/biaya,
  P2-4 XSS statis lama, P2-6 file raksasa, P2-7 Lighthouse/perf terukur,
  CSP nonce, P3-1 hapus backup ter-track, kasir/POS penuh, undangan
  penuh, QRIS dinamis, PPOB transaksi, CCTV, WhatsApp OTP aktif (env
  Meta), migrasi kolom `reason`, merge PR #65 + deploy production,
  verifikasi env Vercel production (`DATABASE_URL`).

QA v2.1: build/typecheck hijau, lint 0 error, unit 17/17 + 6/6,
`qa-final.mjs` PASS (12 bagian, 54/54 link, overflow 0, axe 0, musik,
manifest/SW/offline/redirect).

**NOT TESTED v2.1 (eksplisit):** Android asli, offline sungguhan saat
jaringan putus, RLS/DB production live, Lighthouse, E2E existing penuh,
link eksternal.
