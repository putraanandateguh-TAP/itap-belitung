// S29 Jadwal salat (F14) — jadwal Kemenag (via MyQuran) untuk Kab. Belitung.
// Baca dari cache daily_info_snapshots (diisi cron); tanpa cache tampilkan
// pesan jujur, bukan jadwal karangan.
import type { Metadata } from "next";
import { getDailySnapshot } from "@/lib/daily";
import { parsePrayerPayload } from "@/lib/daily-parse";
import { DailyEmpty, DailyStamp, DailyUnparsed } from "@/components/daily-ui";
import { OfficialIcon, OfficialLinks } from "@/components/official-links";
import { PrayerCountdown } from "@/components/prayer-countdown";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { ExternalLink } from "lucide-react";

export const metadata: Metadata = {
  alternates: { canonical: "/info-harian/salat" },
  title: "Jadwal Salat Belitung",
  description: "Jadwal salat Kab. Belitung hari ini — data Kemenag.",
  openGraph: { title: "Jadwal Salat Belitung · iTAP Belitung", description: "Jadwal salat Kab. Belitung hari ini — data Kemenag.", url: "/info-harian/salat" },
};

export default async function SalatPage() {
  const snap = await getDailySnapshot("prayer");
  const lang = await getServerLang();
  return (
    <div className="flex flex-col gap-6 py-8">
      <header>
        <h1 className="text-xl font-bold text-ink md:text-display">{t(lang, "info.prayerTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t(lang, "info.prayerSource")}</p>
        {snap && <DailyStamp fetchedAt={snap.fetched_at} asOfDate={snap.as_of} />}
      </header>

      {!snap && (
        <DailyEmpty
          sourceName={t(lang, "info.prayerName")}
          reason={t(lang, "info.emptyReason")}
        />
      )}

      {snap && (() => {
        const parsed = parsePrayerPayload(snap.payload);
        if (!parsed) return <DailyUnparsed sourceName={t(lang, "info.prayerName")} />;
        const terbit = parsed.times.find((t) => t.label === "Terbit");
        return (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
              {parsed.location}{parsed.region ? `, ${parsed.region}` : ""} · {parsed.dateLabel}
              {terbit ? ` · ${t(lang, "info.sunrise", { time: terbit.time })}` : ""}
            </p>
            <div className="overflow-x-auto rounded-lg border border-line bg-canvas" tabIndex={0} role="region" aria-label={t(lang, "info.prayerToday")}>
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{t(lang, "info.prayerToday")}</caption>
                <thead>
                  <tr className="border-b border-line bg-surface text-xs uppercase text-muted">
                    <th scope="col" className="px-4 py-3">{t(lang, "info.prayerTime")}</th>
                    <th scope="col" className="px-4 py-3">{t(lang, "info.time")}</th>
                  </tr>
                </thead>
                <tbody>
                  {parsed.times.map((t) => (
                    <tr key={t.label} className="border-b border-line last:border-0">
                      <td className="px-4 py-3 font-semibold text-ink">{t.label}</td>
                      <td className="px-4 py-3 text-base font-bold text-ink">{t.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PrayerCountdown times={parsed.times} />
            <p className="text-xs text-muted">
              {t(lang, "info.prayerNote")}
            </p>
          </div>
        );
      })()}
            <OfficialLinks
              note={lang === "en" ? "Today's WIB schedule for Belitung Regency from Kemenag data (via MyQuran), with a live countdown to the next prayer." : "Jadwal hari ini WIB Kab. Belitung dari data Kemenag (via MyQuran), lengkap dengan hitung mundur realtime ke salat berikutnya."}
              links={[
                { href: "https://bimasislam.kemenag.go.id/jadwalshalat", label: "Kemenag — Jadwal Salat" },
                { href: "https://myquran.com/jadwal-sholat", label: "MyQuran — Jadwal Sholat" },
              ]}
            />
      {/* ChatHPT Muhammadiyah (permintaan Teguh 19 Des 2026): asisten AI
          resmi Muhammadiyah berbasis Himpunan Putusan Tarjih (diluncurkan
          5 Nov 2026). Bukan mufti digital — disclaimer wajib tampil. */}
      <section aria-label="ChatHPT Muhammadiyah" className="rounded-lg border border-line bg-canvas p-4 shadow-card">
        <h2 className="flex items-center gap-2.5 text-base font-bold text-ink">
          <OfficialIcon href="https://hpt.muhammadiyah.or.id" label="ChatHPT Muhammadiyah" size={32} /> ChatHPT Muhammadiyah
        </h2>
        <p className="mt-1 text-sm text-muted">
          {lang === "en"
            ? "Muhammadiyah's official AI assistant for exploring the Himpunan Putusan Tarjih — ask religious questions and trace Tarjih decisions and fatwas. Browsing the collection is open; asking requires a Muhammadiyah ID/Google account. ChatHPT is not a digital mufti and does not issue fatwas; it helps you find and understand existing references."
            : "Asisten AI resmi Muhammadiyah untuk menelusuri Himpunan Putusan Tarjih — tanya jawab keagamaan serta menelusuri putusan dan fatwa Tarjih. Menjelajahi koleksinya terbuka; untuk bertanya perlu akun Muhammadiyah ID/Google. ChatHPT bukan mufti digital dan tidak menetapkan fatwa; ia membantu menemukan dan memahami rujukan yang sudah ada."}
        </p>
        <a href="https://hpt.muhammadiyah.or.id" target="_blank" rel="noopener noreferrer"
          className="group mt-3 inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent hover:shadow-card active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
          <OfficialIcon href="https://hpt.muhammadiyah.or.id" label="ChatHPT Muhammadiyah" />
          {lang === "en" ? "Open ChatHPT (official site)" : "Buka ChatHPT (situs resmi)"} <ExternalLink className="size-4 text-muted transition group-hover:text-accent" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
