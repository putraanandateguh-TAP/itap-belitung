// S01 Beranda web — tata letak portal (23 Nov 2026): judul ringkas + chip
// cuaca, ubin info cepat berikon bulat, sorotan berfoto + kolom kabar
// terbaru, daftar terpopuler bernomor, kartu info harian, baris kanal yang
// bisa digeser, dan CTA navy-emas. Pola tata letak saja — tanpa logo,
// gambar, ikon, teks, atau kode Satam. Data tetap dari sumber yang sama.
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, BookOpen, Briefcase, ChevronRight, Clock3, CloudSun, Coins, DollarSign, LayoutGrid,
  BarChart3, Landmark, MoonStar, Palmtree, PenLine, Route, Search, ShoppingBasket, Siren, Sunset, TrendingUp, UtensilsCrossed, Waves, type LucideIcon,
} from "lucide-react";
import { getFeaturedCached, getLatestCached, getPopularCached, getChannelTeasersCached, getDailyPricesCached, getMarketRatesCached, listJobsCached } from "@/lib/data";
import { channelLabel } from "@/lib/labels";
import { formatDateLoose, formatRupiah } from "@/lib/format";
import { getDailySnapshotCached } from "@/lib/daily";
import { getWaveCached, sunsetWIB } from "@/lib/sea-sun";
import { formatUpdatedWIB, isCacheStale, parsePrayerPayload, parseWeatherPayload } from "@/lib/daily-parse";
import type { Article, Channel } from "@/lib/types";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { HeroStory, ListItem, RowCard } from "@/components/home-ui";
import { CHANNEL_STYLE, hasPhoto } from "@/lib/channel-style";
import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-url";
import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const CHANNEL_ORDER: Channel[] = ["berita", "kuliner", "wisata", "sejarah", "budaya", "legenda"];

// CATATAN CACHE: halaman ini WAJIB dinamis karena getServerLang() membaca
// cookie bahasa — `export const revalidate` (ISR) TIDAK berlaku di sini
// (sudah dibuktikan: build tetap menandai "/" sebagai ƒ Dynamic). Jadi
// kecepatan dicapai lewat cache DATA 5 menit (unstable_cache di lib/data.ts
// + lib/daily.ts, varian *Cached di bawah) + 1 query teaser kanal, bukan
// ISR. Bahasa per pengunjung tetap benar karena render tetap per-request.
const CHANNEL_KICKER: Record<Channel, string> = {
  berita: "home.kickerBerita",
  kuliner: "home.kickerKuliner",
  wisata: "home.kickerWisata",
  sejarah: "home.kickerSejarah",
  budaya: "home.kickerBudaya",
  legenda: "home.kickerLegenda",
};

/** Jam sekarang di WIB, "HH:MM". */
function nowHHMM(): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" }).format(new Date());
}

function SectionHead({ id, kicker, title, href, linkLabel }: { id: string; kicker?: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {kicker && <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{kicker}</p>}
        <h2 id={id} className="mt-1 text-xl font-bold text-ink">{title}</h2>
      </div>
      {href && linkLabel && (
        <Link href={href} className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-line bg-canvas px-3 text-sm font-semibold text-surface-dark shadow-sm hover:bg-navy-soft focus-visible:outline-2 focus-visible:outline-accent">
          {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function QuickTile({ href, icon: Icon, label, value, tone }: { href: string; icon: LucideIcon; label: string; value: string; tone: string }) {
  return (
    <li>
      <Link href={href} className={`flex h-full min-w-[150px] items-center gap-3 rounded-2xl border px-3 py-2.5 shadow-sm hover:shadow-card focus-visible:outline-2 focus-visible:outline-accent ${tone}`}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-canvas shadow-sm">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-[11px] leading-4 text-muted">{label}</span>
          <span className="block truncate text-sm font-bold text-ink">{value}</span>
        </span>
      </Link>
    </li>
  );
}

function InfoCard({ icon: Icon, title, children, href, linkLabel }: { icon: LucideIcon; title: string; children: React.ReactNode; href: string; linkLabel: string }) {
  return (
    <article className="flex flex-col rounded-3xl border border-line bg-canvas p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-base font-bold text-ink">
        <span className="flex size-8 items-center justify-center rounded-full bg-navy-soft text-surface-dark">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        {title}
      </h3>
      <div className="mt-3 flex-1">{children}</div>
      <Link href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
        {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}

export default async function HomePage() {
  const lang = await getServerLang();
  // allSettled: satu sumber gagal (DB/sumber eksternal) tidak boleh
  // menjatuhkan seluruh beranda jadi halaman eror — kartu terkait saja
  // yang kosong jujur, sisanya tetap tampil.
  const settled = await Promise.allSettled([
    getFeaturedCached(),
    getLatestCached(6),
    getPopularCached(5),
    getDailyPricesCached(),
    getMarketRatesCached(),
    listJobsCached(),
    getDailySnapshotCached("weather"),
    getDailySnapshotCached("prayer"),
    getWaveCached(),
  ]);
  const val = <T,>(i: number, fallback: T): T =>
    settled[i].status === "fulfilled" ? (settled[i].value as T) : fallback;
  const featured = val<Awaited<ReturnType<typeof getFeaturedCached>>>(0, null);
  const latest = val<Awaited<ReturnType<typeof getLatestCached>>>(1, []);
  const popular = val<Awaited<ReturnType<typeof getPopularCached>>>(2, []);
  const prices = val<Awaited<ReturnType<typeof getDailyPricesCached>>>(3, { source: "", source_url: "", market: "", source_date: "", fetched_at: "", items: [] });
  const rates = val<Awaited<ReturnType<typeof getMarketRatesCached>>>(4, { ihsg: { value: 0, change: 0, percent: 0, as_of: "", source: "", fetched_at: "" }, gold: { price_1g: 0, previous: 0, date: "", source: "", fetched_at: "" }, currencies: [], fx_source: "", fx_fetched_at: "" });
  const jobs = val<Awaited<ReturnType<typeof listJobsCached>>>(5, []);
  const weatherSnap = val<Awaited<ReturnType<typeof getDailySnapshotCached>>>(6, null);
  const prayerSnap = val<Awaited<ReturnType<typeof getDailySnapshotCached>>>(7, null);
  const wave = val<Awaited<ReturnType<typeof getWaveCached>>>(8, null);
  const weather = weatherSnap ? parseWeatherPayload(weatherSnap.payload) : null;
  const prayer = prayerSnap ? parsePrayerPayload(prayerSnap.payload) : null;
  const weatherNow = weather?.days[0]?.items[0];
  // perChannel 8 dipertahankan: beranda dedupe antar seksi lalu slice 6,
  // jadi butuh buffer 2 di atas yang tampil (dulu listArticles perPage 8).
  const channelTeasers = await getChannelTeasersCached(CHANNEL_ORDER, 8).catch(() => []);

  // Sorotan: artikel berfoto pertama (featured -> populer -> kanal); tanpa
  // foto sama sekali, pakai featured dengan latar kanal (jujur, tanpa foto karangan).
  const heroPool: Article[] = [...(featured ? [featured] : []), ...popular, ...channelTeasers.flatMap((c) => c.items)];
  const hero = heroPool.find(hasPhoto) ?? featured ?? latest[0] ?? null;

  // Dedupe antar seksi berdasarkan id: satu artikel hanya tampil sekali di
  // beranda (bug 19 Nov 2026). Prioritas: sorotan -> terbaru -> populer -> kanal.
  const seen = new Set<string>();
  const takeUnique = <T extends { id: string }>(list: T[]): T[] =>
    list.filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)));
  if (hero) seen.add(hero.id);
  const latestUnique = takeUnique(latest).slice(0, 5);
  const popularUnique = takeUnique(popular);
  const channelTeasersUnique = channelTeasers
    .map(({ channel, items }) => ({ channel, items: takeUnique(items).slice(0, 6) }))
    .filter((c) => c.items.length > 0);

  // Ubin info cepat
  const now = nowHHMM();
  const fard = prayer?.times.filter((p) => ["Subuh", "Zuhur", "Asar", "Magrib", "Isya"].includes(p.label)) ?? [];
  const nextPrayer = fard.find((p) => p.time > now) ?? fard[0];
  const usd = rates.currencies.find((c) => c.code === "USD")?.sell_erate ?? 0;
  // PIHPS memang H-1: jangan labeli "hari ini" bila tanggal sumbernya bukan
  // hari ini (WIB) — tampilkan tanggal sumbernya di judul kartu.
  const todayWib = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const foodTitle = prices.source_date === todayWib
    ? t(lang, "home.foodPrices")
    : `${lang === "en" ? "Food prices" : "Harga pangan"} · ${lang === "en" ? "source" : "sumber"} ${formatDateLoose(prices.source_date, lang)}`;
  const firstPrice = prices.items[0];

  const base = siteUrl();
  return (
    <div className="flex flex-col gap-10 pb-6 pt-6 md:gap-12">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "iTAP Belitung",
            url: base,
            inLanguage: "id-ID",
            potentialAction: {
              "@type": "SearchAction",
              target: `${base}/cari?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "iTAP Belitung",
            url: base,
            logo: `${base}/icon.png`,
          },
        ]}
      />
      {/* Hero mockup 19 Des 2026: foto wisata Belitung + judul + pencarian */}
      <section aria-labelledby="hero-title" className="rise-in relative overflow-hidden rounded-[28px] shadow-pop">
        <Image src="/images/konten/pantai-tanjung-tinggi.webp" alt="Batu granit raksasa di Pantai Tanjung Tinggi, Belitung" width={1600} height={1000} sizes="(max-width: 768px) 100vw, 1200px" priority className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-surface-dark/90 via-surface-dark/55 to-transparent" />
        <div className="relative px-5 py-10 text-ink-on-dark sm:px-8 md:py-16">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-turquoise">Pulau Belitung <span aria-hidden="true" className="h-0.5 w-10 rounded bg-turquoise" /></p>
          <h1 id="hero-title" className="mt-3 max-w-xl text-4xl font-extrabold leading-[1.05] md:text-5xl">
            Kenali Belitung,<br /><span className="text-turquoise">lebih dekat.</span>
          </h1>
          <p className="mt-3 max-w-md text-base text-white/90">Satu pintu untuk cuaca, wisata, kuliner, cerita, dan informasi Pulau Belitung.</p>
          <form action="/cari" method="get" role="search" className="mt-6 flex max-w-xl items-center gap-2 rounded-full bg-canvas p-1.5 shadow-pop">
            <Search className="ml-3 size-5 shrink-0 text-muted" aria-hidden="true" />
            <label htmlFor="hero-cari" className="sr-only">Cari apa saja tentang Belitung</label>
            <input id="hero-cari" name="q" type="search" placeholder="Cari apa saja tentang Belitung..." className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
            <button type="submit" className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-turquoise px-5 text-sm font-bold text-surface-dark transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
              Jelajahi <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>

      {/* Informasi cepat: 4 kartu pastel, data asli */}
      <section aria-label="Informasi cepat Belitung" className="rise-in">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <li><Link href="/info-harian/cuaca" className="flex h-full items-center gap-3 rounded-3xl bg-turquoise-soft p-4 shadow-sm transition hover:shadow-card active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-accent">
            <CloudSun className="size-9 shrink-0 text-accent" aria-hidden="true" />
            <span><span className="block text-xs font-semibold text-muted">Cuaca · BMKG</span>
            <span className="block text-2xl font-extrabold tabular-nums text-ink">{weatherNow?.temp != null ? `${weatherNow.temp}°C` : "—"}</span>
            <span className="block text-xs text-muted">{weatherNow?.desc ?? "Lihat prakiraan"}</span></span>
          </Link></li>
          <li><Link href="/info-harian/cuaca" className="flex h-full items-center gap-3 rounded-3xl bg-navy-soft p-4 shadow-sm transition hover:shadow-card active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-accent">
            <Waves className="size-9 shrink-0 text-accent" aria-hidden="true" />
            <span><span className="block text-xs font-semibold text-muted">Gelombang laut</span>
            <span className="block text-2xl font-extrabold tabular-nums text-ink">{wave ? `${wave.heightM.toLocaleString("id-ID")} m` : "—"}</span>
            <span className="block text-xs text-muted">{wave ? `${wave.label} · Open-Meteo Marine` : "Data belum tersedia"}</span></span>
          </Link></li>
          <li><Link href="/info-harian/salat" className="flex h-full items-center gap-3 rounded-3xl bg-emerald-50 p-4 shadow-sm transition hover:shadow-card active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-accent">
            <MoonStar className="size-9 shrink-0 text-emerald-700" aria-hidden="true" />
            <span><span className="block text-xs font-semibold text-muted">Jadwal Salat berikutnya</span>
            <span className="block text-2xl font-extrabold tabular-nums text-ink">{nextPrayer ? `${nextPrayer.label} ${nextPrayer.time}` : "—"}</span>
            <span className="block text-xs text-muted">{prayer?.location ?? "Tanjung Pandan"}</span></span>
          </Link></li>
          <li><Link href="/info-harian/salat" className="flex h-full items-center gap-3 rounded-3xl bg-sand-soft p-4 shadow-sm transition hover:shadow-card active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-accent">
            <Sunset className="size-9 shrink-0 text-gold-ink" aria-hidden="true" />
            <span><span className="block text-xs font-semibold text-muted">Matahari Terbenam</span>
            <span className="block text-2xl font-extrabold tabular-nums text-ink">{sunsetWIB()} <span className="text-sm font-bold">WIB</span></span>
            <span className="block text-xs text-muted">Tanjung Pandan · perhitungan astronomi</span></span>
          </Link></li>
        </ul>
        {/* Ubin pintas lain tetap ada, ringkas di bawah kartu utama */}
        <ul className="swipe-row -mx-4 mt-3 gap-3 px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0" aria-label={t(lang, "home.quickInfo")}>
          {firstPrice && (
            <QuickTile href="/harga-pangan" icon={ShoppingBasket} tone="border-orange-200 bg-orange-50 text-orange-700"
              label={firstPrice.commodity} value={`${formatRupiah(firstPrice.price)}/${firstPrice.unit}`} />
          )}
          <QuickTile href="/kurs" icon={DollarSign} tone="border-blue-200 bg-blue-50 text-blue-700"
            label={t(lang, "home.tileUsd")} value={usd ? formatRupiah(usd) : "—"} />
          <QuickTile href="/lowongan" icon={Briefcase} tone="border-violet-200 bg-violet-50 text-violet-700"
            label={t(lang, "home.jobs")} value={t(lang, "home.tileJobsValue", { n: jobs.length })} />
          <QuickTile href="/info-harian/darurat" icon={Siren} tone="border-rose-200 bg-rose-50 text-rose-700"
            label={t(lang, "home.tileEmergency")} value="110 · 113 · 118" />
          <QuickTile href="/info-harian" icon={LayoutGrid} tone="border-line bg-navy-soft text-surface-dark"
            label={t(lang, "home.tileMore")} value={t(lang, "home.tileAllInfo")} />
        </ul>
      </section>

      {/* Jelajahi iTAP: kategori beridentitas visual */}
      <section aria-labelledby="jelajahi-title" className="rise-in">
        <div className="flex items-end justify-between gap-4">
          <h2 id="jelajahi-title" className="flex items-center gap-3 text-2xl font-extrabold text-surface-dark">Jelajahi iTAP <span aria-hidden="true" className="h-0.5 w-10 rounded bg-turquoise" /></h2>
          <p className="hidden text-sm text-muted md:block">Beragam layanan dan informasi Pulau Belitung dalam satu tempat.</p>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-3 lg:grid-cols-6">
          {([
            { href: "/info-harian/cuaca", label: "Cuaca & Gelombang", icon: CloudSun, img: "/images/konten/pantai-tanjung-pendam.webp", tone: "bg-turquoise-soft text-accent" },
            { href: "/kanal/wisata", label: "Wisata", icon: Palmtree, img: "/images/konten/pantai-tanjung-kelayang.webp", tone: "bg-emerald-50 text-emerald-700" },
            { href: "/kanal/kuliner", label: "Kuliner Lokal", icon: UtensilsCrossed, img: "/images/konten/mie-belitung.webp", tone: "bg-orange-50 text-orange-700" },
            { href: "/kanal/sejarah", label: "Cerita Belitong", icon: Landmark, img: "/images/konten/pulau-lengkuas.webp", tone: "bg-rose-50 text-rose-700" },
            { href: "/info-harian/transport", label: "Rencana Trip", icon: Route, img: "/images/konten/pantai-serdang-pantai-burung-mandi.webp", tone: "bg-violet-50 text-violet-700" },
            { href: "/kurs", label: "Data Belitung", icon: BarChart3, img: "/images/konten/geopark-belitong.webp", tone: "bg-blue-50 text-blue-700" },
          ] as const).map((c) => (
            <li key={c.href + c.label}>
              <Link href={c.href} className="group relative block overflow-hidden rounded-3xl shadow-sm transition hover:shadow-card focus-visible:outline-2 focus-visible:outline-accent">
                <Image src={c.img} alt="" width={480} height={360} sizes="(max-width: 1024px) 33vw, 200px" className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105 lg:aspect-[3/4]" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-surface-dark/85 via-transparent to-transparent" />
                <span className={`absolute left-2.5 top-2.5 flex size-8 items-center justify-center rounded-full ${c.tone}`}><c.icon className="size-4" aria-hidden="true" /></span>
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 p-3 text-sm font-bold leading-tight text-ink-on-dark">
                  {c.label}
                  <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-canvas text-surface-dark"><ArrowRight className="size-3.5" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Sorotan berfoto + kabar terbaru */}
      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        {hero && <HeroStory article={hero} />}
        <section aria-labelledby="terbaru-title" className="rounded-[28px] border border-line bg-canvas p-4 shadow-card md:p-5">
          <div className="flex items-center justify-between gap-3 px-2">
            <h2 id="terbaru-title" className="text-[13px] font-bold uppercase tracking-widest text-surface-dark">{t(lang, "home.latestNews")}</h2>
            <Link href="/kanal/berita" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
              {t(lang, "home.allNews")} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-2 flex flex-col divide-y divide-line">
            {latestUnique.map((a) => <ListItem key={a.id} article={a} />)}
          </ul>
        </section>
      </div>

      {/* Terpopuler bernomor + info harian */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="populer-title" className="rounded-[28px] border border-line bg-gradient-to-b from-navy-soft to-canvas p-5 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{t(lang, "home.popularKicker")}</p>
          <h2 id="populer-title" className="mt-1 text-xl font-bold text-ink">{t(lang, "home.mostSought")}</h2>
          <ol className="mt-3 flex flex-col divide-y divide-line">
            {popularUnique.map((a, i) => (
              <li key={a.id} className="flex items-start gap-3 py-3">
                <span aria-hidden="true" className="w-8 shrink-0 text-xl font-bold tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${CHANNEL_STYLE[a.channel].text}`}>{channelLabel(a.channel, lang)}</p>
                  <Link href={`/artikel/${a.slug}`} className="font-semibold leading-snug text-ink hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                    {a.title_id}
                  </Link>
                  <p className="text-xs text-muted">{a.views.toLocaleString("id-ID")} {t(lang, "common.reads")}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="info-title" className="lg:col-span-2">
          <SectionHead id="info-title" kicker={t(lang, "home.infoKicker")} title={t(lang, "home.dailyInfo")} href="/info-harian" linkLabel={t(lang, "common.showMore")} />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {/* Kartu cuaca + salat (M5, A5): dari cache yang sama dengan
                /api/daily/*; tanpa cache tampilkan pesan jujur, bukan angka karangan. */}
            <InfoCard icon={CloudSun} title={t(lang, "home.weather")} href="/info-harian/cuaca" linkLabel={t(lang, "home.viewForecast")}>
              {weather && weatherNow ? (
                <>
                  <p className="text-sm text-muted">
                    {weatherNow.desc} · {weatherNow.temp !== null ? `${weatherNow.temp}°C` : "—"} · {t(lang, "home.rain")} {weatherNow.rainMm !== null ? `${weatherNow.rainMm} mm` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {t(lang, "common.updatedAt")} {formatUpdatedWIB(weatherSnap!.fetched_at)}
                    {isCacheStale(weatherSnap!.fetched_at, weatherSnap!.as_of) ? ` · ${t(lang, "common.stale")}` : ""}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted">{t(lang, "home.weatherUnavailable")}</p>
              )}
            </InfoCard>
            <InfoCard icon={MoonStar} title={t(lang, "home.prayer")} href="/info-harian/salat" linkLabel={t(lang, "home.viewPrayer")}>
              {prayer ? (
                <>
                  <ul className="grid grid-cols-5 gap-1 text-center">
                    {fard.map((p) => (
                      <li key={p.label} className={`rounded-xl px-1 py-1.5 ${nextPrayer?.label === p.label ? "bg-surface-dark text-ink-on-dark" : "bg-surface"}`}>
                        <span className="block text-[11px]">{p.label}</span>
                        <span className="block text-sm font-bold tabular-nums">{p.time}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-muted">
                    {prayer.location} · {prayer.dateLabel} · {t(lang, "common.updatedAt")} {formatUpdatedWIB(prayerSnap!.fetched_at)}
                    {isCacheStale(prayerSnap!.fetched_at, prayerSnap!.as_of) ? ` · ${t(lang, "common.stale")}` : ""}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted">{t(lang, "home.prayerUnavailable")}</p>
              )}
            </InfoCard>
            <InfoCard icon={ShoppingBasket} title={foodTitle} href="/harga-pangan" linkLabel={t(lang, "home.viewAllPrices")}>
              <ul className="flex flex-col gap-1.5 text-sm">
                {prices.items.slice(0, 4).map((it) => (
                  <li key={it.id} className="flex justify-between gap-2">
                    <span className="text-muted">{it.commodity}</span>
                    <span className="font-bold tabular-nums text-ink">{formatRupiah(it.price)}/{it.unit}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">{prices.market} · sumber {formatDateLoose(prices.source_date, lang)}</p>
            </InfoCard>
            <InfoCard icon={TrendingUp} title={t(lang, "home.rates")} href="/kurs" linkLabel={t(lang, "home.viewRates")}>
              <dl className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-surface px-1 py-2"><dt className="text-[11px] text-muted">USD</dt><dd className="text-sm font-bold tabular-nums text-ink">{formatRupiah(usd)}</dd></div>
                <div className="rounded-xl bg-surface px-1 py-2"><dt className="text-[11px] text-muted">IHSG</dt><dd className="text-sm font-bold tabular-nums text-ink">{rates.ihsg.value.toLocaleString("id-ID")}</dd></div>
                <div className="rounded-xl bg-surface px-1 py-2"><dt className="text-[11px] text-muted">{t(lang, "home.goldPerGram")}</dt><dd className="text-sm font-bold tabular-nums text-ink">{formatRupiah(rates.gold.price_1g)}</dd></div>
              </dl>
              <p className="mt-2 text-xs text-muted">IHSG {rates.ihsg.percent}%</p>
            </InfoCard>
            <div className="sm:col-span-2">
              <InfoCard icon={BookOpen} title={t(lang, "home.jobs")} href="/lowongan" linkLabel={t(lang, "home.viewJobs")}>
                <p className="text-sm text-muted">{jobs.length} {t(lang, "home.jobsSummary", { sources: new Set(jobs.map((j) => j.source)).size })}</p>
              </InfoCard>
            </div>
          </div>
        </section>
      </div>

      {/* Baris kanal yang bisa digeser */}
      {channelTeasersUnique.map(({ channel, items }) => (
        <section key={channel} aria-labelledby={`kanal-${channel}`}>
          <SectionHead
            id={`kanal-${channel}`}
            kicker={t(lang, CHANNEL_KICKER[channel])}
            title={channelLabel(channel, lang)}
            href={`/kanal/${channel}`}
            linkLabel={t(lang, "home.allChannel", { channel: channelLabel(channel, lang).toLowerCase() })}
          />
          <ul className="swipe-row -mx-4 mt-4 px-4 pb-2" aria-label={channelLabel(channel, lang)}>
            {items.map((a) => (
              <li key={a.id}><RowCard article={a} /></li>
            ))}
          </ul>
        </section>
      ))}

      {/* CTA kontributor + produk — kartu navy dengan tombol emas */}
      <section aria-labelledby="cta-title" className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-surface-dark via-surface-dark to-accent-dark px-6 py-10 text-ink-on-dark md:px-12">
        <div aria-hidden="true" className="absolute -right-16 -top-16 size-56 rounded-full bg-gold/20 blur-2xl" />
        <p className="text-[11px] font-bold uppercase tracking-widest text-gold">{t(lang, "home.ctaKicker")}</p>
        <h2 id="cta-title" className="mt-2 text-2xl font-bold">{t(lang, "home.ctaTitle")}</h2>
        <p className="mt-2 max-w-xl text-base text-white/85">{t(lang, "home.ctaSub")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/kontributor/tulis" className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-bold text-surface-dark hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
            <PenLine className="size-4" aria-hidden="true" /> {t(lang, "home.startWriting")}
          </Link>
          <Link href="/produk" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/40 px-5 text-sm font-bold text-ink-on-dark hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
            <Coins className="size-4" aria-hidden="true" /> {t(lang, "home.digitalProducts")}
          </Link>
        </div>
      </section>
    </div>
  );
}
