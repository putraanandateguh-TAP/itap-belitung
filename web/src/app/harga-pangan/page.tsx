// Halaman konten iTAP: Harga Pangan Harian — #24 Tabel Harga Pangan.
// Data ASLI dari data/harga-pangan.json situs lama (13 komoditas, Pasar
// Tanjung Pandan, sumber ADAT/Diskominfo). Harga kemarin tidak ada di sumber
// -> kolom perubahan memakai catatan sumber ("Harga tetap / baru").
import type { Metadata } from "next";
import { getDailyPrices } from "@/lib/data";
import { formatDateLoose, formatDateTimeLoose, formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: { canonical: "/harga-pangan" },
  title: "Harga Pangan Harian Belitung",
  description: "Harga pangan harian di Pasar Tanjung Pandan, Belitung — dari ADAT Belitung dan Diskominfo Kab. Belitung.",
};

export default async function HargaPanganPage() {
  const prices = await getDailyPrices();
  const lang = await getServerLang();
  const naik = prices.items.filter((i) => i.status === "naik").length;
  const turun = prices.items.filter((i) => i.status === "turun").length;

  return (
    <div className="flex flex-col gap-8 py-8">
      <header>
        <h1 className="page-title">{t(lang, "food.title")}</h1>
        <p className="page-lead">
          {prices.market}. {t(lang, "food.marketLabel")}: {formatDateLoose(prices.source_date, lang)}. {t(lang, "food.fetchedLabel")}: {formatDateTimeLoose(prices.fetched_at, lang)}.
        </p>
        <p className="mt-1 max-w-[65ch] text-sm text-muted">
          {t(lang, "food.sourceLabel")}: {prices.source}
          {/* Tautan sumber hanya tampil bila URL-nya ada: sebelumnya href=""
              (source_url kosong di jalur DB) sehingga tautan mati. */}
          {prices.source_url ? (
            <>
              .{" "}
              <a href={prices.source_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                {t(lang, "food.viewSource")}
              </a>
            </>
          ) : (
            "."
          )}
        </p>
      </header>

      <div className="flex flex-wrap gap-2" aria-label="Ringkasan perubahan">
        {/* Tanggal sumber tampil menonjol: PIHPS H-1 itu normal, tapi
            pembaca harus bisa melihat umur datanya tanpa menebak. */}
        <Badge tone="info">{t(lang, "food.marketLabel")}: {formatDateLoose(prices.source_date, lang)}</Badge>
        <Badge tone="info">{t(lang, "food.commodities", { count: prices.items.length })}</Badge>
        <Badge tone="rejected">{t(lang, "food.upCount", { count: naik })}</Badge>
        <Badge tone="active">{t(lang, "food.downCount", { count: turun })}</Badge>
        <Badge tone="draft">{t(lang, "food.flatCount", { count: prices.items.length - naik - turun })}</Badge>
      </div>

      <div className="overflow-x-auto rounded-[14px] border border-line bg-canvas" tabIndex={0} role="region" aria-label={t(lang, "food.tableAria")}>
        <table className="data-table">
          <caption className="sr-only">{t(lang, "food.caption")}</caption>
          <thead>
            <tr>
              <th scope="col">{t(lang, "food.commodity")}</th>
              <th scope="col" className="num">{lang === "en" ? "Price (source date above)" : "Harga (tanggal sumber di atas)"}</th>
              <th scope="col">{t(lang, "food.change")}</th>
            </tr>
          </thead>
          <tbody>
            {prices.items.map((it) => (
              <tr key={it.id}>
                <td className="font-semibold text-ink">{it.commodity}</td>
                <td className="num text-base font-bold text-ink">{formatRupiah(it.price)} <span className="text-sm font-normal text-muted">{t(lang, "food.per", { unit: it.unit })}</span></td>
                <td className="text-muted">
                  {it.status === "naik" ? <span className="font-semibold text-danger">{t(lang, "food.up")}</span> : it.status === "turun" ? <span className="font-semibold text-success">{t(lang, "food.down")}</span> : <span>{t(lang, "food.flat")}</span>}
                  {it.change_note ? <span className="block text-xs">{it.change_note}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">
        {t(lang, "food.note")}
      </p>
    </div>
  );
}
