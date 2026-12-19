// S02/S03/S04 + kanal iTAP (sejarah/budaya/legenda): daftar kanal + filter +
// pagination. Satu route dinamis [channel] — layout sama untuk semua kanal.
import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-url";
import { notFound } from "next/navigation";
import Link from "next/link";
import { listArticlesCached, listCategoriesCached } from "@/lib/data";
import { CHANNELS } from "@/lib/seed-data";
import type { Channel } from "@/lib/types";
import { ArticleCard } from "@/components/article-card";
import { EmptyState, Pagination } from "@/components/ui";
import { ChannelFilterForm } from "./filter-form";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { channelLabel } from "@/lib/labels";
import { JsonLd } from "@/components/json-ld";
import { CHANNEL_GUIDES } from "@/lib/channel-guides";
import { OfficialLinks } from "@/components/official-links";

const CHANNEL_DESCRIPTIONS: Record<Channel, string> = {
  berita: "Kabar terbaru Belitung dan Bangka Belitung dari media lokal — dengan sumber asli yang tercantum.",
  kuliner: "Mie Belitung, gangan, kopi Manggar, dan oleh-oleh khas — rasa pulau dari dapur warga.",
  wisata: "Pantai granit, pulau, danau kaolin, dan situs geopark — tempat yang layak dikunjungi di Belitung.",
  sejarah: "Jejak timah, kerajaan, museum, dan rumah adat — masa lalu Belitung yang membentuk hari ini.",
  budaya: "Upacara, tari, musik, bahasa, dan tradisi — budaya Belitung yang masih hidup.",
  legenda: "Cerita rakyat Belitung — dari Batu Baginda sampai Laskar Pelangi.",
};

const CHANNEL_DESCRIPTIONS_EN: Record<Channel, string> = {
  berita: "The latest Belitung and Bangka Belitung news from local media — with the original sources cited.",
  kuliner: "Mie Belitung, gangan, Manggar coffee, and signature souvenirs — the island's flavours from local kitchens.",
  wisata: "Granite beaches, islands, kaolin lakes, and geopark sites — places worth visiting in Belitung.",
  sejarah: "Traces of tin, kingdoms, museums, and traditional houses — Belitung's past that shapes today.",
  budaya: "Ceremonies, dance, music, language, and traditions — Belitung's living culture.",
  legenda: "Belitung folktales — from Batu Baginda to Laskar Pelangi.",
};

export async function generateStaticParams() {
  return (Object.keys(CHANNELS) as Channel[]).map((channel) => ({ channel }));
}

export async function generateMetadata({ params }: { params: Promise<{ channel: string }> }): Promise<Metadata> {
  const { channel } = await params;
  const lang = await getServerLang();
  const label = channelLabel(channel as Channel, lang);
  if (!CHANNELS[channel as Channel]) return { title: t(lang, "kanal.noNews") };
  const description = lang === "en" ? CHANNEL_DESCRIPTIONS_EN[channel as Channel] : CHANNEL_DESCRIPTIONS[channel as Channel];
  return {
    title: `${label} Belitung`,
    description,
    alternates: { canonical: `${siteUrl()}/kanal/${channel}` },
    openGraph: { title: `${label} Belitung · iTAP Belitung`, description, url: `/kanal/${channel}` },
  };
}

export default async function ChannelPage({
  params,
  searchParams,
}: {
  params: Promise<{ channel: string }>;
  searchParams: Promise<{ category?: string; sort?: string; page?: string }>;
}) {
  const { channel } = await params;
  const sp = await searchParams;
  const lang = await getServerLang();
  if (!(channel in CHANNELS)) notFound();
  const ch = channel as Channel;
  const page = Number(sp.page ?? "1") || 1;
  const sort = sp.sort === "terpopuler" ? "terpopuler" : "terbaru";
  const [result, categories] = await Promise.all([
    listArticlesCached({ channel: ch, category: sp.category, page }),
    listCategoriesCached(ch),
  ]);
  // Urutan: kanal memakai sort yang sama dengan pencarian (terbaru/terpopuler).
  const items = sort === "terpopuler" ? [...result.items].sort((a, b) => b.views - a.views) : result.items;

  return (
    <div className="flex flex-col gap-6 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "iTAP Belitung", item: siteUrl() },
            { "@type": "ListItem", position: 2, name: `${channelLabel(ch, lang)} Belitung`, item: `${siteUrl()}/kanal/${ch}` },
          ],
        }}
      />
      <section aria-labelledby="kanal-title" className="rounded-xl bg-surface-dark px-6 py-10 text-ink-on-dark">
        <p className="text-xs font-medium uppercase tracking-widest text-accent-light">{t(lang, "kanal.kicker")}</p>
        <h1 id="kanal-title" className="mt-2 text-xl font-bold md:text-display">{channelLabel(ch, lang)}</h1>
        <p className="mt-2 max-w-xl text-base text-muted-on-dark">{lang === "en" ? CHANNEL_DESCRIPTIONS_EN[ch] : CHANNEL_DESCRIPTIONS[ch]}</p>
      </section>

      {ch === "berita" && (
        <p className="rounded-lg border border-line bg-surface p-4 text-sm text-muted">
          Seluruh berita dalam satu laman lengkap dengan kredit sumbernya ada di{" "}
          <Link href="/berita" className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">laman Berita iTAP</Link>
          {" "}— bisa dijelajahi per sumber dan kategori.
        </p>
      )}

      {CHANNEL_GUIDES[ch] && (
        <section aria-labelledby="panduan-kanal" className="flex flex-col gap-5 rounded-xl border border-line bg-canvas p-6 shadow-card">
          <h2 id="panduan-kanal" className="text-lg font-bold text-ink">
            Panduan {channelLabel(ch, lang)} Belitung &amp; Belitung Timur
          </h2>
          {CHANNEL_GUIDES[ch]!.intro.map((para, i) => (
            <p key={i} className="text-sm leading-relaxed text-ink">{para}</p>
          ))}
          {CHANNEL_GUIDES[ch]!.sections.map((sec) => (
            <div key={sec.title}>
              <h3 className="text-base font-bold text-ink">{sec.title}</h3>
              {sec.body.map((para, i) => (
                <p key={i} className="mt-2 text-sm leading-relaxed text-muted">{para}</p>
              ))}
            </div>
          ))}
          <div>
            <h3 className="text-base font-bold text-ink">Tips dari iTAP</h3>
            <ul className="mt-2 list-disc flex-col gap-1 pl-5 text-sm leading-relaxed text-muted">
              {CHANNEL_GUIDES[ch]!.tips.map((tip) => (
                <li key={tip} className="mt-1">{tip}</li>
              ))}
            </ul>
          </div>
          <OfficialLinks
            links={CHANNEL_GUIDES[ch]!.dinas}
            note="Dinas dan instansi resmi terkait kanal ini — untuk info, layanan, dan konfirmasi terbaru. Link diverifikasi hidup 19 Desember 2026."
          />
          <p className="text-xs text-muted">
            Kredit sumber panduan: ditulis iTAP dari{" "}
            {CHANNEL_GUIDES[ch]!.sources.map((src, i) => (
              <span key={src.href + src.label}>
                {i > 0 ? ", " : ""}
                <a href={src.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">{src.label}</a>
              </span>
            ))}
            . Harga/jadwal yang tidak ada di sumber resmi tidak dicantumkan agar tidak menyesatkan.
          </p>
        </section>
      )}

      <ChannelFilterForm categories={categories} current={{ category: sp.category ?? "", sort }} total={result.total} />

      {items.length === 0 ? (
        <EmptyState
          title={t(lang, "kanal.noNews")}
          desc={t(lang, "kanal.noNewsDesc", { channel: channelLabel(ch, lang).toLowerCase(), category: sp.category ? t(lang, "kanal.noNewsDescCat") : t(lang, "kanal.noNewsDescAll") })}
          action={<Link href="/kontributor/tulis" className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-dark">{t(lang, "kanal.writeArticle")}</Link>}
        />
      ) : (
        <>
          <p aria-live="polite" className="text-sm text-muted">
            {t(lang, "kanal.showing", { shown: items.length, total: result.total, page: result.page, totalPages: result.total_pages })}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => <ArticleCard key={a.id} article={a} />)}
          </div>
          <Pagination page={result.page} totalPages={result.total_pages} baseHref={`/kanal/${ch}${sp.category || sp.sort ? `?${new URLSearchParams({ ...(sp.category ? { category: sp.category } : {}), ...(sp.sort ? { sort: sp.sort } : {}) }).toString()}` : ""}`} />
        </>
      )}
    </div>
  );
}
