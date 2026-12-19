# PRIORITAS SECURITY FASE 6 — iTAP v2.1 

- Tanggal: 19 Desember 2026. Worktree `~/workspace/itap-v2-worktree`, branch `redesign/itap-v2` @ `41714b5`.
- Metode: verifikasi 8 prioritas master prompt ke kode nyata. **Tidak mengubah kode, tidak commit, tidak uji live/red-team production.** Nilai secret tidak dicetak; hanya path/jenis/pola.
- Prinsip pemilik: tidak menyatakan "aman" tanpa verifikasi. RLS live, env production, isi fixture e2e = NOT TESTED.
- Legenda kewenangan: **[branch]** = aman dikerjakan di branch redesign (validasi/timeout/header/test); **[izin]** = butuh persetujuan Teguh (hapus file, auth, layanan berbayar, env production, migrasi).

Ringkasan vonis 8 prioritas saat audit: **semuanya terkonfirmasi masih ada**
di head saat itu. **Status setelah implementasi v2.1 ada di bagian akhir**
(S1/S2 selesai, S3/S8 sebagian, S4–S7 menunggu keputusan pemilik). Satu temuan tambahan sekelas: fetch hapus-akun tanpa timeout (S2b). Fondasi yang sudah baik tetap: CSP/header (`web/next.config.ts:13-42`), cron fail-closed, lisensi server-side web, JSON-LD escape, proxy gambar membatasi tipe/ukuran/SVG, fitur tanpa kunci 501/503 jujur.

---

## S1. SSRF proxy gambar `/api/img` — redirect tanpa validasi ulang [branch] — PRIORITAS 1 — **SELESAI v2.1**

Bukti `web/src/app/api/img/route.ts`:
- Validasi awal baik: hanya `https:`, port kosong, tanpa username, host mengandung titik, bukan IP literal (`/^[\d.]+$/`), bukan IPv6 literal, blokir `(^|\.)(localhost|local|internal|vercel\.app)$` (baris 42–53). Timeout 6 dtk (55–56), wajib `image/*` non-SVG (65), ukuran 500 B–20 MB (67), keluaran selalu WebP via sharp (68–72), `nosniff` (78).
- **Celah**: `redirect: "follow"` (baris 60) — URL akhir sesudah redirect **tidak divalidasi ulang**. Host publik yang lolos validasi bisa 302 ke `https://169.254.169.254/...`, host internal, atau `*.vercel.app` dan server akan mengikutinya. Mitigasi tak langsung: respons wajib image non-SVG dan di-re-encode sharp, jadi eksfiltrasi data non-gambar tertutup; yang tersisa = SSRF buta (memicu request GET internal, timing/port-scan kasar, membebani host internal) + potensi gambar internal bocor bila endpoint internal mengembalikan image.
- Celah kedua: `await res.arrayBuffer()` (66) membaca **seluruh** body sebelum cek 20 MB — respons raksasa/chunked tanpa Content-Length bisa menghabiskan memori fungsi sebelum ditolak.
- Residual yang tidak tertutup patch di bawah: DNS rebinding (host publik resolve ke IP privat). Penutupan penuh butuh resolusi DNS + pin IP — kompleksitas tinggi; catat sebagai risiko sisa, jangan klaim tuntas.

Patch persis yang diusulkan untuk koordinator (satu file, perilaku sukses tidak berubah):

```ts
// Ganti blok fetch tunggal (baris 55-62) dengan loop redirect tervalidasi.
function isAllowedTarget(t: URL): boolean {
  const host = t.hostname.toLowerCase();
  return (
    t.protocol === "https:" && t.port === "" && t.username === "" &&
    host.includes(".") && !/^[\d.]+$/.test(host) && !host.includes(":") &&
    !/(^|\.)(localhost|local|internal|vercel\.app)$/.test(host)
  );
}
// di GET: if (!isAllowedTarget(target)) return fail(400);
let current = target;
let res: Response | null = null;
for (let hop = 0; hop <= 3; hop++) {
  res = await fetch(current, {
    signal: ctrl.signal, redirect: "manual",
    headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
  });
  if (![301, 302, 303, 307, 308].includes(res.status)) break;
  const loc = res.headers.get("location");
  if (!loc || hop === 3) return fail(404);
  try { current = new URL(loc, current); } catch { return fail(404); }
  if (!isAllowedTarget(current)) return fail(404); // redirect ke internal ditolak
}
if (!res) return fail(404);
```

Dan batas baca streaming menggantikan `arrayBuffer()` (baris 66–67): tolak dini bila `content-length > MAX_BYTES`, lalu baca `res.body.getReader()` akumulasi chunk, batalkan (`reader.cancel()`) begitu total > `MAX_BYTES`. Test: unit test handler dengan fetch mock — redirect ke `169.254.169.254`/`localhost`/`*.vercel.app` harus 404; redirect publik→publik tetap 200; body >20 MB ditolak tanpa OOM.

Risiko patch: rendah (CDN gambar berita yang redirect http→https atau antar-host publik tetap jalan; redirect ke http kini ditolak — memang seharusnya, dan fallback 404 → browser coba URL asli sudah ada di desain).

## S2. Fetch tanpa timeout — Resend + WhatsApp OTP (+1 temuan baru) [branch] — **SELESAI v2.1**

Bukti:
- `web/src/lib/email.ts:24-28` — `fetch("https://api.resend.com/emails", …)` tanpa `signal`. Tanpa kunci mengembalikan `{sent:false}` jujur (baik), tetapi bila kunci ada dan Resend menggantung, pemanggil ikut menggantung sampai timeout platform.
- `web/src/app/api/auth/whatsapp-otp/send/route.ts:54-61` — fetch Edge Function `whatsapp-otp` tanpa timeout. Sudah fail-closed 503 selama env Meta kosong dan nomor diambil dari profil sendiri (baik); risiko muncul saat OTP diaktifkan.
- **Baru (sekelas, belum di dokumen lama)**: `web/src/app/api/me/route.ts:41` — fetch Edge Function `delete-account` juga tanpa timeout (jalur hapus akun bisa menggantung).
- Pembanding benar: Gemini `lib/server/gemini.ts:32-49` AbortController 20 dtk; `/api/img` 6 dtk; Google auth settings timeout 5 dtk; daily sources 5–10 dtk. Client-side fetch (`lib/license.ts:55`, `lib/session-client.ts:16,30`) tidak kritis.

Patch persis (tiga titik, pola sama):

```ts
// email.ts:24 — tambah satu baris di opsi fetch:
signal: AbortSignal.timeout(8000),
// whatsapp-otp/send/route.ts:54:
signal: AbortSignal.timeout(10000),
// me/route.ts:41:
signal: AbortSignal.timeout(10000),
```

`AbortSignal.timeout` tersedia di runtime Node 18+/Vercel. Perilaku error sudah tertangani: email melempar → pastikan pemanggil `sendEmail` menangkap (cek pemanggil; bila tidak, bungkus try/catch mengembalikan `{sent:false, reason:"resend-timeout"}` agar kontrak jujur dipertahankan); dua route lain sudah dalam try/catch → 502. Risiko: sangat rendah.

## S3. Rate limit in-memory endpoint sensitif [branch sebagian / izin untuk store berbayar] — **SEBAGIAN v2.1**

Bukti `web/src/lib/rate-limit.ts`:
- Token bucket `Map` per proses (baris 6), komentar sendiri mengakui tidak konsisten antar-instance serverless (1–5). Di Vercel, tiap instance punya bucket sendiri → batas efektif = limit × jumlah instance; cold start mereset.
- **Map tidak pernah dibersihkan** — entri kedaluwarsa hanya ditimpa bila kunci sama datang lagi; kunci unik (IP × aksi) menumpuk selamanya di instance berumur panjang = kebocoran memori lambat + vektor DoS memori dengan IP berputar.
- Kunci IP dari `x-forwarded-for` entri pertama (29–35) — di belakang Vercel header ini diisi platform (dapat dipercaya), tetapi bila suatu saat di belakang proxy lain, mudah dipalsukan untuk menghindari limit.
- Cakupan: 16 route memakai `checkRateLimit`/`rateLimit` — termasuk sensitif: signup, email-OTP send/verify, WhatsApp-OTP send/verify (3), password-reset request/confirm, `license/validate`, ai/chat (IP 10/10 mnt + per-user 40/jam + global 300/jam), translate, komentar, listings, threads/messages, contributions, info-submissions. Batas default 5/15 mnt (`lib/api.ts:39-42`).

Mitigasi bertahap:
1. **[branch, sekarang]** Bersihkan Map berkala (sweep entri `now >= resetAt` tiap N panggilan / bila `buckets.size > 5000`) + cap ukuran. 10 baris, nol perilaku berubah.
2. **[branch, sekarang]** Untuk OTP/lisensi tambahkan batas per-akun/per-nomor di DB (pola `license_attempts`/`whatsapp_otps` sudah ada di skema) — batas yang tidak bergantung instance untuk aksi paling sensitif. Perlu cek skema dulu; tanpa migrasi bila kolom sudah ada.
3. **[izin]** Store bersama (Upstash Redis disebut di komentar `rate-limit.ts:2-3`) = layanan/env baru → persetujuan pemilik + biaya. Jangan pasang diam-diam.

## S4. XSS situs statis lama — `innerHTML` masif [izin untuk penghapusan; branch untuk escape] — **BELUM (keputusan pemilik)**

Bukti (hitung ulang head ini): **137 kemunculan `innerHTML`** di luar `web/` (dokumen lama ±120 — bertambah karena file .bak ikut terhitung), terbanyak `app.js` 16, `kasir/app.js` 12, `komunitas.js` 9, `akun/akun.js` 9, `undangan/akun/akun.js` 7, `generator/index.html` 7, `u/invite.js` 6, `data-belitung.js` 6, lalu undangan/ppob/generator-studio. `insertAdjacentHTML` 3× di `komunitas.js:625-646` (sudah `esc()`), `document.write` 1× cetak laporan kasir (`kasir/app.js:90`, memakai `esc()` untuk nama toko/item).
- Peredam yang ada: helper `esc()` didefinisikan di ≥10 file (akun, berita, cctv, kasir, komunitas, loker, publik, u/invite, undangan admin/editor). **Tidak konsisten**: `kasir/app.js:12` & `cctv.js:4` esc tanpa `'` (rawan di atribut single-quote); tidak ada jaminan semua interpolasi `innerHTML` melewati esc — audit per titik belum dilakukan (NOT TESTED per titik).
- Konteks risiko: root statis tidak terlayani di domain utama (Vercel root = `web/`), tetapi repo publik dan alur undangan/kasir/generator masih dipakai pengguna lama; data warga (nama tamu undangan di `u/invite.js`, konten komunitas, data Supabase lama di `akun/akun.js`) adalah vektor XSS tersimpan klasik.

Mitigasi: (a) **[branch]** samakan `esc()` lengkap `[&<>"']` di semua file statis yang masih hidup + audit interpolasi `innerHTML` yang memuat data pengguna (prioritas `u/invite.js`, `komunitas.js`, `akun/akun.js`, `undangan/*`); (b) **[izin]** keputusan nasib root statis (migrasi/arsip) — menghapus permukaan XSS sekaligus, tetapi menghilangkan generator/kasir/undangan/PPOB/CCTV/PWA; keputusan pemilik (Fase 4).

## S5. Lisensi localStorage kasir/generator bisa dipalsukan [izin produk; branch dokumentasi] — **BELUM (keputusan pemilik)**

Bukti:
- `kasir/lock.js:11,14,16` — aktivasi menulis `localStorage itap_kasir_full='1'` (+owner/exp/plan); `kasirFull()` hanya membaca flag itu. Siapa pun bisa `localStorage.setItem('itap_kasir_full','1')` di DevTools → FULL tanpa kode.
- `generator/lock.js:5` — pola sama `itap_full='1'`; hash kode pembanding (`HASH.includes(await sha(c))`) tertanam di client, jadi kode valid bisa di-brute-force offline terhadap hash yang bocor bersama file.
- `kasir/buatkode.html` ikut ter-track — pembuat kode lisensi di repo publik (isi tidak dicetak di sini).
- Kontras: lisensi `web/` sudah server-side (hash+pepper Edge Function, migrasi 0007, `api/license/validate` + rate limit) — pola benar sudah ada.

Mitigasi: jangan pakai pola localStorage untuk fitur berbayar baru (aturan); migrasi kasir/generator ke validasi server `web/` adalah pekerjaan produk **[izin]** (menyentuh pelanggan lama + kemungkinan offline kasir). Di branch cukup dokumentasikan + tandai deprecated. Risiko saat ini: kebocoran pendapatan produk lama, bukan data pengguna.

## S6. File backup ter-track git [izin hapus] — **BELUM (izin pemilik)**

Bukti: 5 file ter-track meski `.gitignore` sudah memuat `*.bak.*` (ter-track sebelum aturan ada; gitignore tidak melepas file ter-track):
- `generator/index.v1.bak.html` (24 KB), `generator/index.v2.bak.html` (32 KB), `generator/index.v3.bak.html` (36 KB), `generator/sw.v2.bak.js`, `generator/sw.v3.bak.js`.
- Isi **tidak dicetak**. Pemindaian pola saja: ketiga `.bak.html` memuat `innerHTML` (4/4/7) dan pola kata `api-key/secret/token/password` (1/1/3 kemunculan — kemungkinan besar label/placeholder input API key pengguna generator, **belum diverifikasi isinya**); tidak ada pola Supabase. Jangan simpulkan ada secret asli tanpa pemeriksaan pemilik.
- Juga ter-track dan perlu kesadaran: `web/.env.example` + `mobile/.env.example` (nama variabel saja, memang disengaja), `config.js` root memuat anon/publishable key + VAPID public key proyek lama (publik by design, mengikat ke proyek lama), fixture password e2e `web/e2e/f04-auth.spec.ts` (isi sengaja tidak dibaca — pastikan bukan kredensial asli).

Mitigasi **[izin]**: `git rm --cached` 5 file .bak (riwayat git tetap menyimpan isinya — penghapusan dari HEAD bukan penghapusan dari sejarah; bila ternyata memuat secret asli, rotasi kunci adalah satu-satunya penutup). Jangan hapus tanpa persetujuan pemilik; di branch cukup daftar ini.

## S7. Dua sistem cron [izin konsolidasi; branch dokumentasi/penanda] — **BELUM konsolidasi; cron secret constant-time SELESAI v2.1**

Bukti:
- Vercel: 7 job `web/vercel.json` (daily-info-fetch 00:15 UTC, daily-news 01:15, availability-reminders 02:00, daily-prices 03:15, sold-listing-cleanup 19:00, deleted-listing-purge 20:00, auth-cleanup 21:00; region sin1) → menulis DB.
- GitHub Actions: 5 workflow terjadwal `.github/workflows/{cctv,cek-domain,keuangan,push-alert,update-data}.yml` (cctv 2 jam, cek-domain 30 mnt, keuangan Sen–Jum 08:40/11:40/15:40 WIB, push-alert 15 mnt, update-data multi-slot) → menulis `data/*.json` statis (+ salinan `web/src/data/*.json`).
- Risiko: dua salinan data beda umur (harga/kurs/berita/loker), kebingungan sumber kebenaran, workflow lama tetap jalan walau situs statis tidak terlayani. Bukan kebocoran.
- Penjaga cron web: `lib/cron-auth.ts:7-19` fail-closed 503 tanpa `CRON_SECRET`, 401 bila Bearer tidak cocok — baik; perbandingan string biasa (16) bukan constant-time, risiko rendah. **[branch]** patch aman: `crypto.timingSafeEqual` dengan cek panjang. Perhatian riwayat: workflow keuangan pernah gagal antre/rebase (18 Des) — bukti slot terjadwal dicek 21 Des; jangan klaim tuntas sebelum itu.

Mitigasi: **[izin]** putuskan sumber kebenaran per data (DB vs JSON) lalu matikan jalur ganda (Fase 5); mematikan workflow = mengubah perilaku data live, bukan keputusan branch.

## S8. Env demo/production — default fail-open [branch guard; izin env production] — **SEBAGIAN v2.1**

Bukti:
- Banner demo: `web/src/app/layout.tsx:50` `showDemoBanner = process.env.NEXT_PUBLIC_DEMO_BANNER !== "false"` — **default tampil**; lupa set env di production = banner demo tampil ke publik. Komentar (47–49) mengakui ini disengaja selama mode seed.
- Seed fallback: `web/src/lib/data.ts:36` `!isDbConfigured() && process.env.ITAP_ALLOW_SEED_FALLBACK !== "false"` — **default aktif**; DATABASE_URL hilang/salah di production → situs menyajikan data seed seolah nyata (persis larangan master prompt Fase 2.1), hanya dibedakan banner bila env banner juga benar.
- Env yang dirujuk kode: NEXT_PUBLIC_SUPABASE_URL (20×), ANON_KEY (8×), DATABASE_URL (5×), SITE_URL, DEMO_BANNER, GEMINI_API_KEY/MODEL, SERVICE_ROLE_KEY, RESEND_API_KEY/FROM, ITAP_ALLOW_SEED_FALLBACK, CRON_SECRET (+ META_WHATSAPP_* di Edge Function). `web/.env.example` mendokumentasikan nama saja dengan peringatan benar. Status env production nyata = NOT TESTED dari repo.

Patch guard aman yang diusulkan **[branch]** (perilaku preview/demo tidak berubah, production jadi fail-closed):

```ts
// layout.tsx:50 — banner hanya bila eksplisit demo ATAU bukan production Vercel:
const showDemoBanner =
  process.env.NEXT_PUBLIC_DEMO_BANNER === "true" ||
  (process.env.NEXT_PUBLIC_DEMO_BANNER !== "false" &&
    process.env.VERCEL_ENV !== "production");
// data.ts:36 — seed tidak pernah menyamar di production:
return !isDbConfigured() &&
  process.env.ITAP_ALLOW_SEED_FALLBACK !== "false" &&
  process.env.VERCEL_ENV !== "production";
```

Catatan: `NEXT_PUBLIC_*` ter-inline saat build; `VERCEL_ENV` server-side tersedia di layout server component & data.ts. Verifikasi sesudah patch: build preview banner tampil, build production tanpa env banner → tidak tampil, production tanpa DATABASE_URL → error jujur bukan seed. Mengubah nilai env production itu sendiri = **[izin]**.

## Tambahan header [branch, uji dulu] — **SELESAI v2.1** (HSTS + `upgrade-insecure-requests` + `X-Permitted-Cross-Domain-Policies`; CSP nonce belum)
`web/next.config.ts:13-42`: CSP produksi tanpa unsafe-eval tetapi `script-src 'unsafe-inline'` masih ada; `img-src https:` longgar (konsekuensi proxy/fallback gambar); tidak ada `Strict-Transport-Security` eksplisit di config (Vercel mungkin menambahkannya — NOT TESTED live). Usulan aman: tambah HSTS `max-age=63072000; includeSubDomains` **setelah** memastikan domain+subdomain full HTTPS (keputusan pemilik bila ada subdomain http); pengetatan CSP nonce = pekerjaan tersendiri dengan uji e2e, jangan diam-diam.

## Urutan pengerjaan yang disarankan
1. **[branch]** S2 timeout (3 titik) + S1 redirect tervalidasi + batas streaming + test — dampak keamanan tertinggi, risiko regresi terendah.
2. **[branch]** S8 guard env fail-closed + S3 sweep Map + cron timingSafeEqual.
3. **[branch]** S4 samakan esc() + audit titik innerHTML data pengguna.
4. **[izin]** S6 lepas .bak dari tracking; S3 store rate-limit bersama; S5 migrasi lisensi; S7 konsolidasi cron; keputusan nasib root statis (menutup S4/S5 sekaligus).

## NOT TESTED
RLS live per tabel (anon key via PostgREST — wajib sebelum klaim aman), penetrasi SSRF nyata, env production, isi .bak/fixture e2e, perilaku Edge Function proyek lama, header live production.

## Status setelah implementasi v2.1 (19 Desember 2026)

- **S1 SELESAI**: `/api/img` redirect manual maks 3 hop, validasi ulang
  tiap hop, baca streaming berbatas 20 MB (`web/src/lib/img-proxy.ts`),
  unit test 6/6. Risiko sisa DNS rebinding tetap dicatat — tidak diklaim
  tuntas, penetrasi live NOT TESTED.
- **S2 SELESAI**: timeout Resend 8 dtk, WhatsApp OTP 10 dtk, hapus akun
  10 dtk, fetch server lain ber-`AbortSignal.timeout`. Aktivasi WhatsApp
  OTP (env Meta) tetap keputusan pemilik.
- **S3 SEBAGIAN**: rate limit diperluas 25 route + `Retry-After` + sweep/
  cap bucket 5000. Tetap in-memory per instance (batas efektif =
  limit × instance, reset cold start) — didokumentasikan apa adanya;
  store bersama berbayar = izin/biaya pemilik.
- **S4 BELUM**: XSS statis lama tidak disentuh; situs lama tidak
  terlayani di domain utama. Hapus/arsip/escape = keputusan pemilik.
- **S5 BELUM**: lisensi localStorage kasir/generator tetap; port
  berlisensi server-side/BYOK + biaya = keputusan pemilik.
- **S6 BELUM**: backup sensitif ter-track belum dihapus (izin pemilik;
  riwayat git tetap menyimpan).
- **S7 SEBAGIAN**: `CRON_SECRET` kini constant-time (`timingSafeEqual`);
  konsolidasi dua cron = keputusan pemilik.
- **S8 SEBAGIAN**: banner demo logika seed/preview/force (seed tidak bisa
  tanpa label, production ber-DB tidak berlabel demo; `isSeedMode`).
  Production tanpa `DATABASE_URL` tetap seed berlabel; verifikasi env
  Vercel production = pekerjaan pemilik/koordinator, NOT TESTED.
- **Header SELESAI**: HSTS, `upgrade-insecure-requests`,
  `X-Permitted-Cross-Domain-Policies`. CSP nonce belum.
- Tambahan: stub AI feedback/itinerary kini auth+ownership+validasi+
  rate limit, 503 jujur tanpa DB (`reason` tidak tersimpan, migrasi =
  keputusan pemilik); service worker tak pernah meng-cache `/api`/
  halaman pribadi; redirect URL lama terverifikasi.

**NOT TESTED v2.1 (eksplisit):** Android asli, offline sungguhan saat
jaringan putus, RLS/DB production live, Lighthouse, E2E existing penuh,
link eksternal. RLS live per tabel tetap wajib sebelum klaim aman.

**Blocked / keputusan pemilik (belum dikerjakan, jangan diklaim selesai):**
merge PR #65 + deploy production; QRIS dinamis, PPOB transaksi, CCTV, push
notification (butuh VAPID/env), WhatsApp OTP aktif (env Meta), port AI
generator berlisensi/BYOK + biaya, kasir/POS penuh, undangan penuh
(RSVP/tautan tamu/amplop), hapus backup sensitif ter-track + XSS statis lama
(situs lama tidak terlayani di domain utama), rate-limit store bersama
berbayar, migrasi kolom `reason` feedback, verifikasi env Vercel production
(termasuk `DATABASE_URL`).
