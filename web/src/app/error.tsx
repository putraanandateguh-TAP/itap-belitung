"use client";

// Error boundary global — sebelumnya tidak ada, jadi kegagalan muat data
// (mis. DB/sumber eksternal tidak terjangkau di preview) tampil sebagai
// halaman eror bawaan Next yang kosong. Sekarang pesan jujur + tombol coba
// lagi, gaya brand iTAP.
import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4 py-10">
      <h1 className="text-xl font-bold text-ink">Halaman gagal dimuat</h1>
      <p className="max-w-prose text-sm text-muted">
        Ada gangguan saat mengambil data halaman ini. Ini bukan salah kamu —
        coba muat ulang sebentar lagi. Kalau terus gagal, kabari redaksi iTAP
        Belitung lewat halaman Kirim Info Warga.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-accent"
        >
          Coba lagi
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-canvas px-4 text-sm font-semibold text-ink hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-accent"
        >
          Ke beranda
        </Link>
        <Link
          href="/info-harian"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-canvas px-4 text-sm font-semibold text-ink hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-accent"
        >
          Info Harian
        </Link>
      </div>
    </div>
  );
}
