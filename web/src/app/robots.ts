import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Internal & login-gated: tidak untuk diindeks/dirayapi. Halaman
        // yang sama juga membawa metadata noindex (layout segmennya).
        disallow: [
          "/api/",
          "/redaksi",
          "/kontributor",
          "/pengaturan",
          "/akun/",
          "/chat",
          "/hapus-akun",
          "/verifikasi",
          "/jual-beli/pasang",
          "/jual-beli/aturan",
          "/info-harian/kirim",
          "/ai/rencana/",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
