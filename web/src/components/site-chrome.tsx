// #06 Header Web + footer + navigasi bawah — komponen chrome situs.
// Tata letak 23 Nov 2026 (pola portal ala Satam, BUKAN aset/teks Satam):
// strip info navy di atas, baris logo + tombol bulat, baris kanal berbentuk
// pil yang bisa digeser, dan navigasi bawah mengambang di HP. Logo, warna
// navy-emas, dan semua teks milik iTAP.
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot, CalendarDays, ChevronLeft, ChevronRight, Compass, House, Languages, LogOut, MapPin, Menu,
  Search, User, UserRound, X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "@/lib/session-client";
import { MusicPlayer } from "@/components/music-player";
import { OfficialIcon } from "@/components/official-links";
import { HUBS, hubForPath } from "@/lib/hubs";
import { HUB_ICONS } from "@/components/hub-ui";
import { useLanguage } from "@/components/language-provider";


// Kanal media sosial resmi iTAP (terverifikasi dari akun/Linktree Teguh).
// YouTube belum dipasang: URL kanal pastinya belum terverifikasi.
const SOCIAL_LINKS = [
  { href: "https://www.instagram.com/itapbelitung", label: "Instagram @itapbelitung" },
  { href: "https://www.tiktok.com/@itap025", label: "TikTok @itap025" },
  { href: "https://www.facebook.com/profile.php?id=100024572166024", label: "Facebook ITap Belitung" },
  { href: "https://www.facebook.com/profile.php?id=61596532475511", label: "Facebook Kedai I&T Baso Aci" },
  { href: "https://linktr.ee/itapbelitung", label: "Linktree @itapbelitung" },
] as const;


/** Tanggal hari ini (WIB) untuk strip info. Dirender di klien setelah mount
 *  supaya tidak ada selisih hidrasi lintas tengah malam. */
function TodayWIB({ lang }: { lang: string }) {
  const [label, setLabel] = useState("");
  useEffect(() => {
    setLabel(
      new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "id-ID", {
        weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
      }).format(new Date()),
    );
  }, [lang]);
  return <span className="tabular-nums">{label}</span>;
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { session } = useSession();
  const { lang, t } = useLanguage();
  const pillRow = useRef<HTMLUListElement>(null);
  // Indikator geser navigasi pil (<lg): fade + chevron di tepi yang masih
  // punya menu tersembunyi; hilang di tepi yang sudah mentok.
  const [pillEdge, setPillEdge] = useState({ left: false, right: true });
  const syncPillEdge = () => {
    const row = pillRow.current;
    if (!row) return;
    setPillEdge({
      left: row.scrollLeft > 4,
      right: row.scrollLeft + row.clientWidth < row.scrollWidth - 4,
    });
  };
  // Geser baris pil supaya kanal aktif terlihat (tanpa menggulir halaman).
  useEffect(() => {
    const row = pillRow.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !active) return;
    const left = active.offsetLeft - row.clientWidth / 2 + active.clientWidth / 2;
    row.scrollTo({ left: Math.max(0, left) });
    requestAnimationFrame(syncPillEdge);
  }, [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  // Navigasi terpadu 6 kelompok (19 Des 2026): pil = Beranda + 6 hub
  // Jelajahi + AI + Penerjemah. Sub-halaman tetap di hub-nya; indikator
  // aktif mengikuti hub pemilik path saat ini (hubForPath).
  const activeHub = hubForPath(pathname);
  const PILL_LINKS: { href: string; label: string; icon: LucideIcon; hubSlug?: string }[] = [
    { href: "/", label: t("nav.home"), icon: House },
    ...HUBS.map((h) => ({ href: `/jelajah/${h.slug}`, label: lang === "en" ? h.labelEn : h.label, icon: HUB_ICONS[h.icon] ?? Compass, hubSlug: h.slug })),
    { href: "/ai", label: t("nav.ai"), icon: Bot },
    { href: "/penerjemah", label: t("nav.translator"), icon: Languages },
  ];

  return (
    <header className="sticky top-0 z-40 bg-surface-dark text-ink-on-dark shadow-pop">
      <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent">
        {t("common.skipToContent")}
      </a>
      {/* Strip info navy */}
      <div className="bg-surface-dark-deep text-ink-on-dark">
        <div className="mx-auto flex h-7 max-w-[1200px] items-center justify-between gap-3 px-4 text-xs">
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <MapPin className="size-3 shrink-0 text-turquoise" aria-hidden="true" /> {t("header.stripPlace")}
          </span>
          <TodayWIB lang={lang} />
        </div>
      </div>

      {/* Baris logo + aksi */}
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-2 px-3 min-[400px]:px-4 sm:gap-3">
        <Link href="/" className="flex min-h-11 min-w-0 shrink items-center gap-2 rounded-xl sm:gap-2.5 focus-visible:outline-2 focus-visible:outline-turquoise">
          <span className="inline-flex rounded-xl bg-canvas p-1"><Image src="/images/logo-itap-belitung.png" alt="" width={1536} height={1024} sizes="96px" className="h-8 w-auto sm:h-9" priority /></span>
          <span className="leading-tight">
            <span className="flex items-center gap-1.5 whitespace-nowrap text-base font-extrabold tracking-tight sm:text-lg">iTAP <span className="rounded-md bg-turquoise px-1 py-0.5 text-[10px] font-extrabold tracking-widest text-surface-dark sm:px-1.5 sm:text-[11px]">BELITUNG</span></span>
            <span className="hidden text-[11px] text-white/75 sm:block">Cuaca • Wisata • Rasa • Cerita Pulau</span>
          </span>
        </Link>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <MusicPlayer />
          <Link href="/cari" aria-label={t("nav.searchContent")} className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 text-sm font-semibold text-ink-on-dark hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-turquoise">
            <Search className="size-5" aria-hidden="true" />
            <span className="hidden md:inline">{t("common.search")}</span>
          </Link>
          {session ? (
            <span className="hidden items-center gap-2 sm:inline-flex">
              <Link href="/pengaturan" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 text-sm font-semibold text-ink-on-dark hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-turquoise">
                <User className="size-4" aria-hidden="true" />
                {session.displayName ?? session.email}
              </Link>
              <button
                type="button"
                onClick={async () => { await signOut(); router.push("/"); router.refresh(); }}
                aria-label={t("nav.signOut")}
                className="flex size-11 items-center justify-center rounded-full text-ink-on-dark hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-turquoise"
              >
                <LogOut className="size-5" aria-hidden="true" />
              </button>
            </span>
          ) : (
            <Link href="/masuk" className="hidden h-11 items-center gap-2 rounded-full bg-turquoise px-4 text-sm font-bold text-surface-dark shadow-sm hover:brightness-110 focus-visible:outline-2 focus-visible:outline-turquoise sm:inline-flex">
              <UserRound className="size-4" aria-hidden="true" />
              {t("nav.signIn")}
            </Link>
          )}
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-ink-on-dark hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-turquoise"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Baris kanal berbentuk pil — bisa digeser di HP */}
      <nav aria-label={t("nav.mainChannels")} className="relative border-t border-white/10">
        {/* Fase 2.1: <lg baris pil digeser (fade kanan = petunjuk geser);
            >=lg pil kompak + wrap di tengah supaya SEMUA item terlihat,
            tidak ada yang terpotong di tepi (temuan 1440px). */}
        <ul ref={pillRow} onScroll={syncPillEdge} className="swipe-row relative mx-auto max-w-[1200px] gap-1.5 px-4 py-2 lg:flex-wrap lg:justify-center lg:overflow-visible lg:gap-1 xl:gap-1.5">
          {PILL_LINKS.map((l) => {
            const active = l.hubSlug ? activeHub?.slug === l.hubSlug : isActive(l.href);
            const Icon = l.icon;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-turquoise lg:h-10 lg:px-2.5 lg:text-[13px] xl:px-3 xl:text-sm ${active ? "bg-turquoise text-surface-dark shadow-sm" : "text-white/85 hover:bg-white/10"}`}
                >
                  <Icon className={`size-4 shrink-0 lg:size-3.5 xl:size-4 ${active ? "text-surface-dark" : "text-turquoise"}`} aria-hidden="true" />
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        {pillEdge.left && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-start bg-gradient-to-r from-surface-dark to-transparent lg:hidden">
            <ChevronLeft className="size-5 text-turquoise" />
          </span>
        )}
        {pillEdge.right && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 flex w-10 items-center justify-end bg-gradient-to-l from-surface-dark to-transparent lg:hidden">
            <ChevronRight className="size-5 animate-pulse text-turquoise motion-reduce:animate-none" />
          </span>
        )}
      </nav>

      {menuOpen && (
        <nav aria-label={t("nav.mobileMenu")} className="max-h-[70vh] overflow-y-auto border-t border-line bg-canvas px-4 py-3">
          <div className="mx-auto grid max-w-[1200px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Link href="/" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-extrabold text-surface-dark hover:bg-surface">{t("nav.home")}</Link>
              <Link href="/jelajah" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-extrabold text-surface-dark hover:bg-surface">{lang === "en" ? "Explore iTAP — 6 groups" : "Jelajahi iTAP — 6 kelompok"}</Link>
              {[
                { href: "/ai", key: "nav.ai" },
                { href: "/penerjemah", key: "nav.translator" },
                { href: "/chat", key: "nav.chat" },
                { href: "/kontributor", key: "nav.contributor" },
                { href: "/redaksi", key: "nav.editorial" },
              ].map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-surface">
                  {t(l.key)}
                </Link>
              ))}
            </div>
            {HUBS.map((h) => {
              const Icon = HUB_ICONS[h.icon] ?? Compass;
              return (
                <div key={h.slug}>
                  <Link href={`/jelajah/${h.slug}`} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm font-extrabold text-surface-dark hover:bg-surface">
                    <Icon className="size-4 shrink-0 text-turquoise-ink" aria-hidden="true" />
                    {lang === "en" ? h.labelEn : h.label}
                  </Link>
                  <ul>
                    {h.items.filter((i) => i.href.startsWith("/")).map((i) => (
                      <li key={i.href + i.label}>
                        <Link href={i.href} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-md px-3 py-2 pl-9 text-sm font-semibold text-ink hover:bg-surface">
                          {lang === "en" ? i.labelEn : i.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {!session && (
              <div className="sm:col-span-2 lg:col-span-3">
                <Link href="/masuk" onClick={() => setMenuOpen(false)} className="flex h-11 items-center justify-center rounded-full bg-surface-dark px-4 text-sm font-semibold text-ink-on-dark">
                  {t("nav.signIn")}
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

/** Navigasi bawah mengambang (HP saja, < md). Tombol tengah bulat emas = AI iTAP. */
export function BottomNav() {
  const pathname = usePathname();
  const { session } = useSession();
  const { t } = useLanguage();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const accountHref = session ? "/pengaturan" : "/masuk";
  const items: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/", label: t("nav.home"), icon: House },
    { href: "/jelajah", label: "Jelajah", icon: Compass },
    { href: "/info-harian", label: t("nav.dailyInfo"), icon: CalendarDays },
    { href: accountHref, label: session ? t("nav.account") : t("nav.signIn"), icon: UserRound },
  ];
  const Item = ({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) => {
    const active = isActive(href);
    return (
      <li className="flex-1">
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-accent ${active ? "text-accent" : "text-muted"}`}
        >
          {active && <span aria-hidden="true" className="absolute -top-1.5 h-1 w-6 rounded-full bg-turquoise" />}
          <Icon className="size-5 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">{label}</span>
        </Link>
      </li>
    );
  };
  return (
    <nav aria-label={t("nav.bottomNav")} className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 transform-gpu md:hidden">
      <ul className="flex min-h-16 items-end rounded-3xl border border-line bg-canvas/95 px-2 pb-1 pt-2 shadow-pop backdrop-blur">
        <Item {...items[0]} />
        <Item {...items[1]} />
        <li className="flex-1">
          <Link
            href="/cari"
            aria-current={isActive("/cari") ? "page" : undefined}
            aria-label={t("common.search")}
            className="mx-auto -mt-7 flex size-14 items-center justify-center rounded-full border-4 border-canvas bg-turquoise text-surface-dark shadow-pop focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Search className="size-7" aria-hidden="true" />
          </Link>
        </li>
        <Item {...items[2]} />
        <Item {...items[3]} />
      </ul>
    </nav>
  );
}

export function SiteFooter({ showDemo = false }: { showDemo?: boolean }) {
  const { lang, t } = useLanguage();
  return (
    <footer className="mt-16 rounded-t-[28px] bg-surface-dark pb-[calc(9.5rem+env(safe-area-inset-bottom))] text-ink-on-dark md:pb-0">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 py-12 md:grid-cols-4 [&>*]:min-w-0">
        <div>
          <p className="inline-flex items-center gap-2 text-lg font-bold">
            <span className="inline-flex rounded-xl bg-canvas p-1"><Image src="/images/logo-itap-belitung.png" alt="" width={1536} height={1024} sizes="96px" className="h-8 w-auto" /></span>
            iTAP Belitung
          </p>
          <p className="mt-2 text-sm text-muted-on-dark">
            {t("footer.tagline")}
          </p>
          <p className="mt-3 text-sm text-muted-on-dark">{t("footer.location")}</p>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-turquoise">{t("footer.follow")}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SOCIAL_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <OfficialIcon href={l.href} label={l.label} />
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label={lang === "en" ? "Explore iTAP groups" : "Kelompok Jelajahi iTAP"}>
          <p className="text-xs font-bold uppercase tracking-widest text-turquoise">{lang === "en" ? "Explore iTAP" : "Jelajahi iTAP"}</p>
          <ul className="mt-3 flex flex-col gap-0 text-sm md:gap-2">
            {HUBS.map((h) => (
              <li key={h.slug}><Link href={`/jelajah/${h.slug}`} className="inline-flex min-h-11 items-center text-ink-on-dark hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{lang === "en" ? h.labelEn : h.label}</Link></li>
            ))}
            {/* Hub cerita budaya (/budaya) — label dibedakan ("Budaya Belitung")
                supaya tidak dobel dengan "Budaya" (/kanal/budaya) di atas.
                Sebelumnya tautan ini salah masuk di kolom "Info Harian". */}
            <li><Link href="/budaya" className="inline-flex min-h-11 items-center text-ink-on-dark hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("budaya.title")}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t("nav.dailyInfo")}>
          <p className="text-xs font-bold uppercase tracking-widest text-turquoise">{t("nav.dailyInfoItap")}</p>
          <ul className="mt-3 flex flex-col gap-0 text-sm md:gap-2">
            <li><Link href="/info-harian" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.dailyInfo")}</Link></li>
            <li><Link href="/pelayanan-publik" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{lang === "en" ? "Public Services" : "Pelayanan Publik"}</Link></li>
            <li><Link href="/direktori" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{lang === "en" ? "Location Directory" : "Direktori Lokasi"}</Link></li>
            <li><Link href="/info-harian/cctv" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">CCTV Publik</Link></li>
            <li><Link href="/info-harian/darurat" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{lang === "en" ? "Important Numbers" : "Nomor Penting"}</Link></li>
            <li><Link href="/berita" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{lang === "en" ? "All News" : "Semua Berita"}</Link></li>
            <li><Link href="/cari" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.ai")}</Link></li>
            <li><Link href="/penerjemah" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.translator")}</Link></li>
            <li><Link href="/harga-pangan" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.foodPrices")}</Link></li>
            <li><Link href="/kurs" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.rates")}</Link></li>
            <li><Link href="/lowongan" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.jobs")}</Link></li>
            <li><Link href="/produk" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.digitalProducts")}</Link></li>
            <li><Link href="/jasa" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.services")}</Link></li>
            <li><Link href="/kedai" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.kedai")}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t("nav.about")}>
          <p className="text-xs font-bold uppercase tracking-widest text-turquoise">{t("nav.about")}</p>
          <ul className="mt-3 flex flex-col gap-0 text-sm md:gap-2">
            <li><Link href="/kontributor" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.becomeContributor")}</Link></li>
            <li><Link href="/redaksi" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.editorial")}</Link></li>
            <li><Link href="/privasi" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.privacy")}</Link></li>
            <li><Link href="/ketentuan" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("nav.terms")}</Link></li>
            <li><Link href="/masuk" className="inline-flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent md:min-h-0">{t("common.signInSignUp")}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-surface-dark-deep">
        <div className="mx-auto max-w-[1200px] px-4 py-4 text-xs text-muted-on-dark">
          <p>{t("footer.dataSources")}</p>
          <p className="mt-2">
            {t("footer.copyright")}
            {/* P1 (M8): penanda demo di footer ikut saklar yang sama dengan banner atas. */}
            {showDemo && ` ${t("footer.demo")}`}
          </p>
        </div>
      </div>
    </footer>
  );
}
