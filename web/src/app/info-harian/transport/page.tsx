// S30 Pesawat & Kapal (F14) — jadwal penerbangan & kapal.
// JUJUR: tidak ada API publik stabil yang memetakan jadwal pesawat/kapal
// Belitung (jadwal berubah dan tersebar di maskapai/operator). Halaman ini
// menampilkan pesan jujur sampai sumber stabil ditemukan — tidak ada jadwal
// karangan. Cache transport (bila suatu hari terisi cron) tetap dibaca.
import type { Metadata } from "next";
import { getDailySnapshot } from "@/lib/daily";
import { DailyStamp } from "@/components/daily-ui";
import { OfficialIcon, OfficialLinks } from "@/components/official-links";
import Link from "next/link";
import { Banner } from "@/components/ui";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: { canonical: "/info-harian/transport" },
  title: "Jadwal Pesawat & Kapal Belitung",
  description: "Jadwal penerbangan dan kapal dari dan ke Belitung.",
  openGraph: { title: "Jadwal Pesawat & Kapal Belitung · iTAP Belitung", description: "Jadwal penerbangan dan kapal dari dan ke Belitung.", url: "/info-harian/transport" },
};

export default async function TransportPage() {
  const snap = await getDailySnapshot("transport");
  const lang = await getServerLang();
  const en = lang === "en";
  const gates = [
    {
      title: en ? "By air \u2014 H.A.S. Hanandjoeddin Airport" : "Lewat udara \u2014 Bandara H.A.S. Hanandjoeddin",
      desc: en
        ? "Belitung's airport in Tanjung Pandan. Flight schedules change often and are published by each airline \u2014 check today's departure and arrival times in your airline's app or at the airport information desk before you travel."
        : "Bandara Belitung di Tanjung Pandan. Jadwal penerbangan sering berubah dan diterbitkan masing-masing maskapai \u2014 periksa jam berangkat dan tiba hari ini di aplikasi maskapai kamu atau loket informasi bandara sebelum berangkat.",
    },
    {
      title: en ? "By sea \u2014 Tanjung Pandan Port" : "Lewat laut \u2014 Pelabuhan Tanjung Pandan",
      desc: en
        ? "Passenger ferries and ships dock at Tanjung Pandan Port. Sailing days and times depend on the operator and sea conditions \u2014 confirm the latest schedule directly with the ferry operator or the port office, especially in bad weather."
        : "Kapal penumpang sandar di Pelabuhan Tanjung Pandan. Hari dan jam layar bergantung operator dan kondisi laut \u2014 pastikan jadwal terbaru langsung ke operator kapal atau kantor pelabuhan, apalagi saat cuaca buruk.",
    },
  ];
  const related = [
    { href: "/info-harian/cuaca", label: en ? "Belitung weather forecast (BMKG)" : "Prakiraan cuaca Belitung (BMKG)" },
    { href: "/info-harian/gempa", label: en ? "Latest earthquake info" : "Info gempa terbaru" },
    { href: "/kanal/wisata", label: en ? "Places to visit in Belitung" : "Tempat wisata di Belitung" },
    { href: "/info-harian/kirim", label: en ? "Send a schedule update to the editors" : "Kirim info perubahan jadwal ke redaksi" },
  ];
  return (
    <div className="flex flex-col gap-6 py-8">
      <header>
        <h1 className="text-xl font-bold text-ink md:text-display">{t(lang, "info.transportTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t(lang, "info.transportDescLong")}</p>
        {snap && <DailyStamp fetchedAt={snap.fetched_at} asOfDate={snap.as_of} />}
      </header>

      <Banner tone="info">{t(lang, "info.transportUnavailableDesc")}</Banner>

      <section aria-label={en ? "Gateways to Belitung" : "Gerbang masuk Belitung"} className="grid gap-4 sm:grid-cols-2">
        {gates.map((g) => (
          <article key={g.title} className="rounded-lg border border-line bg-canvas p-4 shadow-card">
            <h2 className="text-base font-bold text-ink">{g.title}</h2>
            <p className="mt-2 text-sm text-muted">{g.desc}</p>
          </article>
        ))}
      </section>

      <section aria-label={en ? "Airlines serving Belitung" : "Maskapai yang melayani Belitung"} className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold text-ink">{en ? "Flights — H.A.S. Hanandjoeddin Airport (TJQ)" : "Pesawat — Bandara H.A.S. Hanandjoeddin (TJQ)"}</h2>
          <p className="mt-1 text-sm text-muted">{en
            ? "Domestic routes only for now (the airport is international-status but no scheduled international flights yet). Live prices and schedules are on each airline's official site — iTAP does not invent fares."
            : "Saat ini rute domestik saja (bandara berstatus internasional, tetapi belum ada penerbangan internasional terjadwal). Harga dan jadwal live ada di situs resmi tiap maskapai — iTAP tidak mengarang tarif."}</p>
        </div>
        {[
          { name: "Lion Air", route: "TJQ ⇄ Jakarta (Soekarno-Hatta), Pangkal Pinang, Palembang", href: "https://www.lionair.co.id/" },
          { name: "Sriwijaya Air", route: "TJQ ⇄ Jakarta (Soekarno-Hatta), Pangkal Pinang", href: "https://www.sriwijayaair.co.id/" },
          { name: "Batik Air", route: "TJQ ⇄ Jakarta (Soekarno-Hatta)", href: "https://www.batikair.com/" },
          { name: "Citilink", route: "TJQ ⇄ Jakarta (Soekarno-Hatta)", href: "https://www.citilink.co.id/" },
          { name: "Garuda Indonesia", route: "TJQ ⇄ Jakarta (Soekarno-Hatta)", href: "https://www.garuda-indonesia.com/" },
          { name: "Super Air Jet", route: "TJQ ⇄ Jakarta (Soekarno-Hatta)", href: "https://www.superairjet.com/" },
        ].map((op) => (
          <article key={op.name} className="rounded-lg border border-line bg-canvas p-4 shadow-card">
            <h3 className="flex items-center gap-2.5 text-base font-bold text-ink"><OfficialIcon href={op.href} label={op.name} size={32} /> {op.name}</h3>
            <p className="mt-1 text-sm text-muted">{en ? "Domestic" : "Domestik"} · {op.route}</p>
            <a href={op.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent hover:shadow-card active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
              <OfficialIcon href={op.href} label={op.name} />
              {en ? `Live prices & schedule — ${op.name}` : `Harga & jadwal live — ${op.name}`}
            </a>
          </article>
        ))}
      </section>

      <section aria-label={en ? "Ships serving Belitung" : "Kapal yang melayani Belitung"} className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold text-ink">{en ? "Ships — Tanjung Pandan Port" : "Kapal — Pelabuhan Tanjung Pandan"}</h2>
          <p className="mt-1 text-sm text-muted">{en
            ? "Live ticket prices and sailing schedules are on each operator's official site — iTAP does not invent fares or sailing days."
            : "Harga tiket dan jadwal layar live ada di situs resmi tiap operator — iTAP tidak mengarang tarif atau hari layar."}</p>
        </div>
        {[
          { name: "Express Bahari (kapal cepat)", route: en ? "Tanjung Pandan ⇄ Pangkalpinang (Pangkal Balam), Bangka" : "Tanjung Pandan ⇄ Pangkalpinang (Pangkal Balam), Bangka", href: "https://expressbahari.com/" },
          { name: "PELNI — KM Kelimutu", route: en ? "Tanjung Priok ⇄ Tanjung Pandan ⇄ Pontianak and onward ports (liner route)" : "Tanjung Priok ⇄ Tanjung Pandan ⇄ Pontianak dan pelabuhan lanjutan (rute liner)", href: "https://www.pelni.co.id/" },
        ].map((op) => (
          <article key={op.name} className="rounded-lg border border-line bg-canvas p-4 shadow-card">
            <h3 className="flex items-center gap-2.5 text-base font-bold text-ink"><OfficialIcon href={op.href} label={op.name} size={32} /> {op.name}</h3>
            <p className="mt-1 text-sm text-muted">{en ? "Domestic" : "Domestik"} · {op.route}</p>
            <a href={op.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent hover:shadow-card active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
              <OfficialIcon href={op.href} label={op.name} />
              {en ? `Live prices & schedule — ${op.name}` : `Harga & jadwal live — ${op.name}`}
            </a>
          </article>
        ))}
        <OfficialLinks
          note={en ? "Compare live domestic/international flight prices from Belitung:" : "Bandingkan harga penerbangan domestik/internasional live dari Belitung:"}
          links={[{ href: "https://www.google.com/travel/flights?q=penerbangan+dari+Tanjung+Pandan+TJQ", label: "Google Flights — dari TJQ" }]}
        />
      </section>

      <section aria-label={en ? "Before you travel" : "Sebelum berangkat"} className="rounded-lg border border-line bg-canvas p-4 shadow-card">
        <h2 className="text-base font-bold text-ink">{en ? "Before you travel" : "Sebelum berangkat"}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>{en ? "Re-check your schedule on the day of travel \u2014 Belitung routes are adjusted for weather and demand." : "Periksa ulang jadwalmu di hari keberangkatan \u2014 rute Belitung disesuaikan dengan cuaca dan permintaan."}</li>
          <li>{en ? "Check the BMKG weather forecast below, especially for sea crossings and island-hopping boats." : "Cek prakiraan cuaca BMKG di bawah, terutama untuk penyeberangan laut dan perahu island hopping."}</li>
          <li>{en ? "Heard about a schedule change? Send it to the editors so other travellers benefit." : "Tahu ada perubahan jadwal? Kirim ke redaksi supaya bermanfaat buat penumpang lain."}</li>
        </ul>
      </section>

      <nav aria-label={en ? "Related info" : "Info terkait"} className="flex flex-col gap-2">
        <h2 className="text-base font-bold text-ink">{en ? "Related info" : "Info terkait"}</h2>
        {related.map((r) => (
          <Link key={r.href} href={r.href} className="rounded-lg border border-line bg-canvas px-4 py-3 text-sm font-semibold text-accent shadow-card hover:underline focus-visible:outline-2 focus-visible:outline-accent">
            {r.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
