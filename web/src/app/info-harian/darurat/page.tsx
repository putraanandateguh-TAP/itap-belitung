// Nomor Penting Belitung & Belitung Timur (permintaan Teguh 19 Des 2026).
// Hanya nomor terverifikasi sumber resmi — data + sumber di
// @/lib/important-numbers. Nomor tak terverifikasi tidak ditampilkan.
import type { Metadata } from "next";
import Link from "next/link";
import { Ambulance, ExternalLink, Flame, HeartPulse, Landmark, PhoneCall, Plane, ShieldAlert, Siren, TrainFront, Waves, Zap, type LucideIcon } from "lucide-react";
import { IMPORTANT_NUMBER_GROUPS, NUMBERS_VERIFIED_AT } from "@/lib/important-numbers";
import { OfficialIcon } from "@/components/official-links";

export const metadata: Metadata = {
  alternates: { canonical: "/info-harian/darurat" },
  title: "Nomor Penting Belitung & Belitung Timur",
  description: "Nomor penting yang bisa dihubungi di Kabupaten Belitung dan Belitung Timur: polisi 110, ambulans 119, damkar 113, SAR 115, BPBD, PLN, rumah sakit, dan pemkab — terverifikasi dari sumber resmi.",
  openGraph: { title: "Nomor Penting Belitung & Belitung Timur · iTAP Belitung", description: "Polisi, ambulans, damkar, SAR, BPBD, PLN, rumah sakit, pemkab — nomor terverifikasi sumber resmi, ketuk untuk menelepon.", url: "/info-harian/darurat" },
};

function numberIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes("polri")) return ShieldAlert;
  if (n.includes("ambulans") || n.includes("puskesmas") || n.includes("psc")) return Ambulance;
  if (n.includes("pdam")) return Waves;
  if (n.includes("pemadam")) return Flame;
  if (n.includes("basarnas") || n.includes("sar")) return Waves;
  if (n.includes("bnpb") || n.includes("bpbd")) return Siren;
  if (n.includes("pln")) return Zap;
  if (n.includes("kemenhub")) return TrainFront;
  if (n.includes("bandara")) return Plane;
  if (n.includes("112")) return Siren;
  if (n.includes("rsud") || n.includes("pmi")) return HeartPulse;
  if (n.includes("pemkab") || n.includes("sekretariat")) return Landmark;
  return PhoneCall;
}

export default function NomorPentingPage() {
  return (
    <div className="flex flex-col gap-8 py-8">
      <header>
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Info Harian</p>
        <h1 className="mt-2 text-xl font-bold text-ink md:text-display">Nomor Penting Belitung &amp; Belitung Timur</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Nomor yang bisa dihubungi untuk keadaan darurat dan layanan publik di kedua kabupaten.
          Ketuk tombol nomor untuk menelepon langsung dari HP. Semua nomor di halaman ini terverifikasi
          tertulis di sumber resmi pada {NUMBERS_VERIFIED_AT}; sumbernya dicantumkan di tiap nomor.
          Nomor yang belum terverifikasi sengaja tidak ditampilkan agar tidak menyesatkan saat darurat.
        </p>
        <p className="mt-3 max-w-2xl rounded-lg border border-line bg-surface p-3 text-sm text-ink">
          <strong>Darurat mengancam nyawa?</strong> Hubungi polisi <a className="font-bold text-accent underline" href="tel:110">110</a>,
          ambulans <a className="font-bold text-accent underline" href="tel:119">119</a>, atau
          pemadam <a className="font-bold text-accent underline" href="tel:113">113</a> lebih dulu, sebutkan lokasi persis dan kondisi korban.
        </p>
      </header>

      {IMPORTANT_NUMBER_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`nomor-${group.id}`}>
          <h2 id={`nomor-${group.id}`} className="text-lg font-bold text-ink">{group.title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{group.desc}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {group.numbers.map((n) => (
              <li key={group.id + n.name} className="flex flex-col gap-2 rounded-lg border border-line bg-canvas p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-2.5 text-base font-semibold text-ink">
                    {(() => { const Icon = numberIcon(n.name); return <Icon className="size-6 shrink-0 text-accent" aria-hidden="true" />; })()}
                    {n.name}
                  </span>
                  <OfficialIcon href={n.sourceUrl} label={n.sourceLabel} size={30} />
                </div>
                <p className="text-sm text-muted">{n.note}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`tel:${n.tel}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 py-2 text-base font-bold text-on-accent transition hover:bg-accent-dark active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
                    aria-label={`Telepon ${n.name} di ${n.number}`}
                  >
                    <PhoneCall className="size-4" aria-hidden="true" /> {n.number}
                  </a>
                  {n.whatsapp && (
                    <a
                      href={`https://wa.me/${n.tel.replace("+", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-canvas px-3 py-2 text-sm font-semibold text-ink transition hover:border-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <OfficialIcon href="https://wa.me" label="WhatsApp" size={24} /> WhatsApp
                    </a>
                  )}
                </div>
                <p className="text-xs text-muted">
                  Sumber:{" "}
                  <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                    {n.sourceLabel} <ExternalLink className="size-3" aria-hidden="true" />
                  </a>{" "}
                  · dicek {NUMBERS_VERIFIED_AT}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <footer className="rounded-lg border border-line bg-surface p-4 text-sm text-muted">
        <p>
          <strong className="text-ink">Yang tetap belum terverifikasi:</strong> per {NUMBERS_VERIFIED_AT} belum ditemukan nomor resmi
          Damkar &amp; BPBD Kab. Belitung, Damkar Belitung Timur, IGD RSUD dr. H. Marsidi Judono dan RSUD Muhammad Zein,
          nomor Dishub, serta nomor KSOP Tanjung Pandan dan UPP Manggar (tautan kanal resmi MaritimHUB Kemenhub dan situs
          kedua RSUD ada di Pelayanan Publik), dan belum ada bukti resmi nomor 112 sudah aktif di kedua kabupaten.
          PSC 119 lokal Belitung, telepon kantor PDAM kedua kabupaten (Direktori BPS 2025, bukan hotline), dan
          DPMPTSP Beltim sudah terisi di atas. iTAP tidak menampilkan nomor dari blog/aggregator.
          Bila instansi terkait menerbitkan nomor resminya, halaman ini akan diperbarui. Lihat juga{" "}
          <Link href="/pelayanan-publik" className="font-semibold text-accent hover:underline">Pelayanan Publik kedua kabupaten</Link>{" "}
          (termasuk pengaduan resmi{" "}
          <a href="https://besadu.belitung.go.id" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">BeSAdu Belitung</a>{" "}
          dan{" "}
          <a href="https://www.lapor.go.id/" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">SP4N-LAPOR! Beltim</a>),{" "}
          <Link href="/info-harian/cctv" className="font-semibold text-accent hover:underline">CCTV publik Belitung</Link> dan{" "}
          <Link href="/info-harian" className="font-semibold text-accent hover:underline">Info Harian lainnya</Link>.
        </p>
      </footer>
    </div>
  );
}
