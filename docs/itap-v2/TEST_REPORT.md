# Laporan Pengujian iTAP v2 — Fase 1–2 (19 Desember 2026)

Aturan: yang tidak diuji ditulis **NOT TESTED**, tidak diklaim PASS.

## PASS (terbukti di tahap ini)

| Uji | Hasil | Bukti/cara |
|---|---|---|
| Audit repo read-only Fase 1 | PASS | Baca kode + pemindaian lokal; ringkasan di `PROJECT_AUDIT.md` |
| Build produksi lokal `web/` | PASS | `next build` hijau; First Load JS homepage 161 kB, shared 103 kB |
| Homepage 12 bagian tampil dengan data nyata | PASS (lokal) | Cuaca BMKG, gelombang Open-Meteo Marine berlabel, salat, terbit–terbenam astronomi 05.39–17.56 WIB (19 Des 2026), artikel wisata/kuliner/cerita/berita nyata, pangan/kurs/lowongan, produk/jasa/kedai nyata |
| Link internal homepage | PASS (lokal) | 58 link internal diperiksa, semua 200 |
| Token palet + kontras | PASS (hitung) | Rasio WCAG dihitung dan ditulis di `globals.css` (lihat `DESIGN_SYSTEM.md`) |
| Musik: singleton, state sinkron, volume tersimpan, MediaSession | PASS (kode + build) | Commit `70cd1b8`; satu instance Audio, state mengikuti event audio, `itap_music_volume` |
| Screenshot homepage desktop 1440px + mobile 390px | PASS (build lokal) | Headless Chromium dari build lokal branch `redesign/itap-v2`, data seed + fetch live; file disimpan di luar repo oleh pemilik/pengujian |
| Push branch + PR + preview Vercel | Dilaporkan terpisah | URL preview diambil persis dari komentar Vercel di PR, bukan ditebak |

## NOT TESTED (eksplisit, belum boleh diklaim)

- Visual di browser pengguna dan **Android asli** (screenshot headless bukan
  pengganti mata pemilik di HP).
- Musik di Android nyata: autoplay restriction, MediaSession di notifikasi,
  perilaku saat pindah aplikasi.
- **Lighthouse** dan Core Web Vitals.
- Data **DB production**: pengujian lokal memakai seed + fetch live.
- RLS live / red-team akses anon per tabel (catatan lama 22 Nov 2026 SAFE;
  tidak diuji ulang).
- Status env produksi: demo banner, kunci Gemini, Resend, Meta WhatsApp OTP.
- Link eksternal (wa.me, GrabFood/GoFood, operator, medsos) secara live.
- E2E Playwright (13 spec termasuk `music.spec.ts` dan axe) tidak dijalankan
  ulang di tahap akhir ini; unit test lisensi/RLS pglite juga tidak
  dijalankan ulang.
- Halaman selain homepage setelah perubahan token (regresi visual halaman
  lain belum diperiksa satu per satu).

## FAIL / temuan yang belum diperbaiki (didokumentasikan, bukan disembunyikan)

- Rute jualan lama 404 di web: `/generator`, `/kelas-ai`, `/jasa-web`,
  `/jasa-chatbot`, `/paket-kreator`, `/prompt-pack`, `/iklan`.
- PWA/install/push tidak ada di `web/`; undangan web hanya penampung; kasir
  redirect ke kedai; QRIS/PPOB/CCTV hanya di statis lama.
- API Resend & WhatsApp-OTP tanpa timeout; proxy `/api/img` risiko SSRF
  redirect; rate limit in-memory.
- Simpan itinerary AI 501; WhatsApp OTP 503; toggle notifikasi belum
  terhubung push.

Perbaikan temuan di atas adalah fase berikutnya dan sebagian menunggu
keputusan pemilik (migrasi/redirect/arsip fitur statis). Branch ini berhenti
di Fase 1–2 untuk review; **jangan merge/deploy production sebelum review
Teguh**.

## Hasil v2.1 (19 Desember 2026)

### PASS (terbukti lokal, mode seed + fetch live; bukan DB production)

| Uji | Hasil | Bukti/cara |
|---|---|---|
| Build produksi lokal `web/` | PASS | `next build` hijau |
| Typecheck | PASS | hijau |
| Lint ESLint 9 flat (`eslint-config-next`) | PASS 0 error | 7 warning `exhaustive-deps` variabel `t` (tercatat, bukan disembunyikan) |
| Unit test license | PASS 17/17 | `web/tests/license.test.ts` |
| Unit test img-proxy | PASS 6/6 | `web/tests/img-proxy.test.ts` (redirect maks 3 hop tervalidasi + batas streaming 20 MB) |
| QA final homepage 12 bagian | PASS | `web/tests/qa-final.mjs` |
| Link internal | PASS 54/54 | `qa-final.mjs` |
| Overflow horizontal 360/390/1280/1440 | PASS 0 | `qa-final.mjs`; rentang penuh 360–430 + 1280–1536 di `RESPONSIVE_QA.md` (nav desktop 11/11) |
| Axe `/`, `/cari`, `/info-harian` | PASS 0 violations | `qa-final.mjs`, setelah fix aria logo |
| Musik play/pause/preferensi | PASS (lokal) | elemen audio dibuat JS, bukan di DOM awal |
| Manifest / service worker / offline / redirect URL lama | PASS (lokal) | `qa-final.mjs`; redirect `/generator` dkk → `/produk`, `/iklan` dkk → `/jasa`, `/privasi.html` → `/privasi` |

### NOT TESTED v2.1 (eksplisit, belum boleh diklaim PASS)

- Android asli (install PWA, safe-area notch, keyboard, musik/MediaSession
  di perangkat nyata).
- Offline sungguhan saat jaringan putus (service worker baru terverifikasi
  lokal, bukan uji putus jaringan nyata).
- RLS/DB production live (red-team anon per tabel belum dijalankan ulang).
- Lighthouse / Core Web Vitals.
- E2E existing penuh (13 spec Playwright tidak dijalankan penuh di v2.1).
- Link eksternal (wa.me, GrabFood/GoFood, operator, medsos) secara live.
- Env Vercel production (termasuk `DATABASE_URL`, banner demo, kunci
  Gemini/Resend/Meta WhatsApp).

### Temuan lama yang kini tertutup v2.1

Rute jualan lama 404 (redirect terverifikasi), PWA dasar di `web/`,
simpan itinerary + AI feedback stub 501 (kini implementasi nyata, 503
jujur tanpa DB; `reason` belum tersimpan), timeout Resend/WhatsApp-OTP/
hapus akun, SSRF redirect `/api/img`, rate limit diperluas +
`Retry-After` + cap bucket.

### Masih terbuka / blocked

**Blocked / keputusan pemilik (belum dikerjakan, jangan diklaim selesai):**
merge PR #65 + deploy production; QRIS dinamis, PPOB transaksi, CCTV, push
notification (butuh VAPID/env), WhatsApp OTP aktif (env Meta), port AI
generator berlisensi/BYOK + biaya, kasir/POS penuh, undangan penuh
(RSVP/tautan tamu/amplop), hapus backup sensitif ter-track + XSS statis lama
(situs lama tidak terlayani di domain utama), rate-limit store bersama
berbayar, migrasi kolom `reason` feedback, verifikasi env Vercel production
(termasuk `DATABASE_URL`).

## Revisi mobile 19 Des 2026
PASS: typecheck, lint 0 error (7 warning lama), build hijau shared JS 103 kB; viewport 360/375/390/414/430 overflow 0, konten terbawah bebas bottom nav (clearance 95px), menu terakhir navigasi horizontal terakses, indikator chevron tampil, target sentuh ≥51px.
NOT TESTED: Android asli, gesture bar nyata, safe-area perangkat fisik (headless env()=0).
