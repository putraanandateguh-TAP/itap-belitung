// S05 Detail artikel — galeri, isi berformat, lokasi, sumber, rekomendasi
// terkait/lintas kanal, komentar (F10). SEO: canonical + metadata per artikel.
import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-url";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReadMarker from "./read-marker";
import { MapPin } from "lucide-react";
import { getArticleCached, getRelatedCached, listCommentsCached } from "@/lib/data";
import { categoryNameCached } from "@/lib/data";
import { channelLabel } from "@/lib/labels";
import { ArticleCard, ArticleGallery } from "@/components/article-card";
import { formatDateWIB, formatViews } from "@/lib/format";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { CommentSection } from "./comments";
import { ArticleContent } from "./article-content";
import { JsonLd } from "@/components/json-ld";
import { OfficialIcon, OfficialLinks } from "@/components/official-links";
import { CHANNEL_GUIDES } from "@/lib/channel-guides";
import { BookmarkButton } from "@/components/bookmark-button";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleCached(slug);
  if (!article || article.status !== "published") return { title: "Artikel tidak ditemukan" };
  const ogImage = article.gallery.find((g) => g.url && !g.remote)?.url ?? "/og.png";
  return {
    title: article.title_id,
    description: article.body_id[0]?.slice(0, 160) ?? article.title_id,
    alternates: { canonical: `${siteUrl()}/artikel/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title_id,
      description: article.body_id[0]?.slice(0, 160) ?? article.title_id,
      publishedTime: article.published_at,
      images: [{ url: ogImage }],
    },
    twitter: { card: "summary_large_image", title: article.title_id, images: [ogImage] },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Hitung view sekali per sesi: cookie itap_read_<slug> dipasang middleware
  // saat artikel pertama kali dibuka (cookie sesi). Tanpa ini, satu kali buka
  // halaman menaikkan 3x (generateMetadata + halaman + getRelated memanggil
  // getArticle) — mis. 906 -> 909 dari satu kunjungan (bug 19 Nov 2026).
  // Ronde 2: bacaan artikel di-cache 5 menit (getArticleCached); increment
  // view jalan terpisah paralel — angka view di DB tetap naik 1x/sesi,
  // cuma angka yang tampil bisa basi ≤5 menit (bukan masalah: angka view
  // memang aproksimasi, bukan hitungan real-time).
  // Ronde 3: increment pindah ke after() — respons tidak menunggu RPC view
  // (hemat 1 round trip di jalur kritis); dan prefetch tidak menghitung
  // view (prefetch BUKAN kunjungan — halaman tidak dirender saat prefetch).
  // DIBATALKAN 6 Des 17:52: after() terverifikasi TIDAK jalan di server
  // ini (callback terdaftar tapi tidak pernah dieksekusi, tanpa error) —
  // view berhenti naik. Kembali ke pola ronde 2 (await di Promise.all),
  // sama seperti kode produksi semula yang await di dalam getArticle.
  // Hemat 20–50 mdtk tidak sebanding dengan hilangnya hitungan view
  // ("Banyak dicari" bergantung pada angka ini).
  // Hitung view sekali per sesi: cookie itap_read_<slug> dipasang
  // ReadMarker (client, saat halaman tampil) — halaman menghitung view
  // hanya bila cookie belum ada (tanpa ini satu kali buka menaikkan 3x:
  // generateMetadata + halaman + getRelated memanggil getArticle —
  // bug 19 Nov 2026). Cookie TIDAK dipasang middleware: cookie respons
  // middleware ikut terlihat oleh cookies() di render yang sama, jadi
  // kunjungan pertama selalu terbaca "sudah dibaca" dan view TIDAK PERNAH
  // naik (ditemukan 6 Des 17:55 — angka "Banyak dicari" beku sejak 19 Nov;
  // diperbaiki ronde 3 dengan ReadMarker). Prefetch tidak me-mount
  // ReadMarker, jadi prefetch tidak memasang cookie dan kunjungan asli
  // sesudahnya tetap terhitung.
  // View TIDAK dihitung di server saat render: RPC increment lambat
  // (~0,6–2 dtk) dan menahan total halaman artikel (TTFB cepat karena
  // skeleton, total 0,6–2 dtk). Yang menghitung adalah beacon POST
  // /api/articles/:slug/view dari ReadMarker — latensinya tidak terasa.
  const article = await getArticleCached(slug);
  if (!article || article.status !== "published") notFound();
  const lang = await getServerLang();
  const [related, comments, categoryNameValue] = await Promise.all([
    getRelatedCached(slug, 4),
    listCommentsCached(slug),
    categoryNameCached(article.category_id, lang),
  ]);

  const base = siteUrl();
  const heroRaw = article.gallery.find((g) => g.url && !g.remote)?.url;
  const heroUrl = heroRaw ? (heroRaw.startsWith("/") ? `${base}${heroRaw}` : heroRaw) : undefined;
  return (
    <article className="mx-auto max-w-3xl py-8">
      <ReadMarker slug={slug} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": article.external ? "NewsArticle" : "Article",
          headline: article.title_id.slice(0, 110),
          description: article.body_id[0]?.slice(0, 160) ?? article.title_id,
          datePublished: article.published_at,
          inLanguage: "id-ID",
          mainEntityOfPage: `${base}/artikel/${article.slug}`,
          ...(heroUrl ? { image: [heroUrl] } : {}),
          publisher: { "@type": "Organization", name: "iTAP Belitung", logo: { "@type": "ImageObject", url: `${base}/icon.png` } },
          ...(article.external && article.source_url ? { isBasedOn: article.source_url } : {}),
        }}
      />
      <nav aria-label={t(lang, "article.breadcrumb")} className="text-sm text-muted">
        <Link href="/" className="hover:underline focus-visible:outline-2 focus-visible:outline-accent">{t(lang, "nav.home")}</Link>
        {" / "}
        <Link href={`/kanal/${article.channel}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-accent">
          {channelLabel(article.channel, lang)}
        </Link>
        {" / "}
        <span aria-current="page">{categoryNameValue}</span>
      </nav>

      <div className="mt-4">
        <BookmarkButton slug={article.slug} title={article.title_id} channel={article.channel} />
      </div>

      <ArticleContent
        article={article}
        categoryName={categoryNameValue}
        metaLine={`${formatDateWIB(article.published_at, lang)} · ${article.location_name} · ${formatViews(article.views, lang)}`}
        gallery={<ArticleGallery article={article} />}
      />

      <footer className="mt-8 flex flex-col gap-4 rounded-lg border border-line bg-surface p-4">
        <p className="flex items-start gap-2 text-sm text-muted">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {t(lang, "article.location")}: {article.location_name}.
            {article.location_lat && article.location_lng ? (
              <>{" "}
                <a
                  href={`https://maps.google.com/?q=${article.location_lat},${article.location_lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 align-middle font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <OfficialIcon href="https://maps.google.com" label="Google Maps" size={22} /> {t(lang, "article.openInMaps")}
                </a>
              </>
            ) : (
              ` ${t(lang, "article.coordsUnavailable")}`
            )}
          </span>
        </p>
        <p className="text-sm text-muted">
          {t(lang, "article.source")}: {article.source}
          {article.source_url && (
            <> · <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">{t(lang, "article.sourceLink")}</a></>
          )}
        </p>
      </footer>

      {CHANNEL_GUIDES[article.channel] && (
        <div className="mt-6">
          <OfficialLinks
            links={CHANNEL_GUIDES[article.channel]!.dinas}
            note={`Dinas dan instansi resmi terkait ${channelLabel(article.channel, lang)} — untuk info dan konfirmasi terbaru. Panduan lengkapnya ada di kanal ${channelLabel(article.channel, lang)} iTAP.`}
          />
        </div>
      )}

      <CommentSection slug={article.slug} initialComments={comments} />

      {related.length > 0 && (
        <section aria-labelledby="terkait-title" className="mt-12">
          <h2 id="terkait-title" className="text-xl font-bold text-ink">{t(lang, "article.related")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((a) => <ArticleCard key={a.id} article={a} variant="compact" />)}
          </div>
        </section>
      )}
    </article>
  );
}
