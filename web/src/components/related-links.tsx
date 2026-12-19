// Jaringan tautan internal (perintah Teguh 19 Des 2026): "semua informasi
// di web nge-link bersambung tidak putus". Setiap halaman punya jalan
// lanjut: naik ke hub kelompoknya, menyamping ke halaman terkait dalam
// kelompok yang sama, dan menyeberang ke kelompok lain. Dipasang global
// di layout; homepage & halaman hub dikecualikan (sudah punya sendiri).
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Compass } from "lucide-react";
import { HUBS, hubForPath } from "@/lib/hubs";
import { HUB_ICONS } from "@/components/hub-ui";
import { useLanguage } from "@/components/language-provider";

export function RelatedLinks() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  if (pathname === "/" || pathname.startsWith("/jelajah")) return null;
  const hub = hubForPath(pathname);
  const related = hub
    ? hub.items.filter((i) => i.href.startsWith("/") && i.href.split("?")[0] !== pathname).slice(0, 6)
    : [];
  const others = HUBS.filter((h) => h.slug !== hub?.slug);

  return (
    <section aria-labelledby="terkait-title" className="mx-auto max-w-[1200px] px-4 pb-4 pt-12">
      <div className="rounded-card border border-line bg-canvas p-5 shadow-card">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link href="/" className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline md:min-h-0">{lang === "en" ? "Home" : "Beranda"}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/jelajah" className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline md:min-h-0">{lang === "en" ? "Explore iTAP" : "Jelajahi iTAP"}</Link></li>
            {hub && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`/jelajah/${hub.slug}`} className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline md:min-h-0">
                    {lang === "en" ? hub.labelEn : hub.label}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        <h2 id="terkait-title" className="mt-2 flex items-center gap-3 text-xl font-extrabold text-surface-dark">
          {hub
            ? lang === "en" ? `More in ${hub.labelEn}` : `Lainnya di ${hub.label}`
            : lang === "en" ? "Explore iTAP" : "Jelajahi iTAP"}
          <span aria-hidden="true" className="h-0.5 w-10 rounded bg-turquoise" />
        </h2>

        {related.length > 0 && (
          <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((i) => {
              const Icon = HUB_ICONS[i.icon] ?? Compass;
              return (
                <li key={i.href + i.label} className="min-w-0">
                  <Link href={i.href} className="flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-page px-3.5 py-2.5 text-sm font-semibold text-surface-dark transition hover:border-accent hover:bg-navy-soft focus-visible:outline-2 focus-visible:outline-accent">
                    <Icon className="size-4 shrink-0 text-turquoise-ink" aria-hidden="true" />
                    <span className="min-w-0 flex-1 leading-snug">{lang === "en" ? i.labelEn : i.label}</span>
                    <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-muted">
          {lang === "en" ? "Other groups" : "Kelompok lain"}
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {others.map((h) => {
            const Icon = HUB_ICONS[h.icon] ?? Compass;
            return (
              <li key={h.slug}>
                <Link href={`/jelajah/${h.slug}`} className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 text-sm font-semibold text-surface-dark shadow-sm transition hover:bg-navy-soft focus-visible:outline-2 focus-visible:outline-accent">
                  <Icon className="size-4 shrink-0 text-turquoise-ink" aria-hidden="true" />
                  {lang === "en" ? h.labelEn : h.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
