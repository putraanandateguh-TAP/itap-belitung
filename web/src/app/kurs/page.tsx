// Halaman konten iTAP: Kurs, IHSG & Emas — #26 Kartu Kurs & Pasar.
// Data ASLI dari data/keuangan.json situs lama (BCA e-Rate/TT/Bank Notes,
// IHSG Yahoo Finance tertunda, emas Antam 1 gram 17 Nov 2026).
import type { Metadata } from "next";
import { getMarketRates } from "@/lib/data";
import { formatDateLoose, formatDateTimeLoose, formatNumber, formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: { canonical: "/kurs" },
  title: "Kurs, IHSG & Emas",
  description: "Kurs rupiah terhadap dolar dan mata uang lain, IHSG, dan harga emas — data terakhir dari sumber publik, sumbernya dicantumkan di halaman.",
};

export default async function KursPage() {
  const rates = await getMarketRates();
  const lang = await getServerLang();
  const usd = rates.currencies.find((c) => c.code === "USD");
  // Label mengikuti jalur data yang benar-benar dipakai: jalur DB adalah
  // kurs tengah Yahoo + proksi COMEX, BUKAN e-Rate BCA / emas Antam.
  const isDb = rates.source_kind === "db";
  const usdTitle = isDb
    ? (lang === "en" ? "US Dollar (Yahoo mid-market)" : "Dolar AS (kurs tengah Yahoo Finance)")
    : t(lang, "rates.usdTitle");
  const goldTitle = isDb
    ? (lang === "en" ? "Gold (COMEX GC=F proxy, per gram)" : "Emas (proksi COMEX GC=F, per gram)")
    : t(lang, "rates.goldTitle");
  const tableTitle = isDb
    ? (lang === "en" ? "Currency rates (Yahoo mid-market)" : "Kurs mata uang (kurs tengah Yahoo Finance)")
    : t(lang, "rates.tableTitle");

  return (
    <div className="flex flex-col gap-8 py-10 md:py-12">
      <header>
        <p className="kicker">Info harian</p>
        <h1 className="page-title mt-2">{t(lang, "rates.title")}</h1>
        <p className="page-lead">{t(lang, "rates.lastUpdated")}: {formatDateTimeLoose(rates.fx_fetched_at, lang)}. {t(lang, "rates.notAdvice")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="card p-5 md:p-6">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted">{usdTitle}</h2>
          <p className="stat-value mt-2">{usd ? formatRupiah(usd.sell_erate) : "—"}</p>
          <p className="text-sm text-muted">{isDb ? (lang === "en" ? "Mid-market rate, not a bank buy/sell rate." : "Kurs tengah pasar, bukan kurs beli/jual bank.") : <>{t(lang, "rates.buy")} {usd ? formatRupiah(usd.buy_erate) : "—"} · {t(lang, "rates.sell")} {usd ? formatRupiah(usd.sell_erate) : "—"}</>}</p>
        </article>
        <article className="card p-5 md:p-6">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted">IHSG</h2>
          <p className="stat-value mt-2">{formatNumber(rates.ihsg.value)}</p>
          <p className="text-sm">
            <span className={rates.ihsg.change < 0 ? "font-semibold text-danger" : "font-semibold text-success"}>
              {rates.ihsg.change < 0 ? "↓" : "↑"} {formatNumber(rates.ihsg.change)} ({rates.ihsg.percent}%)
            </span>{" "}
            <span className="text-muted">· {formatDateLoose(rates.ihsg.as_of, lang)}</span>
          </p>
          <p className="mt-1 text-xs text-muted">{rates.ihsg.source}</p>
        </article>
        <article className="card p-5 md:p-6">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted">{goldTitle}</h2>
          <p className="stat-value mt-2">{formatRupiah(rates.gold.price_1g)}</p>
          <p className="text-sm">
            <span className={rates.gold.price_1g < rates.gold.previous ? "font-semibold text-danger" : "font-semibold text-success"}>
              {rates.gold.price_1g < rates.gold.previous ? `↓ ${t(lang, "rates.down")}` : `↑ ${t(lang, "rates.up")}`} {formatRupiah(Math.abs(rates.gold.price_1g - rates.gold.previous))}
            </span>{" "}
            <span className="text-muted">{t(lang, "rates.from")} {formatRupiah(rates.gold.previous)} · {formatDateLoose(rates.gold.date, lang)}</span>
          </p>
          <p className="mt-1 text-xs text-muted">{rates.gold.source}</p>
        </article>
      </div>

      <section aria-labelledby="kurs-table">
        <h2 id="kurs-table" className="text-[22px] font-bold leading-7 text-surface-dark">{tableTitle}</h2>
        <p className="mt-1 text-sm text-muted">{rates.fx_source} · {t(lang, "food.fetchedLabel")}: {formatDateTimeLoose(rates.fx_fetched_at, lang)}</p>
        <div className="card mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={t(lang, "rates.tableAria")}>
          <table className="data-table w-full text-left text-sm">
            <caption className="sr-only">{t(lang, "rates.caption")}</caption>
            <thead>
              <tr>
                <th scope="col" className="text-right">{t(lang, "rates.currency")}</th>
                {isDb ? (
                  <th scope="col" className="text-right">{lang === "en" ? "Mid-market rate" : "Kurs tengah"}</th>
                ) : (
                  <>
                    <th scope="col" className="text-right">{t(lang, "rates.erateBuy")}</th>
                    <th scope="col" className="text-right">{t(lang, "rates.erateSell")}</th>
                    <th scope="col" className="px-4 py-3">{t(lang, "rates.ttBuy")}</th>
                    <th scope="col" className="px-4 py-3">{t(lang, "rates.ttSell")}</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rates.currencies.map((c) => (
                <tr key={c.code}>
                  <td className="font-bold text-surface-dark">{c.code}</td>
                  {isDb ? (
                    <td className="text-right font-medium text-ink">{formatRupiah(c.sell_erate)}</td>
                  ) : (
                    <>
                      <td className="text-right font-medium text-ink">{formatRupiah(c.buy_erate)}</td>
                      <td className="text-right font-medium text-ink">{formatRupiah(c.sell_erate)}</td>
                      <td className="text-right font-medium text-ink">{formatRupiah(c.buy_tt)}</td>
                      <td className="text-right font-medium text-ink">{formatRupiah(c.sell_tt)}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">
          {t(lang, "rates.note")}
        </p>
      </section>
    </div>
  );
}
