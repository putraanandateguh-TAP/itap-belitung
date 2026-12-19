// Beranda iTAP Belitung — Fase 2 redesign/itap-v2 (19 Des 2026).
// 12 bagian sesuai master prompt: (1) header/nav di site-chrome,
// (2) hero foto Belitung, (3) pencarian, (4) info cepat, (5) Jelajahi
// iTAP, (6) wisata pilihan, (7) kuliner lokal, (8) cerita & sejarah,
// (9) berita terbaru (+ banyak dicari ringkas), (10) data & info daerah,
// (11) produk & layanan digital (+ CTA kontributor), (12) footer di
// site-chrome. Semua angka/artikel dari sumber nyata yang sama dengan
// sebelumnya; bagian tanpa data tampil empty state jujur, bukan karangan.
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Briefcase, ChevronRight, Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Coins, MoonStar, PenLine, Sun,
  Search, ShoppingBasket, Siren, Store, Sunrise, TrendingUp,
  UtensilsCrossed, Waves, type LucideIcon,
} from "lucide-react";
import {
  getFeaturedCached, getLatestCached, getPopularCached, getChannelTeasersCached,
  getDailyPricesCached, getMarketRatesCached, listJobsCached,
  listProductsCached, listServicesCached, getKedaiCached,
} from "@/lib/data";
import { channelLabel } from "@/lib/labels";
import { formatDateLoose, formatPercent, formatRupiah } from "@/lib/format";
import { getDailySnapshotCached } from "@/lib/daily";
import { getWaveCached, sunTimesWIB } from "@/lib/sea-sun";
import { formatUpdatedWIB, isCacheStale, parsePrayerPayload, parseWeatherPayload, pickWeatherNow, weatherConditionNote } from "@/lib/daily-parse";
import type { Article, Channel } from "@/lib/types";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { HeroStory, ListItem, RowCard } from "@/components/home-ui";
import { CHANNEL_STYLE, hasPhoto } from "@/lib/channel-style";
import { HUBS } from "@/lib/hubs";
import { HUB_ICONS } from "@/components/hub-ui";
import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-url";
import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Kanal yang tampil sebagai baris kartu. Berita tampil di bagian 9
// (daftar terbaru), jadi tidak ikut baris supaya tidak dobel.
const ROW_CHANNELS: Channel[] = ["wisata", "kuliner", "sejarah", "budaya", "legenda"];

// CATATAN CACHE: halaman ini WAJIB dinamis karena getServerLang() membaca
// cookie bahasa — `export const revalidate` (ISR) TIDAK berlaku di sini
// (sudah dibuktikan: build tetap menandai "/" sebagai ƒ Dynamic). Jadi
// kecepatan dicapai lewat cache DATA 15 menit (unstable_cache di
// lib/data.ts + lib/daily.ts, varian *Cached di bawah), bukan ISR.
// Bahasa per pengunjung tetap benar karena render tetap per-request.

/** Jam sekarang di WIB, "HH:MM". */
function nowHHMM(): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" }).format(new Date());
}

function SectionHead({ id, kicker, title, href, linkLabel }: { id: string; kicker?: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        {kicker && <p className="text-[11px] font-bold uppercase tracking-widest text-coral-ink">{kicker}</p>}
        <h2 id={id} className="mt-1 flex items-center gap-3 text-2xl font-extrabold text-surface-dark">
          {title}
          <span aria-hidden="true" className="hidden h-0.5 w-10 shrink-0 rounded bg-turquoise sm:block" />
        </h2>
      </div>
      {href && linkLabel && (
        <Link href={href} className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full border border-line md:h-10 bg-canvas px-3.5 text-sm font-semibold text-surface-dark shadow-sm transition hover:bg-navy-soft active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
          {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/** Empty state jujur untuk bagian tanpa data nyata. */
function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 rounded-card border border-dashed border-line bg-canvas px-5 py-8 text-center text-sm text-muted">
      {children}
    </p>
  );
}

/** Baris kartu artikel yang bisa digeser (wisata/kuliner/cerita). */
function ChannelRow({ id, kicker, title, href, linkLabel, items, emptyText }: {
  id: string; kicker: string; title: string; href: string;
  linkLabel: string; items: Article[]; emptyText: string;
}) {
  return (
    <section aria-labelledby={id}>
      <SectionHead id={id} kicker={kicker} title={title} href={href} linkLabel={linkLabel} />
      {items.length > 0 ? (
        <div className="relative">
          <ul className="swipe-row -mx-4 mt-4 px-4 pb-2" aria-label={title}>
            {items.map((a) => (
              <li key={a.id}><RowCard article={a} /></li>
            ))}
          </ul>
          {items.length > 1 && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -right-4 flex w-12 items-center justify-end bg-gradient-to-l from-page to-transparent pr-1 lg:hidden">
              <span className="flex size-7 items-center justify-center rounded-full border border-line bg-canvas/95 shadow-sm">
                <ChevronRight className="size-4 animate-pulse text-accent motion-reduce:animate-none" />
              </span>
            </span>
          )}
        </div>
      ) : (
        <EmptyNote>{emptyText}</EmptyNote>
      )}
    </section>
  );
}

function QuickCard({ href, icon: Icon, label, value, note, tone, iconTone }: {
  href: string; icon: LucideIcon; label: string; value: string; note: string;
  tone: string; iconTone: string;
}) {
  return (
    <li className="min-w-0">
      <Link href={href} className={`flex h-full items-center gap-2.5 rounded-card p-3.5 shadow-sm sm:gap-3 sm:p-4 transition hover:shadow-card active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-accent ${tone}`}>
        <Icon className={`size-7 shrink-0 sm:size-9 ${iconTone}`} aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-xs font-semibold leading-snug text-muted">{label}</span>
          <span className="block break-words text-lg font-extrabold leading-tight tabular-nums text-ink sm:text-2xl">{value}</span>
          <span className="block text-xs leading-snug text-muted">{note}</span>
        </span>
      </Link>
    </li>
  );
}

function InfoCard({ icon: Icon, title, children, href, linkLabel }: { icon: LucideIcon; title: string; children: React.ReactNode; href: string; linkLabel: string }) {
  return (
    <article className="flex min-w-0 flex-col rounded-card border border-line bg-canvas p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-base font-bold text-ink">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-turquoise-soft text-turquoise-ink">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">{title}</span>
      </h3>
      <div className="mt-3 flex-1">{children}</div>
      <Link href={href} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent md:min-h-0 md:mt-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent">
        {linkLabel} <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}

export default async function HomePage() {
  const lang = await getServerLang();
  // allSettled: satu sumber gagal (DB/sumber eksternal) tidak boleh
  // menjatuhkan seluruh beranda jadi halaman eror — bagian terkait saja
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
    listProductsCached(),
    listServicesCached(),
    getKedaiCached(),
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
  const products = val<Awaited<ReturnType<typeof listProductsCached>>>(9, []);
  const services = val<Awaited<ReturnType<typeof listServicesCached>>>(10, []);
  const kedai = val<Awaited<ReturnType<typeof getKedaiCached>> | null>(11, null);
  const weather = weatherSnap ? parseWeatherPayload(weatherSnap.payload) : null;
  const prayer = prayerSnap ? parsePrayerPayload(prayerSnap.payload) : null;
  // perChannel 8: beranda dedupe antar bagian lalu slice 6, butuh buffer.
  const channelTeasers = await getChannelTeasersCached(ROW_CHANNELS, 8).catch(() => []);
  const teaserOf = (c: Channel) => channelTeasers.find((x) => x.channel === c)?.items ?? [];

  // Sorotan berita: artikel berfoto pertama (featured -> populer -> kanal);
  // tanpa foto sama sekali pakai featured/latest apa adanya (tanpa foto karangan).
  const heroPool: Article[] = [...(featured ? [featured] : []), ...popular, ...channelTeasers.flatMap((c) => c.items)];
  const hero = heroPool.find(hasPhoto) ?? featured ?? latest[0] ?? null;

  // Dedupe antar bagian berdasarkan id: satu artikel hanya tampil sekali
  // di beranda (bug 19 Nov 2026). Prioritas: sorotan -> berita terbaru ->
  // wisata -> kuliner -> cerita -> banyak dicari.
  const seen = new Set<string>();
  const takeUnique = <T extends { id: string }>(list: T[]): T[] =>
    list.filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)));
  if (hero) seen.add(hero.id);
  const latestUnique = takeUnique(latest).slice(0, 4);
  const wisataItems = takeUnique(teaserOf("wisata")).slice(0, 6);
  const kulinerItems = takeUnique(teaserOf("kuliner")).slice(0, 6);
  const ceritaItems = takeUnique([
    ...teaserOf("sejarah"), ...teaserOf("budaya"), ...teaserOf("legenda"),
  ]).slice(0, 6);
  const popularUnique = takeUnique(popular).slice(0, 3);

  const now = nowHHMM();
  const fard = prayer?.times.filter((p) => ["Subuh", "Zuhur", "Asar", "Magrib", "Isya"].includes(p.label)) ?? [];
  const nextPrayer = fard.find((p) => p.time > now) ?? fard[0];
  const usd = rates.currencies.find((c) => c.code === "USD")?.sell_erate ?? 0;
  const sun = sunTimesWIB();
  // PIHPS memang H-1: jangan labeli "hari ini" bila tanggal sumbernya bukan
  // hari ini (WIB) — tampilkan tanggal sumbernya di judul kartu.
  const todayWib = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  // Cuaca jam sekarang (bukan item pertama hari) + ikon sesuai kondisi BMKG.
  const weatherNow = pickWeatherNow(weather, now, todayWib);
  const weatherDesc = (weatherNow?.desc ?? "").toLowerCase();
  const WeatherIcon = /petir/.test(weatherDesc) ? CloudLightning
    : /hujan|gerimis/.test(weatherDesc) || (weatherNow?.rainMm ?? 0) > 0 ? CloudRain
    : /kabut|asap/.test(weatherDesc) ? CloudFog
    : /cerah berawan/.test(weatherDesc) ? CloudSun
    : /cerah/.test(weatherDesc) ? Sun
    : /berawan|mendung/.test(weatherDesc) ? Cloud
    : CloudSun;
  const foodTitle = prices.source_date === todayWib
    ? t(lang, "home.foodPrices")
    : `${lang === "en" ? "Food prices" : "Harga pangan"} · ${lang === "en" ? "source" : "sumber"} ${formatDateLoose(prices.source_date, lang)}`;

  const base = siteUrl();
  return (
    <div className="flex min-w-0 flex-col gap-10 pb-6 pt-6 md:gap-14 [&>*]:min-w-0">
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

      {/* (2) Hero foto Belitung + (3) pencarian */}
      <div className="rise-in">
        <section aria-labelledby="hero-title" className="relative overflow-hidden rounded-card shadow-pop">
          <Image src="/images/konten/pantai-tanjung-tinggi.webp" alt="Batu granit raksasa di Pantai Tanjung Tinggi, Belitung" width={1600} height={1000} sizes="(max-width: 768px) 100vw, 1200px" priority className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-surface-dark/90 via-surface-dark/55 to-transparent" />
          <div className="relative px-5 pb-16 pt-10 text-ink-on-dark sm:px-8 md:pb-20 md:pt-16">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-turquoise">
              {t(lang, "home.heroPlace")} <span aria-hidden="true" className="h-0.5 w-10 rounded bg-turquoise" />
            </p>
            <h1 id="hero-title" className="mt-3 max-w-xl text-4xl font-extrabold leading-[1.05] md:text-5xl">
              {t(lang, "home.heroHeadline")}<br /><span className="text-turquoise">{t(lang, "home.heroHeadlineAccent")}</span>
            </h1>
            <p className="mt-3 max-w-md text-base font-semibold text-white/95">{t(lang, "home.tagline")}.</p>
            <p className="mt-1 max-w-md text-sm text-white/85">{t(lang, "home.exploreSub")}</p>
          </div>
        </section>

        {/* Pencarian: kartu menimpa bawah hero, tetap di dalam lebar layar */}
        <section aria-label={t(lang, "common.search")} className="relative z-10 mx-3 -mt-10 rounded-card border border-line bg-canvas p-3 shadow-pop sm:mx-6 sm:p-4">
          <form action="/cari" method="get" role="search" className="flex items-center gap-2">
            <Search className="ml-1 hidden size-5 shrink-0 text-muted min-[400px]:block sm:ml-2" aria-hidden="true" />
            <label htmlFor="hero-cari" className="sr-only">{t(lang, "home.searchPlaceholder")}</label>
            <input id="hero-cari" name="q" type="search" placeholder={t(lang, "home.searchPlaceholder")} className="h-11 min-w-0 flex-1 bg-transparent px-1 text-base text-ink outline-none placeholder:text-muted" />
            <button type="submit" className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-turquoise px-4 text-sm font-bold text-surface-dark transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent sm:px-5">
              {t(lang, "home.searchButton")} <ArrowRight className="hidden size-4 sm:block" aria-hidden="true" />
            </button>
          </form>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label={t(lang, "home.exploreTitle")}>
            {([
              { href: "/kanal/wisata", label: channelLabel("wisata", lang) },
              { href: "/kanal/kuliner", label: channelLabel("kuliner", lang) },
              { href: "/info-harian/cuaca", label: t(lang, "home.weather") },
              { href: "/harga-pangan", label: t(lang, "nav.foodPrices") },
              { href: "/lowongan", label: t(lang, "home.jobs") },
            ] as const).map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="inline-flex h-11 items-center rounded-full bg-sand-soft px-3.5 text-sm font-semibold md:h-9 text-surface-dark transition hover:bg-sand active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* (4) Info cepat: cuaca BMKG, gelombang Open-Meteo Marine,
          salat berikutnya, matahari terbit–terbenam (astronomi). */}
      <section aria-labelledby="info-cepat-title" className="rise-in">
        <h2 id="info-cepat-title" className="sr-only">{t(lang, "home.quickTitle")}</h2>
        <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <QuickCard
            href="/info-harian/cuaca" icon={WeatherIcon} tone="bg-turquoise-soft" iconTone="text-turquoise-ink"
            label={`${lang === "en" ? "Weather" : "Cuaca"} · BMKG${weatherNow ? ` · ${weatherNow.time} WIB` : ""}`}
            value={weatherNow?.temp != null ? `${weatherNow.temp}°C` : "—"}
            note={weatherNow ? weatherConditionNote(weatherNow, lang) : t(lang, "home.viewForecast")}
          />
          <QuickCard
            href="/info-harian/cuaca" icon={Waves} tone="bg-navy-soft" iconTone="text-surface-dark"
            label={t(lang, "home.wave")}
            value={wave ? `${wave.heightM.toLocaleString("id-ID")} m` : "—"}
            note={wave ? `${wave.label} · Open-Meteo Marine ${wave.timeLabel}` : t(lang, "home.waveUnavailable")}
          />
          <QuickCard
            href="/info-harian/salat" icon={MoonStar} tone="bg-sand-soft" iconTone="text-coral-ink"
            label={t(lang, "home.nextPrayer")}
            value={nextPrayer ? `${nextPrayer.label} ${nextPrayer.time}` : "—"}
            note={prayer?.location ?? "Tanjung Pandan"}
          />
          <QuickCard
            href="/info-harian/salat" icon={Sunrise} tone="bg-coral-soft" iconTone="text-coral-ink"
            label={t(lang, "home.sunTimes")}
            value={`${sun.sunrise}–${sun.sunset}`}
            note={`${t(lang, "home.sunNote")} · WIB`}
          />
        </ul>
        {(weatherSnap || prayerSnap) && (
          <p className="mt-2 break-words text-xs leading-relaxed text-muted">
            {weatherSnap && `${lang === "en" ? "Weather" : "Cuaca"} ${t(lang, "common.updatedAt")} ${formatUpdatedWIB(weatherSnap.fetched_at)}${isCacheStale(weatherSnap.fetched_at, weatherSnap.as_of) ? ` · ${t(lang, "common.stale")}` : ""}`}
            {weatherSnap && prayerSnap && " · "}
            {prayerSnap && `${lang === "en" ? "Prayer" : "Salat"} ${t(lang, "common.updatedAt")} ${formatUpdatedWIB(prayerSnap.fetched_at)}${isCacheStale(prayerSnap.fetched_at, prayerSnap.as_of) ? ` · ${t(lang, "common.stale")}` : ""}`}
          </p>
        )}
      </section>

      {/* (5) Jelajahi iTAP */}
      <section aria-labelledby="jelajahi-title" className="rise-in">
        <div className="flex items-end justify-between gap-4">
          <h2 id="jelajahi-title" className="flex items-center gap-3 text-2xl font-extrabold text-surface-dark">
            {t(lang, "home.exploreTitle")} <span aria-hidden="true" className="h-0.5 w-10 rounded bg-turquoise" />
          </h2>
          <p className="hidden text-sm text-muted md:block">{t(lang, "home.exploreSub")}</p>
        </div>
        {/* 6 kelompok terpadu (19 Des 2026): klik satu kartu, semua hal
            terkait ada di tab hub-nya. Label tidak boleh overlap ikon /
            pecah kata: 2 kolom di HP kecil, teks ringkas, ikon di atas,
            label di bawah dengan ruang untuk panah. */}
        <ul className="mt-4 grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 lg:grid-cols-6">
          {HUBS.map((h) => {
            const Icon = HUB_ICONS[h.icon];
            return (
              <li key={h.slug} className="min-w-0">
                <Link href={`/jelajah/${h.slug}`} className="group relative block overflow-hidden rounded-card shadow-sm transition hover:shadow-card focus-visible:outline-2 focus-visible:outline-accent">
                  <Image src={h.img} alt="" width={480} height={360} sizes="(max-width: 560px) 50vw, (max-width: 1024px) 33vw, 200px" className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105 lg:aspect-[3/4]" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-surface-dark/90 via-surface-dark/20 to-transparent" />
                  <span className={`absolute left-2.5 top-2.5 flex size-8 items-center justify-center rounded-full ${h.tone}`}><Icon className="size-4" aria-hidden="true" /></span>
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-1.5 p-3">
                    <span className="min-w-0 text-sm font-bold leading-snug text-ink-on-dark [text-shadow:0_1px_8px_rgba(8,44,80,0.85)]">
                      {lang === "en" ? h.labelEn : h.label}
                    </span>
                    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-canvas text-surface-dark"><ArrowRight className="size-3.5" /></span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* (6) Wisata pilihan */}
      <ChannelRow
        id="wisata-title" kicker={t(lang, "home.kickerWisata")}
        title={t(lang, "home.wisataTitle")} href="/kanal/wisata"
        linkLabel={t(lang, "home.allChannel", { channel: channelLabel("wisata", lang).toLowerCase() })}
        items={wisataItems} emptyText={t(lang, "home.emptyChannel")}
      />

      {/* (7) Kuliner lokal */}
      <ChannelRow
        id="kuliner-title" kicker={t(lang, "home.kickerKuliner")}
        title={t(lang, "home.kulinerTitle")} href="/kanal/kuliner"
        linkLabel={t(lang, "home.allChannel", { channel: channelLabel("kuliner", lang).toLowerCase() })}
        items={kulinerItems} emptyText={t(lang, "home.emptyChannel")}
      />

      {/* (8) Cerita & sejarah (sejarah + budaya + legenda) */}
      <ChannelRow
        id="cerita-title" kicker={t(lang, "home.ceritaKicker")}
        title={t(lang, "home.ceritaTitle")} href="/kanal/sejarah"
        linkLabel={t(lang, "home.allChannel", { channel: channelLabel("sejarah", lang).toLowerCase() })}
        items={ceritaItems} emptyText={t(lang, "home.emptyChannel")}
      />

      {/* (9) Berita terbaru + banyak dicari ringkas */}
      <section aria-labelledby="berita-title">
        <SectionHead
          id="berita-title" kicker={t(lang, "home.kickerBerita")}
          title={t(lang, "home.beritaTitle")} href="/kanal/berita"
          linkLabel={t(lang, "home.allNews")}
        />
        {hero || latestUnique.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1.65fr_1fr]">
            {hero && <HeroStory article={hero} />}
            <div className="rounded-card border border-line bg-canvas p-4 shadow-card md:p-5">
              <h3 className="px-2 text-[13px] font-bold uppercase tracking-widest text-surface-dark">{t(lang, "home.latestNews")}</h3>
              {latestUnique.length > 0 ? (
                <ul className="mt-2 flex flex-col divide-y divide-line">
                  {latestUnique.map((a) => <ListItem key={a.id} article={a} />)}
                </ul>
              ) : (
                <p className="px-2 py-4 text-sm text-muted">{t(lang, "home.emptyChannel")}</p>
              )}
              {popularUnique.length > 0 && (
                <>
                  <h3 className="mt-4 px-2 text-[13px] font-bold uppercase tracking-widest text-surface-dark">{t(lang, "home.mostSought")}</h3>
                  <ol className="mt-1 flex flex-col divide-y divide-line">
                    {popularUnique.map((a, i) => (
                      <li key={a.id} className="flex items-start gap-3 px-2 py-2.5">
                        <span aria-hidden="true" className="w-7 shrink-0 text-lg font-extrabold tabular-nums text-turquoise-ink">{String(i + 1).padStart(2, "0")}</span>
                        <div className="min-w-0">
                          <p className={`text-[11px] font-bold uppercase tracking-widest ${CHANNEL_STYLE[a.channel].text}`}>{channelLabel(a.channel, lang)}</p>
                          <Link href={`/artikel/${a.slug}`} className="line-clamp-2 font-semibold leading-snug text-ink hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                            {a.title_id}
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </div>
        ) : (
          <EmptyNote>{t(lang, "home.emptyChannel")}</EmptyNote>
        )}
      </section>

      {/* (10) Data & info daerah */}
      <section aria-labelledby="data-title">
        <SectionHead
          id="data-title" kicker={t(lang, "home.dataKicker")}
          title={t(lang, "home.dataTitle")} href="/info-harian"
          linkLabel={t(lang, "common.showMore")}
        />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <InfoCard icon={ShoppingBasket} title={foodTitle} href="/harga-pangan" linkLabel={t(lang, "home.viewAllPrices")}>
            {prices.items.length > 0 ? (
              <>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {prices.items.slice(0, 4).map((it) => (
                    <li key={it.id} className="flex justify-between gap-2">
                      <span className="min-w-0 truncate text-muted">{it.commodity}</span>
                      <span className="shrink-0 font-bold tabular-nums text-ink">{formatRupiah(it.price)}/{it.unit}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-muted">{prices.market} · {lang === "en" ? "source" : "sumber"} {formatDateLoose(prices.source_date, lang)}</p>
              </>
            ) : (
              <p className="text-sm text-muted">{t(lang, "home.emptyData")}</p>
            )}
          </InfoCard>
          <InfoCard icon={TrendingUp} title={t(lang, "home.rates")} href="/kurs" linkLabel={t(lang, "home.viewRates")}>
            {usd > 0 || rates.ihsg.value > 0 || rates.gold.price_1g > 0 ? (
              <>
                <dl className="grid grid-cols-3 gap-2 text-center">
                  <div className="min-w-0 rounded-xl bg-surface px-1 py-2"><dt className="text-[11px] text-muted">USD</dt><dd className="truncate text-sm font-bold tabular-nums text-ink">{usd ? formatRupiah(usd) : "—"}</dd></div>
                  <div className="min-w-0 rounded-xl bg-surface px-1 py-2"><dt className="text-[11px] text-muted">IHSG</dt><dd className="truncate text-sm font-bold tabular-nums text-ink">{rates.ihsg.value ? rates.ihsg.value.toLocaleString("id-ID") : "—"}</dd></div>
                  <div className="min-w-0 rounded-xl bg-surface px-1 py-2"><dt className="text-[11px] text-muted">{t(lang, "home.goldPerGram")}</dt><dd className="truncate text-sm font-bold tabular-nums text-ink">{rates.gold.price_1g ? formatRupiah(rates.gold.price_1g) : "—"}</dd></div>
                </dl>
                {rates.ihsg.value > 0 && <p className="mt-2 text-xs text-muted">IHSG <span className={rates.ihsg.percent < 0 ? "font-semibold text-danger" : "font-semibold text-success"}>{formatPercent(rates.ihsg.percent, lang)}</span></p>}
              </>
            ) : (
              <p className="text-sm text-muted">{t(lang, "home.emptyData")}</p>
            )}
          </InfoCard>
          <InfoCard icon={Briefcase} title={t(lang, "home.jobs")} href="/lowongan" linkLabel={t(lang, "home.viewJobs")}>
            {jobs.length > 0 ? (
              <>
                <p className="text-sm text-muted">
                  <span className="text-xl font-extrabold tabular-nums text-ink">{jobs.length}</span>{" "}
                  {t(lang, "home.jobsSummary", { sources: new Set(jobs.map((j) => j.source)).size })}
                </p>
                <ul className="mt-2 flex flex-col gap-1 text-sm">
                  {jobs.slice(0, 3).map((j) => (
                    <li key={j.id} className="truncate font-medium text-ink">{j.title}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm text-muted">{t(lang, "home.emptyData")}</p>
            )}
          </InfoCard>
          <InfoCard icon={Siren} title={t(lang, "home.tileEmergency")} href="/info-harian/darurat" linkLabel={t(lang, "home.tileAllInfo")}>
            <p className="text-xl font-extrabold tabular-nums text-ink">110 · 113 · 119</p>
            <p className="mt-1 text-sm text-muted">
              {lang === "en"
                ? "Police, fire, and ambulance — plus daily info links."
                : "Polisi, pemadam, dan ambulans — plus tautan info harian lainnya."}
            </p>
          </InfoCard>
        </div>
      </section>

      {/* (11) Produk & layanan digital + CTA kontributor */}
      <section aria-labelledby="produk-title" className="relative overflow-hidden rounded-card bg-surface-dark px-5 py-8 text-ink-on-dark shadow-pop md:px-8">
        <div aria-hidden="true" className="absolute -right-16 -top-16 size-56 rounded-full bg-turquoise/20 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-20 -left-10 size-48 rounded-full bg-coral/20 blur-2xl" />
        <div className="relative">
          <p className="text-[11px] font-bold uppercase tracking-widest text-turquoise">{t(lang, "home.produkKicker")}</p>
          <h2 id="produk-title" className="mt-1 text-2xl font-extrabold">{t(lang, "home.produkTitle")}</h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-card border border-white/10 bg-white/5 p-5">
              <h3 className="flex items-center gap-2 font-bold">
                <Coins className="size-5 text-turquoise" aria-hidden="true" /> {t(lang, "home.digitalProducts")}
              </h3>
              {products.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-2.5 text-sm">
                  {products.slice(0, 3).map((p) => (
                    <li key={p.id} className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-white/90">{p.name}</span>
                      <span className="shrink-0 font-bold tabular-nums text-turquoise">{formatRupiah(p.price)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted-on-dark">{t(lang, "home.emptyProduk")}</p>
              )}
              <Link href="/produk" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-turquoise hover:underline focus-visible:outline-2 focus-visible:outline-turquoise">
                {t(lang, "home.viewProducts")} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-card border border-white/10 bg-white/5 p-5">
              <h3 className="flex items-center gap-2 font-bold">
                <Store className="size-5 text-turquoise" aria-hidden="true" /> {t(lang, "home.services")}
              </h3>
              {services.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-2.5 text-sm">
                  {services.slice(0, 3).map((s) => (
                    <li key={s.id} className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-white/90">{s.name}</span>
                      {s.price_from > 0 && (
                        <span className="shrink-0 font-bold tabular-nums text-turquoise">
                          {lang === "en" ? "from" : "mulai"} {formatRupiah(s.price_from)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted-on-dark">{t(lang, "home.emptyProduk")}</p>
              )}
              <Link href="/jasa" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-turquoise hover:underline focus-visible:outline-2 focus-visible:outline-turquoise">
                {t(lang, "home.viewServices")} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-card border border-white/10 bg-white/5 p-5">
              <h3 className="flex items-center gap-2 font-bold">
                <UtensilsCrossed className="size-5 text-coral" aria-hidden="true" /> {kedai?.name ?? (lang === "en" ? "iTAP Kedai" : "Kedai iTAP")}
              </h3>
              {kedai ? (
                <div className="mt-3 text-sm text-white/90">
                  <p>{kedai.hours}</p>
                  <p className="mt-1 text-muted-on-dark">{kedai.address}</p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-on-dark">{t(lang, "home.emptyProduk")}</p>
              )}
              <Link href="/kedai" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-turquoise hover:underline focus-visible:outline-2 focus-visible:outline-turquoise">
                {t(lang, "home.viewKedai")} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/10 pt-6">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-widest text-coral">{t(lang, "home.ctaKicker")}</p>
              <p className="mt-1 font-bold">{t(lang, "home.ctaTitle")}</p>
              <p className="mt-0.5 max-w-xl text-sm text-white/85">{t(lang, "home.ctaSub")}</p>
            </div>
            <Link href="/kontributor/tulis" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-coral px-5 text-sm font-bold text-surface-dark transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral">
              <PenLine className="size-4" aria-hidden="true" /> {t(lang, "home.startWriting")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
