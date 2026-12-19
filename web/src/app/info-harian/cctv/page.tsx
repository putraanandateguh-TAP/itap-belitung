// Tab CCTV publik (permintaan Teguh 19 Des 2026: "tab cctv mana?").
// Sumber: Portal CCTV Kabupaten Belitung (cctv.belitung.go.id), portal
// publik resmi Pemkab Belitung — 29 kamera, diverifikasi 19 Des 2026.
// iTAP tidak meng-embed stream (belum ada izin/dokumentasi embed resmi);
// tiap kamera ditautkan ke halaman live resminya di portal.
// Belitung Timur: belum ada portal CCTV publik resmi terverifikasi.
import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Cctv, ExternalLink, Landmark, MapPin, Palmtree, Ship, ShoppingBasket, TrafficCone, Trees, type LucideIcon } from "lucide-react";
import { CCTV_CAMERAS, CCTV_PORTAL, CCTV_PORTAL_LIST, CCTV_PORTAL_MAP, CCTV_VERIFIED_AT, cctvDetailUrl } from "@/lib/cctv-data";
import { OfficialIcon, OfficialLinks } from "@/components/official-links";

export const metadata: Metadata = {
  alternates: { canonical: "/info-harian/cctv" },
  title: "CCTV Publik Belitung",
  description: "29 kamera CCTV publik resmi Kabupaten Belitung — pantai, pasar, persimpangan, dan ruang publik — dari Portal CCTV Pemkab Belitung. Status Belitung Timur dijelaskan apa adanya.",
  openGraph: { title: "CCTV Publik Belitung · iTAP Belitung", description: "Kamera publik resmi Pemkab Belitung: Tanjung Tinggi, Tanjung Pendam, pasar, dan persimpangan Tanjungpandan.", url: "/info-harian/cctv" },
};

function cameraIcon(kategori: string): LucideIcon {
  switch (kategori) {
    case "Wisata": return Palmtree;
    case "Pasar": return ShoppingBasket;
    case "Persimpangan": return TrafficCone;
    case "Pelabuhan": return Ship;
    case "Ruang Publik": return Trees;
    case "Perkantoran": return Building2;
    default: return Landmark;
  }
}

const WILAYAH_ORDER = ["Sijuk", "Tanjungpandan", "Membalong"] as const;

export default function CctvPage() {
  return (
    <div className="flex flex-col gap-8 py-8">
      <header>
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Info Harian</p>
        <h1 className="mt-2 flex items-center gap-2.5 text-xl font-bold text-ink md:text-display">
          <Cctv className="size-7 text-accent" aria-hidden="true" /> CCTV Publik Belitung
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Kabupaten Belitung memiliki portal CCTV publik resmi: <strong className="text-ink">Portal CCTV Kabupaten Belitung</strong>{" "}
          (cctv.belitung.go.id) dengan <strong className="text-ink">29 kamera aktif</strong> di Tanjungpandan, Sijuk, dan Membalong —
          terbuka untuk masyarakat tanpa login. Ketuk nama kamera untuk menonton tayangan live-nya di portal resmi.
          Daftar ini diverifikasi pada {CCTV_VERIFIED_AT}; status mengikuti portal dan tayangan dapat offline sewaktu-waktu.
        </p>
        <div className="mt-4">
          <OfficialLinks
            links={[
              { href: CCTV_PORTAL_LIST, label: "Daftar CCTV resmi Pemkab Belitung" },
              { href: CCTV_PORTAL_MAP, label: "Peta CCTV resmi" },
              { href: CCTV_PORTAL, label: "Portal CCTV Kabupaten Belitung" },
            ]}
            note="Sumber seluruh daftar kamera di halaman ini. iTAP tidak menyiarkan ulang stream-nya; tayangan live dibuka di portal resmi."
          />
        </div>
      </header>

      {WILAYAH_ORDER.map((wilayah) => {
        const cams = CCTV_CAMERAS.filter((c) => c.wilayah === wilayah);
        if (cams.length === 0) return null;
        return (
          <section key={wilayah} aria-labelledby={`cctv-${wilayah}`}>
            <h2 id={`cctv-${wilayah}`} className="flex items-center gap-2 text-lg font-bold text-ink">
              <MapPin className="size-5 text-accent" aria-hidden="true" /> {wilayah}
              <span className="text-sm font-medium text-muted">({cams.length} kamera)</span>
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cams.map((cam) => (
                <li key={cam.id}>
                  <a
                    href={cctvDetailUrl(cam.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-11 items-center gap-3 rounded-lg border border-line bg-canvas p-3.5 shadow-card transition hover:border-accent hover:shadow-card active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-accent"
                    aria-label={`Tonton live CCTV ${cam.name} di portal resmi Pemkab Belitung`}
                  >
                    <span className="relative shrink-0">
                      <OfficialIcon href={CCTV_PORTAL} label="Portal CCTV Kabupaten Belitung" size={34} />
                      {(() => { const Icon = cameraIcon(cam.kategori); return <Icon className="absolute -bottom-1 -right-1 size-4 rounded-full bg-canvas p-0.5 text-accent" aria-hidden="true" />; })()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink group-hover:text-accent">{cam.name}</span>
                      <span className="block text-xs text-muted">{cam.kategori} · {cam.wilayah} · live di portal resmi</span>
                    </span>
                    <ExternalLink className="size-4 shrink-0 text-muted transition group-hover:text-accent" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="cctv-beltim" className="rounded-lg border border-line bg-surface p-4">
        <h2 id="cctv-beltim" className="text-base font-bold text-ink">Belitung Timur</h2>
        <p className="mt-1 text-sm text-muted">
          Per {CCTV_VERIFIED_AT}, <strong className="text-ink">belum ada portal CCTV publik resmi Pemkab Belitung Timur</strong> yang
          terverifikasi untuk ditautkan. Kamera yang ada di Beltim saat ini bersifat pengawasan internal instansi,
          bukan untuk publik, sehingga tidak ditampilkan di sini. Bila Pemkab Beltim membuka portal CCTV publik,
          tab ini akan ditambah. Info resmi Beltim dapat dipantau lewat{" "}
          <a href="https://beltim.go.id/news" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">Lawang Beltim</a>.
        </p>
      </section>

      <p className="text-xs text-muted">
        Kredit sumber: daftar dan tayangan kamera milik Portal CCTV Kabupaten Belitung (cctv.belitung.go.id),
        dicek {CCTV_VERIFIED_AT}. Lihat juga{" "}
        <Link href="/info-harian/darurat" className="font-semibold text-accent hover:underline">Nomor Penting Belitung &amp; Belitung Timur</Link>.
      </p>
    </div>
  );
}
