// Halaman hub terpadu per kelompok (19 Des 2026): satu tab berisi semua
// hal terkait sebagai kartu berikon + tab 6 kelompok + breadcrumb.
// Konten tetap di halaman asalnya; hub mengelompokkan, bukan menduplikasi.
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { HUBS, hubBySlug } from "@/lib/hubs";
import { HUB_ICONS, HubBreadcrumb, HubItems, HubTabs } from "@/components/hub-ui";
import { getServerLang } from "@/lib/i18n-server";

export function generateStaticParams() {
  return HUBS.map((h) => ({ hub: h.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ hub: string }> }): Promise<Metadata> {
  const { hub: slug } = await params;
  const hub = hubBySlug(slug);
  if (!hub) return {};
  return {
    alternates: { canonical: `/jelajah/${hub.slug}` },
    title: `${hub.label} · Jelajahi iTAP Belitung`,
    description: hub.desc,
    openGraph: { title: `${hub.label} · iTAP Belitung`, description: hub.desc, url: `/jelajah/${hub.slug}` },
  };
}

export default async function HubPage({ params }: { params: Promise<{ hub: string }> }) {
  const { hub: slug } = await params;
  const hub = hubBySlug(slug);
  if (!hub) notFound();
  const lang = await getServerLang();
  const Icon = HUB_ICONS[hub.icon];
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6">
      <HubBreadcrumb hub={hub} lang={lang} />
      <div className="mt-3">
        <HubTabs activeSlug={hub.slug} lang={lang} />
      </div>

      <section className="relative mt-5 overflow-hidden rounded-card shadow-pop">
        <Image src={hub.img} alt="" width={1600} height={640} sizes="(max-width: 768px) 100vw, 1200px" priority className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-surface-dark/90 via-surface-dark/55 to-transparent" />
        <div className="relative px-5 py-8 text-ink-on-dark sm:px-8 md:py-12">
          <span className={`flex size-11 items-center justify-center rounded-full ${hub.tone}`}>
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight md:text-4xl">
            {lang === "en" ? hub.labelEn : hub.label}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90">{hub.desc}</p>
        </div>
      </section>

      <HubItems hub={hub} lang={lang} />
    </div>
  );
}
