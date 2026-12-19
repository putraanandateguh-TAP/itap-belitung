// Data Belitung per kecamatan & desa (permintaan Teguh 19 Des 2026):
// 12 kecamatan Kepulauan Belitung, desa/kelurahan, penduduk, wisata,
// komoditi, budaya per desa. Angka/fakta hanya yang terverifikasi sumber
// resmi berlabel; kolom kosong = "data belum terverifikasi".
import type { Metadata } from "next";
import Link from "next/link";
import { Drama, MapPin, Palmtree, Search, Sprout, Users } from "lucide-react";
import { KECAMATAN, KECAMATAN_SOURCES } from "@/lib/kecamatan-data";
import { HubBreadcrumb, HubTabs } from "@/components/hub-ui";
import { OfficialIcon } from "@/components/official-links";
import { getServerLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  alternates: { canonical: "/data-belitung/kecamatan" },
  title: "12 Kecamatan & Desa Kepulauan Belitung",
  description: "Data 12 kecamatan Pulau Belitung per desa/kelurahan: jumlah penduduk, wisata, komoditi, dan budaya — sumber resmi BPS, Dukcapil, dan Satu Data, berlabel per data.",
};

const fmt = (n: number) => n.toLocaleString("id-ID");
const BELUM = "Data belum terverifikasi";

export default async function KecamatanPage({
  searchParams,
}: {
  searchParams: Promise<{ kabupaten?: string; kecamatan?: string; q?: string }>;
}) {
  const lang = await getServerLang();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const shown = KECAMATAN
    .filter((k) => !sp.kabupaten || k.kabupaten === sp.kabupaten)
    .filter((k) => !sp.kecamatan || k.name === sp.kecamatan)
    .map((k) => ({
      ...k,
      desa: q
        ? k.desa.filter((d) => `${d.name} ${k.name} ${d.wisata ?? ""} ${d.komoditi ?? ""} ${d.budaya ?? ""}`.toLowerCase().includes(q))
        : k.desa,
    }))
    .filter((k) => k.desa.length > 0);
  const totalDesa = KECAMATAN.reduce((a, k) => a + k.desa.length, 0);
  const withPop = KECAMATAN.flatMap((k) => k.desa).filter((d) => d.penduduk != null).length;
  const chip = (active: boolean) =>
    `inline-flex h-11 items-center rounded-full px-3.5 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-accent ${active ? "bg-surface-dark text-ink-on-dark" : "border border-line bg-canvas text-surface-dark hover:bg-navy-soft"}`;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6">
      <HubBreadcrumb hub={{ slug: "data-belitung", label: "Data Belitung", labelEn: "Belitung Data" } as never} lang={lang} />
      <div className="mt-3"><HubTabs activeSlug="data-belitung" lang={lang} /></div>
      <h1 className="mt-6 flex items-center gap-3 text-3xl font-extrabold text-surface-dark">
        12 Kecamatan & Desa Kepulauan Belitung
        <span aria-hidden="true" className="hidden h-0.5 w-10 rounded bg-turquoise sm:block" />
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
        {totalDesa} desa/kelurahan di 5 kecamatan Kabupaten Belitung dan 7 kecamatan
        Kabupaten Belitung Timur. Penduduk terverifikasi untuk {withPop} desa/kelurahan;
        kolom wisata, komoditi, dan budaya diisi hanya dari sumber resmi — yang belum
        terverifikasi ditandai apa adanya, tidak dikarang.
      </p>

      <form action="/data-belitung/kecamatan" method="get" role="search" className="mt-5 flex max-w-xl items-center gap-2 rounded-full border border-line bg-canvas p-1.5 shadow-sm">
        <Search className="ml-2 size-5 shrink-0 text-muted" aria-hidden="true" />
        <label htmlFor="cari-desa" className="sr-only">Cari desa, wisata, komoditi, budaya</label>
        <input id="cari-desa" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Cari desa, wisata, komoditi…" className="h-11 min-w-0 flex-1 bg-transparent px-1 text-base text-ink outline-none placeholder:text-muted" />
        {sp.kabupaten && <input type="hidden" name="kabupaten" value={sp.kabupaten} />}
        <button type="submit" className="inline-flex h-11 shrink-0 items-center rounded-full bg-turquoise px-4 text-sm font-bold text-surface-dark focus-visible:outline-2 focus-visible:outline-accent">Cari</button>
      </form>

      <nav aria-label="Filter kabupaten" className="mt-4 flex flex-wrap gap-2">
        <Link href="/data-belitung/kecamatan" aria-current={!sp.kabupaten ? "page" : undefined} className={chip(!sp.kabupaten)}>Semua kabupaten</Link>
        {["Belitung", "Belitung Timur"].map((kab) => (
          <Link key={kab} href={`/data-belitung/kecamatan?kabupaten=${encodeURIComponent(kab)}`} aria-current={sp.kabupaten === kab ? "page" : undefined} className={chip(sp.kabupaten === kab)}>
            Kab. {kab}
          </Link>
        ))}
      </nav>
      <nav aria-label="Filter kecamatan" className="relative mt-2">
        <ul className="swipe-row -mx-4 px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
          {KECAMATAN.filter((k) => !sp.kabupaten || k.kabupaten === sp.kabupaten).map((k) => (
            <li key={k.kode}>
              <Link
                href={`/data-belitung/kecamatan?kabupaten=${encodeURIComponent(k.kabupaten)}&kecamatan=${encodeURIComponent(k.name)}`}
                aria-current={sp.kecamatan === k.name ? "page" : undefined}
                className={chip(sp.kecamatan === k.name)}
              >
                {k.name} ({k.desa.length})
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {shown.length === 0 && (
        <p className="mt-6 rounded-card border border-dashed border-line bg-canvas px-5 py-8 text-center text-sm text-muted">
          Tidak ada desa yang cocok dengan pencarian/filter ini.
        </p>
      )}

      {shown.map((k) => {
        const pop = k.desa.reduce((a, d) => a + (d.penduduk ?? 0), 0);
        const popKnown = k.desa.every((d) => d.penduduk != null);
        return (
          <section key={k.kode} aria-labelledby={`kec-${k.kode}`} className="mt-10">
            <h2 id={`kec-${k.kode}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-extrabold text-surface-dark">
              Kecamatan {k.name}
              <span className="rounded-full bg-navy-soft px-2.5 py-1 text-xs font-bold text-surface-dark">Kab. {k.kabupaten}</span>
              <span className="text-sm font-semibold text-muted">
                {k.desa.length} desa/kelurahan{popKnown ? ` · ${fmt(pop)} jiwa` : ""}
              </span>
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {k.desa.map((d) => (
                <li key={d.name} className="min-w-0 rounded-card border border-line bg-canvas p-4 shadow-card">
                  <p className="flex items-center justify-between gap-2">
                    <span className="min-w-0 text-base font-bold leading-snug text-ink">{d.name}</span>
                    <span className="shrink-0 rounded-full bg-sand-soft px-2 py-0.5 text-[11px] font-bold text-surface-dark">{d.kind}</span>
                  </p>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex gap-2">
                      <Users className="mt-0.5 size-4 shrink-0 text-turquoise-ink" aria-hidden="true" />
                      <div className="min-w-0">
                        <dt className="sr-only">Penduduk</dt>
                        <dd className="font-semibold text-ink">
                          {d.penduduk != null ? `${fmt(d.penduduk)} jiwa` : BELUM}
                        </dd>
                        {d.pendudukSumber && <dd className="text-xs text-muted">{d.pendudukSumber}</dd>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Palmtree className="mt-0.5 size-4 shrink-0 text-turquoise-ink" aria-hidden="true" />
                      <div className="min-w-0">
                        <dt className="sr-only">Wisata</dt>
                        <dd className={d.wisata ? "text-ink" : "text-muted"}>{d.wisata ?? BELUM}</dd>
                        <dd><Link href="/direktori?kategori=wisata" className="text-xs font-semibold text-accent hover:underline">Direktori wisata</Link></dd>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Sprout className="mt-0.5 size-4 shrink-0 text-coral-ink" aria-hidden="true" />
                      <div className="min-w-0">
                        <dt className="sr-only">Komoditi</dt>
                        <dd className={d.komoditi ? "text-ink" : "text-muted"}>{d.komoditi ?? BELUM}</dd>
                        <dd><Link href="/jelajah/kuliner-umkm" className="text-xs font-semibold text-accent hover:underline">Kuliner & UMKM</Link></dd>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Drama className="mt-0.5 size-4 shrink-0 text-coral-ink" aria-hidden="true" />
                      <div className="min-w-0">
                        <dt className="sr-only">Budaya</dt>
                        <dd className={d.budaya ? "text-ink" : "text-muted"}>{d.budaya ?? BELUM}</dd>
                        <dd><Link href="/direktori?kategori=budaya" className="text-xs font-semibold text-accent hover:underline">Direktori situs &amp; budaya</Link></dd>
                      </div>
                    </div>
                  </dl>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${d.name}, Kecamatan ${k.name}, ${k.kabupaten}, Kepulauan Bangka Belitung`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <MapPin className="size-4" aria-hidden="true" /> Google Maps
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="sumber-kecamatan" className="mt-12 rounded-card border border-line bg-canvas p-5 shadow-card">
        <h2 id="sumber-kecamatan" className="text-lg font-extrabold text-surface-dark">Sumber resmi</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {KECAMATAN_SOURCES.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 max-w-full items-center gap-2.5 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent focus-visible:outline-2 focus-visible:outline-accent">
                <OfficialIcon href={s.href} label={s.label} />
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
