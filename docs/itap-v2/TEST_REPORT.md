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
