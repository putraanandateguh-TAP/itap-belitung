# Panduan Deployment iTAP Belitung (per 19 Desember 2026)

## Aturan keras

- **Merge ke `main` dan deploy production wajib persetujuan eksplisit
  pemilik (Teguh).** Branch `redesign/itap-v2` berhenti di PR + preview untuk
  review; jangan merge sebelum review selesai.
- Jangan force-push, jangan hapus repo/DB/domain/env.
- `DATABASE_URL` production memakai pooler port 6543 dan `getDb()` `max:1` —
  jangan diubah tanpa uji build.
- Nilai secret tidak ditulis di repo/dokumen; env diatur di Vercel/Supabase.

## Topologi saat ini

- Production: Vercel, Root Directory `web`, region `sin1`, domain
  itapbelitung.my.id, 7 cron di `web/vercel.json`, Vercel Web Analytics aktif
  (paket Hobby).
- Preview: setiap branch/PR mendapat deployment preview Vercel. URL preview
  **diambil persis dari komentar Vercel di PR** — jangan menebak URL dari
  nama branch (pernah kejadian URL tebakan tidak bisa dibuka). Preview
  mungkin meminta login Vercel.
- Root statis repo tidak terlayani di domain utama; GitHub Actions tetap
  memperbarui `data/*.json` legacy.

## Alur kerja branch redesign

1. Kerja di branch `redesign/itap-v2` (berangkat dari head PR #64 `9cec2bf`
   agar fondasi mockup tidak hilang), commit terstruktur, stage file spesifik
   (jangan `git add -A`).
2. Build lokal dulu: di `web/`, `npm run build` harus hijau; catat First
   Load JS. Uji link internal dan screenshot desktop/mobile dari build lokal
   bila menyentuh tampilan.
3. Push branch, buat PR ke `main`, tunggu preview Vercel berstatus Ready,
   laporkan URL preview persis dari komentar Vercel.
4. Pemilik review preview (mata pemilik di HP adalah gerbang kualitas).
5. Merge + deploy production hanya setelah persetujuan eksplisit pemilik;
   setelah merge, verifikasi deployment READY dan cek live halaman terdampak
   sebelum menyatakan selesai. "Merged" bukan "terbukti di production".

## Env yang dirujuk kode (nama saja)

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DEMO_BANNER` (produksi harus `false`),
`SUPABASE_SERVICE_ROLE_KEY` (server saja, jangan pernah ke client/
`NEXT_PUBLIC_*`), `DATABASE_URL`, `CRON_SECRET`, `GEMINI_API_KEY`,
`GEMINI_MODEL`, `RESEND_API_KEY`, `RESEND_FROM`,
`ITAP_ALLOW_SEED_FALLBACK`, `META_WHATSAPP_*` (secret Edge Function).
Tanpa `DATABASE_URL`, aplikasi jatuh ke seed in-memory kecuali
`ITAP_ALLOW_SEED_FALLBACK=false` — pastikan production tidak diam-diam
memakai seed.

## Checklist sebelum merge production (fase mana pun)

- [ ] Build hijau + First Load JS tercatat.
- [ ] Preview Ready dan sudah dilihat pemilik.
- [ ] Tidak ada fitur existing yang hilang/terhapus diam-diam.
- [ ] Perubahan data/DB: audit RLS per tabel + red-team anon sebelum rilis.
- [ ] Tidak ada secret baru tertanam di repo/client.
- [ ] Persetujuan eksplisit pemilik untuk merge + deploy.
- [ ] Setelah deploy: verifikasi READY + cek live, laporkan bukti.

## Rollback

Vercel menyimpan deployment sebelumnya; rollback production = promosikan
deployment lama dari dashboard Vercel (tindakan pemilik/atas persetujuan
pemilik). Jangan mengedit `main` langsung untuk "memperbaiki cepat" tanpa
PR, kecuali atas perintah eksplisit pemilik.

## Pembaruan v2.1 (19 Desember 2026)

- Keadaan: implementasi v2.1 selesai di branch `redesign/itap-v2`
  (responsive, keamanan, PWA dasar, stub AI nyata, fitur lokal, visual/
  SEO/a11y, lint ESLint 9). **Belum merge, belum deploy production** —
  gerbangnya merge PR #65 + persetujuan eksplisit pemilik. Aturan keras
  di atas tidak berubah.
- Pemeriksaan lokal v2.1 yang sudah hijau: build, typecheck, lint
  0 error (7 warning `exhaustive-deps` `t`), unit license 17/17 +
  img-proxy 6/6, `web/tests/qa-final.mjs` (12 bagian, 54/54 link
  internal, overflow 0, axe 0 di `/` `/cari` `/info-harian`, musik,
  manifest/SW/offline/redirect PASS).
- **Sebelum merge/deploy, verifikasi env Vercel production** (belum
  terverifikasi dari repo — NOT TESTED): `DATABASE_URL` pooler port 6543
  terisi (tanpa itu situs menyajikan seed berlabel banner demo),
  `NEXT_PUBLIC_DEMO_BANNER` tidak dipaksa `true`, kunci
  Gemini/Resend/Meta WhatsApp sesuai keputusan. Banner demo kini
  otomatis: seed/preview/force.
- Sesudah deploy (bila disetujui): verifikasi deployment READY, cek live
  homepage + redirect URL lama (`/generator` → `/produk`, `/iklan` →
  `/jasa`, `/privasi.html` → `/privasi`), manifest/service worker/
  `offline.html` terlayani, header HSTS tampil, dan PWA tidak meng-cache
  `/api`/halaman pribadi. Uji Android asli + offline putus jaringan +
  RLS live tetap NOT TESTED sampai benar-benar dilakukan.
- Rollback tidak berubah (promosikan deployment lama atas persetujuan
  pemilik). Catatan PWA: service worker lama di perangkat pengguna
  memperbarui lewat tombol muat ulang terkontrol; rollback server tidak
  otomatis mencabut SW yang sudah terpasang — pertimbangkan saat
  memutuskan rollback.

**Blocked / keputusan pemilik (belum dikerjakan, jangan diklaim selesai):**
merge PR #65 + deploy production; QRIS dinamis, PPOB transaksi, CCTV, push
notification (butuh VAPID/env), WhatsApp OTP aktif (env Meta), port AI
generator berlisensi/BYOK + biaya, kasir/POS penuh, undangan penuh
(RSVP/tautan tamu/amplop), hapus backup sensitif ter-track + XSS statis lama
(situs lama tidak terlayani di domain utama), rate-limit store bersama
berbayar, migrasi kolom `reason` feedback, verifikasi env Vercel production
(termasuk `DATABASE_URL`).
