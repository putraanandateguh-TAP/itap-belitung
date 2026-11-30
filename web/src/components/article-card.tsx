// #12 Kartu Konten + #14 Galeri Foto — menampilkan foto bila gallery[0]
// membawa url (Storage article-images, diisi batch foto AI 19 Nov 2026);
// bila belum ada foto, tetap placeholder jujur (TIDAK memakai gambar
// Satam dan TIDAK menebak foto).
"use client";

import Link from "next/link";
import Image from "next/image";
import { ArticlePhoto, isAiImage, photoCreditText, primaryPhoto } from "./article-photo";
import { MapPin } from "lucide-react";
import type { Article } from "@/lib/types";
import { formatDateWIB, formatViews } from "@/lib/format";
import { channelLabel } from "@/lib/labels";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "./ui";
import { articleIllustration } from "@/lib/illustrations";

export function ArticleCard({ article, variant = "standard" }: { article: Article; variant?: "headline" | "standard" | "compact" }) {
  const { lang, t } = useLanguage();
  const excerpt = article.body_id[0] ?? "";
  if (variant === "compact") {
    return (
      <article className="rounded-lg border border-line bg-canvas p-4">
        <Link href={`/artikel/${article.slug}`} className="group focus-visible:outline-2 focus-visible:outline-accent">
          <h2 className="text-sm font-semibold text-ink group-hover:text-accent group-hover:underline">{article.title_id}</h2>
        </Link>
        <p className="mt-1 text-xs text-muted">{formatDateWIB(article.published_at, lang)} · {article.location_name}</p>
      </article>
    );
  }
  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-canvas shadow-card">
      <Link href={`/artikel/${article.slug}`} className="group block focus-visible:outline-2 focus-visible:outline-accent">
        <div className="relative aspect-video overflow-hidden bg-surface-alt">
          <ArticlePhoto article={article} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
        </div>
      </Link>
      <div className="p-4">
        <div className="flex items-center gap-2">
          <Badge tone="info">{channelLabel(article.channel, lang)}</Badge>
          {article.external && <Badge tone="draft">{t("article.aggregatedMedia")}</Badge>}
        </div>
        <Link href={`/artikel/${article.slug}`} className="group focus-visible:outline-2 focus-visible:outline-accent">
          <h2 className={`mt-2 font-semibold text-ink group-hover:text-accent group-hover:underline ${variant === "headline" ? "text-lg" : "text-base"}`}>
            {article.title_id}
          </h2>
        </Link>
        {excerpt && <p className="mt-1 line-clamp-3 text-sm text-muted">{excerpt}</p>}
        {article.source && (
          <p className="mt-2 line-clamp-1 text-[11px] text-muted">
            <span className="font-semibold">{t("article.source")}:</span> {article.source}
          </p>
        )}
        <p className="mt-2 flex items-center gap-1 text-xs text-muted">
          <MapPin className="size-3" aria-hidden="true" />
          {formatDateWIB(article.published_at, lang)} · {article.location_name} · {formatViews(article.views, lang)}
        </p>
      </div>
    </article>
  );
}

export function ArticleGallery({ article }: { article: Article }) {
  const { t } = useLanguage();
  const first = primaryPhoto(article);
  if (!first?.url) {
    // Belum ada foto asli -> ilustrasi kanal + keterangan jujur.
    const ill = articleIllustration(article);
    return (
      <figure className="overflow-hidden rounded-lg border border-line bg-surface">
        <Image src={ill.src} alt={ill.alt} width={1200} height={675} className="aspect-video w-full object-cover" data-illustration="true" priority />
        <figcaption className="px-4 py-2 text-xs text-muted">{t("article.illustrationCaption")}</figcaption>
      </figure>
    );
  }
  const caption = photoCreditText(first);
  return (
    <figure className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="relative aspect-video w-full bg-surface-alt">
        <ArticlePhoto article={article} sizes="(max-width: 768px) 100vw, 768px" priority className="object-cover" />
      </div>
      <figcaption className="px-4 py-2 text-xs text-muted">
        {isAiImage(first) && <span className="mr-1 rounded bg-surface-alt px-1.5 py-0.5 font-semibold text-ink">Ilustrasi AI</span>}
        {caption}
        {first.credit_url && (
          <>
            {" "}
            <a href={first.credit_url} target="_blank" rel="noopener noreferrer nofollow" className="underline hover:text-accent">
              {first.remote ? "Lihat sumber" : "Lisensi & sumber foto"}
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
