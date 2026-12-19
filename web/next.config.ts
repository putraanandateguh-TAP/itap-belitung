import type { NextConfig } from "next";

// Security headers (port dari PR #28, 23 Nov 2026).
// CSP baseline: skrip/style inline masih diizinkan karena Next.js
// menyisipkan skrip inline saat hydration (pengetatan ke nonce = tindak
// lanjut). Yang diblokir: framing (clickjacking), object/embed, base-uri
// injection, fetch ke host di luar 'self' + Supabase. Semua fetch ke API
// luar (BMKG, myQuran, Yahoo, RSS) berjalan di server, bukan di browser.
// 'unsafe-eval' hanya di development (webpack HMR).
const isDev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  // Foto media sumber dilayani lewat proxy /api/img (self); https: tetap
  // diizinkan karena proxy mengalihkan (302) ke situs penerbit yang
  // memblokir fetch server.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Hanya production: naikkan subresource http ke https (gambar fallback
  // penerbit http memang sudah di-auto-upgrade browser di halaman https).
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // geolocation=(self): /jual-beli/pasang memakai lokasi untuk titik listing.
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(self), payment=(), usb=()" },
          // HSTS tanpa includeSubDomains/preload (keputusan subdomain =
          // pemilik); hanya dihormati browser lewat HTTPS.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
        ],
      },
    ];
  },
  images: {
    // Foto artikel/produk/budaya AI di Supabase Storage (bucket
    // article-images, publik). next/image butuh pola ini untuk URL jauh.
    remotePatterns: [
      { protocol: "https", hostname: "iwravgwsxmojxtbznori.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  // Situs statis lama tetap hidup di root repo sampai cutover (arsitektur P7).
  // Aplikasi Next.js ini tinggal di web/; deploy Vercel memakai Root Directory = web.
  reactStrictMode: true,
  // Router cache: halaman dinamis yang sudah dikunjungi dipakai ulang
  // 30 detik (tombol kembali / kunjungan ulang terasa instan). Tidak
  // mengubah hitungan view — kunjungan ulang dalam satu sesi memang
  // tidak dihitung ulang (cookie itap_read_). (Ronde 3, 6 Des 2026.)
  experimental: {
    staleTimes: { dynamic: 30 },
  },
  // Alihkan rute lama/pendek ke rute kanal yang benar (bug 19 Nov 2026:
  // /berita, /wisata, /kuliner, /daftar mengembalikan 404). /daftar tidak
  // punya halaman sendiri — pendaftaran ada di /masuk (mode "daftar").
  async redirects() {
    return [
      // /berita kini laman berita lengkap sendiri (19 Des 2026) —
      // redirect lama ke /kanal/berita dihapus.
      { source: "/wisata", destination: "/kanal/wisata", permanent: true },
      { source: "/kuliner", destination: "/kanal/kuliner", permanent: true },
      { source: "/daftar", destination: "/masuk", permanent: true },
      // Rute situs statis lama yang 404 sejak cutover (audit 23 Nov 2026).
      // Sementara (307), bukan permanen: rute ini mungkin dipakai lagi.
      { source: "/akun", destination: "/pengaturan", permanent: false },
      { source: "/kasir", destination: "/kedai", permanent: false },
      { source: "/kasir/:path*", destination: "/kedai", permanent: false },
      { source: "/u", destination: "/undangan", permanent: false },
      { source: "/u/:path*", destination: "/undangan", permanent: false },
      { source: "/undangan/:path+", destination: "/undangan", permanent: false },
      // Halaman jualan situs statis lama (audit URL lama 19 Des 2026):
      // tujuan terbukti ada di katalog seed /produk & /jasa. Sementara
      // (307) — generator/kelas bisa jadi rute sendiri lagi nanti.
      // Bentuk "/generator/" dst. dinormalkan Next (trailing slash)
      // ke source tanpa slash di bawah ini.
      { source: "/generator", destination: "/produk", permanent: false },
      { source: "/paket-kreator", destination: "/produk", permanent: false },
      { source: "/prompt-pack", destination: "/produk", permanent: false },
      { source: "/iklan", destination: "/jasa", permanent: false },
      { source: "/jasa-web", destination: "/jasa", permanent: false },
      { source: "/jasa-chatbot", destination: "/jasa", permanent: false },
      { source: "/kelas-ai", destination: "/jasa", permanent: false },
      // Halaman privasi lama -> padanan web yang terbukti ada (308).
      { source: "/privasi.html", destination: "/privasi", permanent: true },
      // Browser & crawler meminta /favicon.ico; ikon asli ada di /icon.png.
      { source: "/favicon.ico", destination: "/icon.png", permanent: true },
    ];
  },
};

export default nextConfig;
