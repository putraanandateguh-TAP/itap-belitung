import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { siteUrl } from "@/lib/site-url";
import { BottomNav, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { RelatedLinks } from "@/components/related-links";
import { PwaRegister } from "@/components/pwa-register";
import { LanguageProvider } from "@/components/language-provider";
import { getServerLang } from "@/lib/i18n-server";
import { isDbConfigured } from "@/lib/db";
import { t } from "@/lib/i18n";
import "./globals.css";

// Fase 2: Plus Jakarta Sans via next/font — di-self-host otomatis oleh
// Next.js saat build (tanpa request ke Google Fonts dari browser
// pengunjung), subset latin, display swap. Variabel dipakai token
// --font-sans di globals.css.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});


export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // PWA installable: manifest + ikon di web/public (192/512/maskable dari
  // ikon existing). Service worker didaftarkan PwaRegister (production saja).
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "iTAP", statusBarStyle: "default" },
  title: { default: "iTAP Belitung — Kabar, Kuliner, Wisata, Sejarah & Budaya", template: "%s · iTAP Belitung" },
  description:
    "Portal Belitung milik iTAP: berita, kuliner, wisata, sejarah, budaya, dan legenda Belitung — ditulis warga, ditinjau redaksi. Plus harga pangan, kurs, lowongan, dan jasa iTAP.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "iTAP Belitung",
    title: "iTAP Belitung — Kabar, Kuliner, Wisata, Sejarah & Budaya",
    description: "Portal Belitung: kabar, kuliner, wisata, sejarah, budaya, dan legenda — ditulis warga, ditinjau redaksi.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "iTAP Belitung" }],
  },
  // P1 (M8): kartu Twitter/X — gambar yang sama (web/public/og.png 1200×630).
  // Ikon tidak ditulis di sini: Next.js otomatis memakai src/app/icon.png
  // (512×512) + src/app/apple-icon.png (180×180) untuk /icon.png dan
  // /apple-icon.png.
  twitter: {
    card: "summary_large_image",
    title: "iTAP Belitung — Kabar, Kuliner, Wisata, Sejarah & Budaya",
    description: "Portal Belitung: kabar, kuliner, wisata, sejarah, budaya, dan legenda — ditulis warga, ditinjau redaksi.",
    images: ["/og.png"],
  },
};

// viewport-fit=cover supaya env(safe-area-inset-bottom) bernilai nyata di
// HP ber-notch; dipakai bottom nav + padding bawah footer.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#082c50" };

// Fase 2.1: banner "Versi demo" mengikuti KEADAAN NYATA, bukan saklar
// manual semata (logika lama: tampil kecuali NEXT_PUBLIC_DEMO_BANNER=false,
// sehingga production ber-DB bisa tetap berlabel demo dan seed bisa
// disembunyikan labelnya). Sekarang banner tampil bila salah satu benar:
// (a) mode seed aktif (tanpa DATABASE_URL dan fallback seed tidak
//     dimatikan — sama persis dengan isSeedMode() di lib/data.ts), atau
// (b) deployment preview/development Vercel, atau
// (c) dipaksa NEXT_PUBLIC_DEMO_BANNER=true.
// Production dengan DB tersambung = tanpa banner walau env belum diset;
// seed tidak bisa tampil seolah production walau env diset "false".
const seedMode = !isDbConfigured() && process.env.ITAP_ALLOW_SEED_FALLBACK !== "false";
const previewEnv = process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";
const showDemoBanner =
  process.env.NEXT_PUBLIC_DEMO_BANNER === "true" || seedMode || previewEnv;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getServerLang();
  return (
    <html lang={lang} className={jakarta.variable}>
      <body>
        <LanguageProvider initialLang={lang}>
          {showDemoBanner && (
            <div role="region" aria-label={t(lang, "layout.demoBannerAria")}>
              <p className="bg-surface-dark-deep px-4 py-1 text-center text-xs text-muted-on-dark">
                {t(lang, "layout.demoBanner")}
              </p>
            </div>
          )}
          <SiteHeader />
          <main id="konten" className="mx-auto min-h-[60vh] w-full max-w-[1200px] px-4">
            {children}
          </main>
          <RelatedLinks />
          <SiteFooter showDemo={showDemoBanner} />
          <BottomNav />
        </LanguageProvider>
        <PwaRegister />
        <Analytics />
      </body>
    </html>
  );
}
