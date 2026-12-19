// Tab khusus Direktori Lokasi Kepulauan Belitung (permintaan Teguh
// 19 Des 2026): UMKM, geosite/geopark, wisata, tambang timah
// terverifikasi, kebun — lengkap per kabupaten/kecamatan/pulau sejauh
// data terverifikasi, alamat + link Google Maps + sumber tiap entri.
import type { Metadata } from "next";
import Link from "next/link";
import { Drama, ExternalLink, Gem, Landmark, MapPin, Mountain, Pickaxe, Sprout, Store, type LucideIcon } from "lucide-react";
import {
  DIRECTORY_CATEGORIES,
  DIRECTORY_ENTRIES,
  KECAMATAN_COVERAGE,
  mapsUrl,
  type DirectoryCategory,
} from "@/lib/directory-data";
import { OfficialIcon } from "@/components/official-links";
import { EmptyState } from "@/components/ui";

export const metadata: Metadata = {
  alternates: { canonical: "/direktori" },
  title: "Direktori Lokasi Belitung & Belitung Timur",
  description: "Direktori lokasi Kepulauan Belitung: UMKM, geosite Geopark, wisata, situs & budaya, tambang timah terverifikasi, dan kebun/agrowisata — alamat, link Google Maps, dan sumber resmi tiap entri, per kabupaten dan kecamatan.",
  openGraph: { title: "Direktori Lokasi Belitung · iTAP Belitung", description: "UMKM, geosite, wisata, tambang timah terverifikasi, kebun — alamat + Google Maps + sumber resmi.", url: "/direktori" },
};

const CATEGORY_ICONS: Record<DirectoryCategory, LucideIcon> = {
  wisata: Landmark,
  geosite: Mountain,
  umkm: Store,
  tambang: Pickaxe,
  kebun: Sprout,
  budaya: Drama,
};

export default async function DirektoriPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; kabupaten?: string }>;
}) {
  const sp = await searchParams;
  const kategori = DIRECTORY_CATEGORIES.some((c) => c.id === sp.kategori)
    ? (sp.kategori as DirectoryCategory)
    : undefined;
  const kabupaten = sp.kabupaten === "Belitung" || sp.kabupaten === "Belitung Timur" ? sp.kabupaten : undefined;
  const entries = DIRECTORY_ENTRIES.filter(
    (e) => (!kategori || e.category === kategori) && (!kabupaten || e.kabupaten === kabupaten),
  );
  const qs = (patch: Record<string, string | undefined>) => {
    const merged = { kategori, kabupaten, ...patch };
    const p = new URLSearchParams();
    if (merged.kategori) p.set("kategori", merged.kategori);
    if (merged.kabupaten) p.set("kabupaten", merged.kabupaten);
    const s = p.toString();
    return s ? `/direktori?${s}` : "/direktori";
  };
  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm font-semibold transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent ${active ? "border-accent bg-accent text-on-accent" : "border-line bg-canvas text-ink hover:border-accent"}`;

  // Kelompokkan per kabupaten -> kecamatan agar warga tiap daerah
  // menemukan datanya.
  const groups = KECAMATAN_COVERAGE.flatMap(({ kabupaten: kab, kecamatan: kecs }) =>
    kecs
      .map((kec) => ({
        kab: kab.replace(/^Kabupaten /, ""),
        kec,
        items: entries.filter(
          (e) => e.kabupaten === kab.replace(/^Kabupaten /, "") && e.kecamatan === kec,
        ),
      }))
      .filter((g) => g.items.length > 0),
  );
  const unlocated = entries.filter((e) => e.kecamatan === "Belum terverifikasi");

  return (
    <div className="flex flex-col gap-6 py-8">
      <header>
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Jelajahi iTAP</p>
        <h1 className="mt-2 flex items-center gap-2.5 text-xl font-bold text-ink md:text-display">
          <MapPin className="size-7 text-accent" aria-hidden="true" /> Direktori Lokasi Kepulauan Belitung
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          UMKM, geosite &amp; geopark, wisata, situs &amp; budaya, tambang timah terverifikasi, dan kebun/agrowisata di
          Kabupaten Belitung (Tanjungpandan, Sijuk, Badau, Membalong, Selat Nasik) dan Kabupaten
          Belitung Timur (Manggar, Gantung, Dendang, Kelapa Kampit, Damar, Simpang Pesak,
          Simpang Renggiang), termasuk pulau-pulaunya. {DIRECTORY_ENTRIES.length} entri terverifikasi
          dari sumber resmi per 19 Desember 2026 — tiap entri beralamat, berlink Google Maps, dan
          bersumber jelas. Daerah/kategori yang datanya masih tipis dinyatakan apa adanya.
          Perizinan usaha/NIB dan layanan dinas terkait ada di{" "}
          <Link href="/pelayanan-publik" className="font-semibold text-accent hover:underline">Pelayanan Publik</Link>.
        </p>
      </header>

      <nav aria-label="Filter kategori direktori" className="flex flex-wrap gap-2">
        <Link href={qs({ kategori: undefined })} aria-current={!kategori ? "page" : undefined} className={chip(!kategori)}>
          Semua kategori ({DIRECTORY_ENTRIES.length})
        </Link>
        {DIRECTORY_CATEGORIES.map((c) => (
          <Link key={c.id} href={qs({ kategori: c.id })} aria-current={kategori === c.id ? "page" : undefined} className={chip(kategori === c.id)}>
            {(() => { const Icon = CATEGORY_ICONS[c.id]; return <Icon className="mr-1.5 size-4" aria-hidden="true" />; })()}
            {c.label} ({DIRECTORY_ENTRIES.filter((e) => e.category === c.id).length})
          </Link>
        ))}
      </nav>
      <nav aria-label="Filter kabupaten direktori" className="flex flex-wrap gap-2">
        <Link href={qs({ kabupaten: undefined })} aria-current={!kabupaten ? "page" : undefined} className={chip(!kabupaten)}>
          Kedua kabupaten
        </Link>
        {(["Belitung", "Belitung Timur"] as const).map((kab) => (
          <Link key={kab} href={qs({ kabupaten: kab })} aria-current={kabupaten === kab ? "page" : undefined} className={chip(kabupaten === kab)}>
            Kab. {kab} ({DIRECTORY_ENTRIES.filter((e) => e.kabupaten === kab).length})
          </Link>
        ))}
      </nav>

      {kategori && (
        <p className="max-w-2xl rounded-lg border border-line bg-surface p-3 text-sm text-muted">
          {DIRECTORY_CATEGORIES.find((c) => c.id === kategori)?.desc}
        </p>
      )}

      {entries.length === 0 ? (
        <EmptyState
          title="Belum ada entri terverifikasi pada filter ini"
          desc="Data daerah/kategori ini belum terverifikasi dari sumber resmi, jadi tidak ditampilkan karangan. Coba filter lain."
          action={<Link href="/direktori" className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-dark">Lihat semua direktori</Link>}
        />
      ) : (
        [...groups, ...(unlocated.length ? [{ kab: "Lokasi belum terverifikasi", kec: "Konfirmasi ke pengelola", items: unlocated }] : [])].map((g) => (
          <section key={g.kab + g.kec} aria-labelledby={`dir-${g.kab}-${g.kec}`.replace(/\s+/g, "-")}>
            <h2 id={`dir-${g.kab}-${g.kec}`.replace(/\s+/g, "-")} className="text-lg font-bold text-ink">
              {g.kec} <span className="text-sm font-medium text-muted">· {g.kab === "Lokasi belum terverifikasi" ? g.kab : `Kab. ${g.kab}`} ({g.items.length})</span>
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((e) => (
                <li key={e.category + e.name} className="flex flex-col gap-2 rounded-lg border border-line bg-canvas p-4 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="min-w-0 text-base font-semibold text-ink">{e.name}</span>
                    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-2xs font-bold uppercase tracking-wide text-accent">
                      {(() => { const Icon = e.category === "geosite" ? Gem : CATEGORY_ICONS[e.category]; return <Icon className="size-3.5" aria-hidden="true" />; })()}
                      {DIRECTORY_CATEGORIES.find((c) => c.id === e.category)?.label}
                    </span>
                  </div>
                  <p className="flex items-start gap-1.5 text-sm text-muted">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{e.address}, Kab. {e.kabupaten}</span>
                  </p>
                  <p className="text-sm text-muted">{e.desc}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={mapsUrl(e)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-3.5 py-2 text-sm font-bold text-on-accent transition hover:bg-accent-dark active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
                      aria-label={`Buka ${e.name} di Google Maps`}
                    >
                      <OfficialIcon href="https://maps.google.com" label="Google Maps" size={24} /> Google Maps
                    </a>
                    <a
                      href={e.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line bg-canvas px-3 py-2 text-sm font-semibold text-ink transition hover:border-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <OfficialIcon href={e.sourceUrl} label={e.sourceLabel} size={24} />
                      {e.sourceLabel} <ExternalLink className="size-3.5 text-muted" aria-hidden="true" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <footer className="rounded-lg border border-line bg-surface p-4 text-sm text-muted">
        <p>
          <strong className="text-ink">Kelengkapan per daerah:</strong> seluruh 12 kecamatan kedua kabupaten
          terwakili entri terverifikasi, tetapi kedalamannya tidak merata — Sijuk dan Tanjungpandan paling
          banyak (geosite/wisata), sedangkan Dendang masih paling sedikit. Kategori Situs &amp; Budaya
          berisi masjid/kelenteng tua, museum, makam kuno, dan desa budaya terverifikasi.
          UMKM berbukti resmi masih sedikit karena direktori UMKM wisatawan Pemkab Belitung masih disiapkan
          per Desember 2026. Tambang hanya unit/heritage resmi PT Timah — area operasi bukan tempat wisata
          bebas dan lubang bekas tambang berbahaya, jangan masuk tanpa izin/pemandu pengelola.
          Link Google Maps memakai pencarian nama+alamat resmi, bukan koordinat karangan.
        </p>
      </footer>
    </div>
  );
}
