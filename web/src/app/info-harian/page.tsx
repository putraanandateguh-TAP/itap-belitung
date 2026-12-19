// Hub Info Harian (S27 versi web, F14) — pintu masuk cuaca, salat,
// transport, BBM, gempa, darurat + konten harian iTAP yang sudah ada
// (harga pangan S32, kurs, lowongan). CCTV (S31) ditampilkan sejak
// 19 Des 2026: portal resmi cctv.belitung.go.id terverifikasi hidup
// (29 kamera publik). Statistik (S39) tetap tidak ditampilkan.
import type { Metadata } from "next";
import { SectionIllustration } from "@/components/section-illustration";
import { SECTION_ILLUSTRATIONS } from "@/lib/illustrations";
import Link from "next/link";
import { ArrowRight, Building2, Cctv, MapPin, CloudSun, ExternalLink, Fuel, Megaphone, MessageCircleQuestion, MoonStar, PhoneCall, Plane, ShoppingBasket, Siren, TrendingUp, BookOpen } from "lucide-react";
import { getServerLang } from "@/lib/i18n-server";
import { OfficialIcon } from "@/components/official-links";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: { canonical: "/info-harian" },
  title: "Info Harian Belitung",
  description: "Cuaca BMKG, jadwal salat, jadwal pesawat & kapal, harga BBM, info gempa, dan nomor darurat Belitung — dari sumber publik resmi.",
  openGraph: { title: "Info Harian Belitung · iTAP Belitung", description: "Cuaca BMKG, jadwal salat, jadwal pesawat & kapal, harga BBM, info gempa, dan nomor darurat Belitung — dari sumber publik resmi.", url: "/info-harian" },
};

function items(lang: "id" | "en") {
  return [
    { href: "/info-harian/cuaca", icon: CloudSun, title: t(lang, "info.weather"), desc: t(lang, "info.weatherHubDesc"), screen: "S28" },
    { href: "/info-harian/salat", icon: MoonStar, title: t(lang, "info.prayer"), desc: t(lang, "info.prayerHubDesc"), screen: "S29" },
    // ChatHPT Muhammadiyah (permintaan Teguh 19 Des 2026): asisten AI resmi
    // Muhammadiyah berbasis Himpunan Putusan Tarjih, link arahan ke situs
    // resminya. Bukan mufti digital — disclaimer wajib tampil di kartu.
    {
      href: "https://hpt.muhammadiyah.or.id",
      icon: MessageCircleQuestion,
      title: "ChatHPT Muhammadiyah",
      desc: lang === "en"
        ? "Muhammadiyah's official AI assistant for exploring the Himpunan Putusan Tarjih — religious Q&A and Tarjih references. Asking requires a Muhammadiyah ID/Google account. Not a digital mufti; it does not issue fatwas."
        : "Asisten AI resmi Muhammadiyah untuk menelusuri Himpunan Putusan Tarjih — tanya jawab keagamaan dan rujukan Tarjih. Bertanya perlu akun Muhammadiyah ID/Google. Bukan mufti digital; tidak menetapkan fatwa.",
      screen: "eksternal",
      external: true,
    },
    { href: "/info-harian/transport", icon: Plane, title: t(lang, "info.transport"), desc: t(lang, "info.transportHubDesc"), screen: "S30" },
    { href: "/info-harian/bbm", icon: Fuel, title: t(lang, "info.fuel"), desc: t(lang, "info.fuelHubDesc"), screen: "S33" },
    { href: "/info-harian/gempa", icon: Siren, title: t(lang, "info.earthquake"), desc: t(lang, "info.quakeHubDesc"), screen: "S38" },
    { href: "/info-harian/darurat", icon: PhoneCall, title: lang === "en" ? "Important Numbers" : "Nomor Penting", desc: lang === "en" ? "Belitung & East Belitung: police 110, ambulance 119, fire 113, SAR, BPBD, PLN, hospitals, regency — verified from official sources, tap to call." : "Belitung & Belitung Timur: polisi 110, ambulans 119, damkar 113, SAR, BPBD, PLN, rumah sakit, pemkab — terverifikasi sumber resmi, ketuk untuk menelepon.", screen: "S40" },
    { href: "/info-harian/cctv", icon: Cctv, title: lang === "en" ? "Public CCTV" : "CCTV Publik", desc: lang === "en" ? "29 official public cameras of Belitung Regency — beaches, market, intersections — live on the official portal. East Belitung status explained honestly." : "29 kamera publik resmi Pemkab Belitung — pantai, pasar, persimpangan — live di portal resmi. Status Belitung Timur dijelaskan apa adanya.", screen: "S31" },
    { href: "/direktori", icon: MapPin, title: lang === "en" ? "Location Directory" : "Direktori Lokasi", desc: lang === "en" ? "UMKM, geosites, tourism, verified tin-mining heritage, and gardens across all 12 districts of Belitung & East Belitung — addresses, Google Maps, official sources." : "UMKM, geosite, wisata, tambang timah terverifikasi, dan kebun di seluruh 12 kecamatan Belitung & Belitung Timur — alamat, Google Maps, sumber resmi.", screen: "iTAP" },
    { href: "/pelayanan-publik", icon: Building2, title: lang === "en" ? "Public Services" : "Pelayanan Publik", desc: lang === "en" ? "Capil ID/family card, permits/OSS/NIB for UMKM, tourism, education, health, taxes, Samsat — official links for both regencies." : "Capil KTP/KK/Akta, perizinan/OSS/NIB UMKM, pariwisata, pendidikan, kesehatan, pajak, Samsat — link resmi kedua kabupaten.", screen: "iTAP" },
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
    <div className="flex flex-col gap-6 py-8">
      <header>
        <h1 className="text-xl font-bold text-ink md:text-display">{t(lang, "info.title")}</h1>
        <p className="mt-1 text-sm text-muted">
          {t(lang, "info.hubDesc")}
        </p>
      </header>

      <SectionIllustration ill={SECTION_ILLUSTRATIONS.infoHarian} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((it) => (
          <article key={it.href} className="rounded-lg border border-line bg-canvas p-4 shadow-card">
            <h2 className="flex items-center gap-2.5 text-base font-semibold text-ink">
              {"external" in it && it.external
                ? <OfficialIcon href={it.href} label={it.title} size={32} />
                : <it.icon className="size-5 text-accent" aria-hidden="true" />} {it.title}
            </h2>
            <p className="mt-2 text-sm text-muted">{it.desc}</p>
            {"external" in it && it.external ? (
              <a href={it.href} target="_blank" rel="noopener noreferrer" className="group mt-3 inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent hover:shadow-card active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
                <OfficialIcon href={it.href} label={it.title} />
                {lang === "en" ? "Open ChatHPT (official site)" : "Buka ChatHPT (situs resmi)"} <ExternalLink className="size-4 text-muted transition group-hover:text-accent" aria-hidden="true" />
              </a>
            ) : (
              <Link href={it.href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                {t(lang, "info.open", { title: it.title.toLowerCase() })} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </article>
        ))}
      </div>

      <p className="text-xs text-muted">
        {lang === "en"
          ? "Data sources: BMKG (weather, earthquakes), Kemenag via MyQuran (prayer times). Food prices from Bank Indonesia PIHPS (Tanjung Pandan market, usually previous-day data). FX, JCI and gold normally come from BCA, Yahoo Finance and emasantam.id via the scheduled JSON update; when that update is stale the site falls back to Yahoo Finance mid-market FX and a COMEX gold proxy, and the /kurs page labels that fallback honestly. Fuel prices from Pertamina Patra Niaga. Pages without data show an honest message, not estimated figures."
          : "Sumber data: BMKG (cuaca, gempa), Kemenag via MyQuran (jadwal salat). Harga pangan dari PIHPS Bank Indonesia (pasar Tanjung Pandan, umumnya data hari sebelumnya). Kurs, IHSG dan emas normalnya dari BCA, Yahoo Finance dan emasantam.id lewat update JSON terjadwal; bila update itu basi, situs memakai cadangan kurs tengah Yahoo Finance dan proksi emas COMEX, dan halaman /kurs melabeli cadangan itu apa adanya. Harga BBM dari Pertamina Patra Niaga. Halaman yang datanya belum tersedia menampilkan pesan jujur, bukan angka perkiraan."}
      </p>
    </div>
  );
}
