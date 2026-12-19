// Jelajahi iTAP — indeks 6 kelompok terpadu (19 Des 2026).
// Semua hal berkaitan dikelompokkan: klik satu kelompok, semua yang
// nyambung ada di tab hub-nya. Peta dari lib/hubs.ts (satu sumber).
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HUBS } from "@/lib/hubs";
import { HUB_ICONS, HubBreadcrumb } from "@/components/hub-ui";
import { getServerLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  alternates: { canonical: "/jelajah" },
  title: "Jelajahi iTAP Belitung",
  description: "Enam kelompok terpadu iTAP Belitung: Cuaca & Info Harian, Wisata & Geopark, Kuliner & UMKM, Cerita Belitong, Layanan Publik, Data Belitung.",
};

export default async function JelajahPage() {
  const lang = await getServerLang();
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6">
      <HubBreadcrumb lang={lang} />
      <h1 className="mt-2 flex items-center gap-3 text-3xl font-extrabold text-surface-dark">
        {lang === "en" ? "Explore iTAP" : "Jelajahi iTAP"}
        <span aria-hidden="true" className="h-0.5 w-10 rounded bg-turquoise" />
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        {lang === "en"
          ? "Everything related is grouped into six tabs. Tap one group and everything connected is there."
          : "Semua hal yang berkaitan dikelompokkan jadi enam tab terpadu. Klik satu kelompok, semua yang nyambung ada di situ."}
      </p>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HUBS.map((h) => {
          const Icon = HUB_ICONS[h.icon];
          return (
            <li key={h.slug} className="min-w-0">
              <Link href={`/jelajah/${h.slug}`} className="group block overflow-hidden rounded-card border border-line bg-canvas shadow-card transition hover:shadow-pop focus-visible:outline-2 focus-visible:outline-accent">
                <span className="relative block">
                  <Image src={h.img} alt="" width={640} height={360} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-105" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-surface-dark/70 via-transparent to-transparent" />
                  <span className={`absolute left-3 top-3 flex size-10 items-center justify-center rounded-full ${h.tone}`}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4">
                    <span className="min-w-0 text-lg font-extrabold leading-tight text-ink-on-dark [text-shadow:0_1px_8px_rgba(8,44,80,0.8)]">
                      {lang === "en" ? h.labelEn : h.label}
                    </span>
                    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-canvas text-surface-dark">
                      <ArrowRight className="size-4" />
                    </span>
                  </span>
                </span>
                <span className="block p-4">
                  <span className="block text-sm leading-relaxed text-muted">{h.desc}</span>
                  <span className="mt-2 block text-xs font-semibold text-accent">
                    {h.items.length} {lang === "en" ? "connected pages" : "halaman terhubung"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
