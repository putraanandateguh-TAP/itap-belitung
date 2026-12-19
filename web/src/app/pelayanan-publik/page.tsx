// Akses Pelayanan Publik Belitung + Belitung Timur (permintaan Teguh
// 19 Des 2026), dikaitkan dua arah dengan tab UMKM/wisata/direktori/
// nomor penting. Hanya layanan terverifikasi sumber resmi.
import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen, Briefcase, Building2, CarFront, Clock, ExternalLink, FileBadge,
  GraduationCap, HandHeart, HeartPulse, IdCard, Landmark, MapPin, Palmtree,
  PhoneCall, Receipt, ShieldAlert, Siren, Store, type LucideIcon,
} from "lucide-react";
import { PUBLIC_SERVICES, SERVICES_VERIFIED_AT, serviceMapsUrl, type PublicService } from "@/lib/public-services";
import { OfficialIcon } from "@/components/official-links";

export const metadata: Metadata = {
  alternates: { canonical: "/pelayanan-publik" },
  title: "Pelayanan Publik Belitung & Belitung Timur",
  description: "Akses pelayanan publik kedua kabupaten: Disdukcapil (KTP/KK/Akta), DPMPTSP perizinan/OSS/NIB UMKM, Dinas Koperasi-UMKM, Pariwisata, Pendidikan, Kesehatan/RSUD, Dishub, BPBD, Samsat, pajak daerah, sosial, perpustakaan — alamat, link resmi berikon, Google Maps, sumber terverifikasi.",
  openGraph: { title: "Pelayanan Publik Belitung · iTAP Belitung", description: "Capil, perizinan/NIB, UMKM, wisata, kesehatan, pajak, dan layanan resmi kedua kabupaten dalam satu halaman.", url: "/pelayanan-publik" },
};

function serviceIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes("dukcapil")) return IdCard;
  if (n.includes("dpmptsp") || n.includes("oss")) return FileBadge;
  if (n.includes("koperasi") || n.includes("ukm")) return Store;
  if (n.includes("pariwisata") || n.includes("disbudpar")) return Palmtree;
  if (n.includes("pendidikan") || n.includes("disdikbud")) return GraduationCap;
  if (n.includes("kesehatan") || n.includes("rsud")) return HeartPulse;
  if (n.includes("perhubungan")) return CarFront;
  if (n.includes("bpbd")) return Siren;
  if (n.includes("samsat")) return CarFront;
  if (n.includes("bapenda") || n.includes("bpkpd")) return Receipt;
  if (n.includes("sosial") || n.includes("dspppa") || n.includes("dinsos")) return HandHeart;
  if (n.includes("perpustakaan") || n.includes("kearsipan") || n.includes("larsita")) return BookOpen;
  if (n.includes("tenaga kerja")) return Briefcase;
  if (n.includes("ppid") || n.includes("sippn") || n.includes("sdi")) return ShieldAlert;
  return Landmark;
}

function ServiceCard({ s }: { s: PublicService }) {
  const Icon = serviceIcon(s.name);
  const maps = serviceMapsUrl(s);
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-line bg-canvas p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <span className="flex items-center gap-2.5 text-base font-semibold text-ink">
          <Icon className="size-6 shrink-0 text-accent" aria-hidden="true" />
          {s.name}
        </span>
        <OfficialIcon href={s.url} label={s.sourceLabel} size={30} />
      </div>
      <p className="text-sm text-muted">{s.keperluan}</p>
      {s.address && (
        <p className="flex items-start gap-1.5 text-sm text-muted">
          <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{s.address}</span>
        </p>
      )}
      {s.hours && (
        <p className="flex items-start gap-1.5 text-sm text-muted">
          <Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{s.hours}</span>
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <a href={s.url} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-3.5 py-2 text-sm font-bold text-on-accent transition hover:bg-accent-dark active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
          <OfficialIcon href={s.url} label={s.urlLabel} size={24} /> {s.urlLabel}
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
        {s.phone && s.tel && (
          <a href={`tel:${s.tel}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-canvas px-3 py-2 text-sm font-semibold text-ink transition hover:border-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
            aria-label={`Telepon ${s.name} di ${s.phone}`}>
            <PhoneCall className="size-4 text-accent" aria-hidden="true" /> {s.phone}
          </a>
        )}
        {s.whatsapp && s.tel && (
          <a href={`https://wa.me/${s.tel.replace("+", "")}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-canvas px-3 py-2 text-sm font-semibold text-ink transition hover:border-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
            <OfficialIcon href="https://wa.me" label="WhatsApp" size={24} /> WhatsApp
          </a>
        )}
        {maps && (
          <a href={maps} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-canvas px-3 py-2 text-sm font-semibold text-ink transition hover:border-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
            aria-label={`Buka alamat ${s.name} di Google Maps`}>
            <OfficialIcon href="https://maps.google.com" label="Google Maps" size={24} /> Maps
          </a>
        )}
      </div>
      {s.related && (
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {s.related.map((r) => (
            <Link key={r.href + r.label} href={r.href} className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent sm:min-h-0">
              {r.label} →
            </Link>
          ))}
        </p>
      )}
      <p className="text-xs text-muted">Sumber: {s.sourceLabel} · dicek {SERVICES_VERIFIED_AT}</p>
    </li>
  );
}

export default function PelayananPublikPage() {
  const groups = (["Belitung", "Belitung Timur"] as const).map((kab) => ({
    kab,
    items: PUBLIC_SERVICES.filter((s) => s.kabupaten === kab),
  }));
  return (
    <div className="flex flex-col gap-8 py-8">
      <header>
        <p className="text-xs font-medium uppercase tracking-widest text-accent">Info Harian</p>
        <h1 className="mt-2 flex items-center gap-2.5 text-xl font-bold text-ink md:text-display">
          <Building2 className="size-7 text-accent" aria-hidden="true" /> Pelayanan Publik Belitung &amp; Belitung Timur
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Pintu resmi layanan warga kedua kabupaten dalam satu halaman: Capil (KTP/KK/Akta),
          perizinan/OSS/NIB untuk UMKM, koperasi-UMKM, pariwisata, pendidikan, kesehatan/RSUD,
          perhubungan, BPBD, Samsat, pajak daerah, sosial, perpustakaan/arsip, dan informasi publik.
          Alamat, jam, dan nomor hanya dicantumkan bila tertulis di sumber resmi (dicek {SERVICES_VERIFIED_AT}).
          Keadaan darurat: lihat{" "}
          <Link href="/info-harian/darurat" className="font-semibold text-accent hover:underline">Nomor Penting</Link>;
          lokasi usaha/wisata:{" "}
          <Link href="/direktori" className="font-semibold text-accent hover:underline">Direktori Lokasi</Link>.
        </p>
      </header>

      {groups.map((g) => (
        <section key={g.kab} aria-labelledby={`layanan-${g.kab.replace(/\s+/g, "-")}`}>
          <h2 id={`layanan-${g.kab.replace(/\s+/g, "-")}`} className="text-lg font-bold text-ink">
            Kabupaten {g.kab} <span className="text-sm font-medium text-muted">({g.items.length} layanan)</span>
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {g.items.map((s) => <ServiceCard key={s.kabupaten + s.name} s={s} />)}
          </ul>
        </section>
      ))}

      <footer className="rounded-lg border border-line bg-surface p-4 text-sm text-muted">
        <p>
          <strong className="text-ink">Yang tetap belum terverifikasi:</strong> jam layanan umum sebagian besar dinas tidak
          dipublikasikan di situs resminya (jam PPID Beltim Senin–Jumat 08.00–16.00 WIB dan jam BKPSDM Beltim
          per-unit sudah dicantumkan apa adanya, tidak digeneralisasi); jam/alamat Samsat Manggar, nomor
          Damkar/BPBD Belitung, Damkar Beltim, IGD RSUD, dan nomor Dishub belum ditemukan di sumber resmi
          per {SERVICES_VERIFIED_AT}, jadi tidak dikarang di sini. KSOP Tanjung Pandan dan UPP Manggar
          diarahkan ke kanal resmi MaritimHUB Kemenhub tanpa nomor karangan. SIPPN Belitung Timur saat
          dicek mencatat 0 layanan terbit.
          Untuk kepastian, hubungi dinas terkait lewat portal pemkab masing-masing.
        </p>
      </footer>
    </div>
  );
}
