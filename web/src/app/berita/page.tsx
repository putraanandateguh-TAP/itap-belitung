// Laman Berita lengkap (permintaan Teguh 19 Des 2026): seluruh berita
// yang dimuat situs dalam satu laman, tiap berita mencantumkan kredit
// sumbernya + link sumber asli. Berita agregasi berlabel sumbernya,
// tidak tampil seolah tulisan iTAP.
import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Newspaper } from "lucide-react";
import { listArticlesCached, listCategoriesCached } from "@/lib/data";
import { ArticleCard } from "@/components/article-card";
import { EmptyState, Pagination } from "@/components/ui";
import { formatDateWIB } from "@/lib/format";
import { OfficialIcon } from "@/components/official-links";

export const metadata: Metadata = {
  alternates: { canonical: "/berita" },
  title: "Berita Belitung & Bangka Belitung",
  description: "Seluruh berita Belitung dan Bangka Belitung yang dimuat iTAP dalam satu laman — tiap berita mencantumkan kredit sumber dan link sumber aslinya.",
  openGraph: { title: "Berita Belitung · iTAP Belitung", description: "Semua berita dalam satu laman, dengan kredit sumber yang jelas.", url: "/berita" },
};

const PER_PAGE = 24;

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ sumber?: string; kategori?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const [all, categories] = await Promise.all([
    listArticlesCached({ channel: "berita", perPage: 5000 }),
    listCategoriesCached("berita"),
  ]);
  const sources = [...new Set(all.items.map((a) => a.source).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const filtered = all.items.filter(
    (a) => (!sp.sumber || a.source === sp.sumber) && (!sp.kategori || a.category_id === sp.kategori),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { sumber: sp.sumber, kategori: sp.kategori, ...patch };
    if (merged.sumber) p.set("sumber", merged.sumber);
    if (merged.kategori) p.set("kategori", merged.kategori);
    const s = p.toString();
    return s ? `/berita?${s}` : "/berita";
  };

  return (
    <div className="flex flex-col gap-6 py-8">
      <header>
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Kanal Berita</p>
        <h1 className="mt-2 flex items-center gap-2.5 text-xl font-bold text-ink md:text-display">
          <Newspaper className="size-7 text-accent" aria-hidden="true" /> Berita Belitung
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Seluruh berita yang dimuat iTAP dalam satu laman ({all.total} berita). Berita dari media lain adalah
          agregasi berlabel <strong className="text-ink">“Agregasi media”</strong> dengan kredit sumber dan link ke
          sumber aslinya — bukan tulisan iTAP. Jelajahi berdasarkan sumber atau kategori di bawah.
        </p>
      </header>

      <nav aria-label="Filter sumber berita" className="flex flex-wrap gap-2">
        <Link href={qs({ sumber: undefined })} aria-current={!sp.sumber ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm font-semibold transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent ${!sp.sumber ? "border-accent bg-accent text-on-accent" : "border-line bg-canvas text-ink hover:border-accent"}`}>
          Semua sumber
        </Link>
        {sources.map((s) => (
          <Link key={s} href={qs({ sumber: s })} aria-current={sp.sumber === s ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm font-semibold transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent ${sp.sumber === s ? "border-accent bg-accent text-on-accent" : "border-line bg-canvas text-ink hover:border-accent"}`}>
            {s}
          </Link>
        ))}
      </nav>

      {categories.length > 0 && (
        <nav aria-label="Filter kategori berita" className="flex flex-wrap gap-2">
          <Link href={qs({ kategori: undefined })} aria-current={!sp.kategori ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent ${!sp.kategori ? "border-ink bg-surface-dark text-ink-on-dark" : "border-line bg-canvas text-muted hover:border-accent hover:text-ink"}`}>
            Semua kategori
          </Link>
          {categories.map((c) => (
            <Link key={c.id} href={qs({ kategori: c.id })} aria-current={sp.kategori === c.id ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent ${sp.kategori === c.id ? "border-ink bg-surface-dark text-ink-on-dark" : "border-line bg-canvas text-muted hover:border-accent hover:text-ink"}`}>
              {c.name_id}
            </Link>
          ))}
        </nav>
      )}

      {items.length === 0 ? (
        <EmptyState
          title="Belum ada berita pada filter ini"
          desc="Coba sumber atau kategori lain — seluruh berita tetap tersedia pada pilihan Semua sumber."
          action={<Link href="/berita" className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-dark">Lihat semua berita</Link>}
        />
      ) : (
        <>
          <p aria-live="polite" className="text-sm text-muted">
            Menampilkan {items.length} dari {filtered.length} berita
            {sp.sumber ? <> dari sumber <strong className="text-ink">{sp.sumber}</strong></> : null}
            {" "}(halaman {page} dari {totalPages}).
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <div key={a.id} className="flex flex-col gap-2">
                <ArticleCard article={a} />
                <p className="flex flex-wrap items-center gap-1.5 px-1 text-xs text-muted">
                  {a.source_url && <OfficialIcon href={a.source_url} label={a.source || "Sumber berita"} size={22} />}
                  <span>Kredit sumber: <strong className="text-ink">{a.source || "iTAP Belitung"}</strong></span>
                  {a.external ? " (agregasi media)" : " (redaksi iTAP)"} · {formatDateWIB(a.published_at, "id")}
                  {a.source_url && (
                    <>
                      {" · "}
                      <a href={a.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                        Baca di sumber asli <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} baseHref={qs({})} />
        </>
      )}
    </div>
  );
}
