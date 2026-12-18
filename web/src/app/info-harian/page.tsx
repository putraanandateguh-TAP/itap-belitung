// Hub Info Harian (S27 versi web, F14) — pintu masuk cuaca, salat,
// transport, BBM, gempa, darurat + konten harian iTAP yang sudah ada
// (harga pangan S32, kurs, lowongan). CCTV (S31) dan Statistik (S39)
// SENGAJA tidak ditampilkan: isinya tidak teramati di recon (A10).
import type { Metadata } from "next";
import { SectionIllustration } from "@/components/section-illustration";
import { SECTION_ILLUSTRATIONS } from "@/lib/illustrations";
import Link from "next/link";
import { CloudSun, Fuel, Megaphone, MoonStar, PhoneCall, Plane, ShoppingBasket, Siren, TrendingUp, BookOpen } from "lucide-react";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: { canonical: "/info-harian" },
  title: "Info Harian Belitung",
  description: "Cuaca BMKG, jadwal salat, jadwal pesawat & kapal, harga BBM, info gempa, dan nomor darurat Belitung — dari sumber publik resmi.",
};

function items(lang: "id" | "en") {
  return [
    { href: "/info-harian/cuaca", icon: CloudSun, title: t(lang, "info.weather"), desc: t(lang, "info.weatherHubDesc"), screen: "S28" },
    { href: "/info-harian/salat", icon: MoonStar, title: t(lang, "info.prayer"), desc: t(lang, "info.prayerHubDesc"), screen: "S29" },
    { href: "/info-harian/transport", icon: Plane, title: t(lang, "info.transport"), desc: t(lang, "info.transportHubDesc"), screen: "S30" },
    { href: "/info-harian/bbm", icon: Fuel, title: t(lang, "info.fuel"), desc: t(lang, "info.fuelHubDesc"), screen: "S33" },
    { href: "/info-harian/gempa", icon: Siren, title: t(lang, "info.earthquake"), desc: t(lang, "info.quakeHubDesc"), screen: "S38" },
    { href: "/info-harian/darurat", icon: PhoneCall, title: t(lang, "info.emergency"), desc: t(lang, "info.emergencyHubDesc"), screen: "S40" },
    { href: "/harga-pangan", icon: ShoppingBasket, title: t(lang, "info.foodHubTitle"), desc: t(lang, "info.foodHubDesc"), screen: "S32" },
    { href: "/info-harian/kirim", icon: Megaphone, title: t(lang, "info.submitHubTitle"), desc: t(lang, "info.submitHubDesc"), screen: "S22" },
    { href: "/kurs", icon: TrendingUp, title: t(lang, "info.rates"), desc: t(lang, "info.ratesHubDesc"), screen: "iTAP" },
    { href: "/lowongan", icon: BookOpen, title: t(lang, "info.jobs"), desc: t(lang, "info.jobsHubDesc"), screen: "iTAP" },
  ];
}

export default async function InfoHarianPage() {
  const lang = await getServerLang();
  const ITEMS = items(lang);
  return (
    <div className="flex flex-col gap-8 py-8">
      <header>
        <h1 className="page-title">{t(lang, "info.title")}</h1>
        <p className="page-lead">
          {t(lang, "info.hubDesc")}
        </p>
      </header>

      <SectionIllustration ill={SECTION_ILLUSTRATIONS.infoHarian} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((it) => (
          <article key={it.href} className="flex flex-col rounded-[14px] border border-line bg-canvas p-5 shadow-card transition-colors hover:border-gold">
            <h2 className="flex items-center gap-2.5 text-base font-bold tracking-tight text-ink">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy-soft text-surface-dark">
                <it.icon className="size-[18px]" aria-hidden="true" />
              </span>
              {it.title}
            </h2>
            <p className="mt-2 flex-1 text-sm text-muted">{it.desc}</p>
            <Link href={it.href} className="link-plain mt-3">
              {t(lang, "info.open", { title: it.title.toLowerCase() })}
            </Link>
          </article>
        ))}
      </div>

      <p className="max-w-[75ch] text-xs leading-5 text-muted">
        {lang === "en"
          ? "Data sources: BMKG (weather, earthquakes), Kemenag via MyQuran (prayer times). Food prices from Bank Indonesia PIHPS (Tanjung Pandan market, usually previous-day data). FX, JCI and gold normally come from BCA, Yahoo Finance and emasantam.id via the scheduled JSON update; when that update is stale the site falls back to Yahoo Finance mid-market FX and a COMEX gold proxy, and the /kurs page labels that fallback honestly. Fuel prices from Pertamina Patra Niaga. Pages without data show an honest message, not estimated figures."
          : "Sumber data: BMKG (cuaca, gempa), Kemenag via MyQuran (jadwal salat). Harga pangan dari PIHPS Bank Indonesia (pasar Tanjung Pandan, umumnya data hari sebelumnya). Kurs, IHSG dan emas normalnya dari BCA, Yahoo Finance dan emasantam.id lewat update JSON terjadwal; bila update itu basi, situs memakai cadangan kurs tengah Yahoo Finance dan proksi emas COMEX, dan halaman /kurs melabeli cadangan itu apa adanya. Harga BBM dari Pertamina Patra Niaga. Halaman yang datanya belum tersedia menampilkan pesan jujur, bukan angka perkiraan."}
      </p>
    </div>
  );
}
