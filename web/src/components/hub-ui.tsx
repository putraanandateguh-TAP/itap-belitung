// UI hub terpadu: tab 6 kelompok + kartu sub-halaman berikon.
// Dipakai halaman /jelajah dan /jelajah/[hub].
import Link from "next/link";
import {
  Activity, ArrowRight, BarChart3, BookOpen, Briefcase, Building2, CalendarDays,
  Cctv, ChevronRight, Database, CloudSun, Coins, Compass, Drama, FileCheck, Fuel, Gem,
  IdCard, Landmark, Mail, MapPin, Megaphone, MoonStar, Newspaper, Package,
  Palmtree, Pickaxe, Route, ScrollText, ShoppingBasket, Siren, Sprout, Store,
  UtensilsCrossed, Waves, type LucideIcon,
} from "lucide-react";
import { HUBS, type Hub } from "@/lib/hubs";
import { OfficialIcon } from "@/components/official-links";

export const HUB_ICONS: Record<string, LucideIcon> = {
  "cloud-sun": CloudSun, waves: Waves, moon: MoonStar, activity: Activity,
  cctv: Cctv, fuel: Fuel, siren: Siren, calendar: CalendarDays,
  palmtree: Palmtree, gem: Gem, "map-pin": MapPin, sprout: Sprout,
  compass: Compass, route: Route, utensils: UtensilsCrossed, store: Store,
  "shopping-basket": ShoppingBasket, package: Package, briefcase: Briefcase,
  mail: Mail, landmark: Landmark, drama: Drama, book: BookOpen,
  scroll: ScrollText, newspaper: Newspaper, building: Building2,
  "id-card": IdCard, "file-check": FileCheck, megaphone: Megaphone,
  chart: BarChart3, coins: Coins, pickaxe: Pickaxe, database: Database,
};

/** Tab 6 kelompok terpadu — bisa digeser di HP, aktif jelas. */
export function HubTabs({ activeSlug, lang }: { activeSlug?: string; lang: string }) {
  return (
    <nav aria-label={lang === "en" ? "iTAP groups" : "Kelompok iTAP"} className="relative">
      <ul className="swipe-row -mx-4 px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
        {HUBS.map((h) => {
          const Icon = HUB_ICONS[h.icon] ?? Compass;
          const active = h.slug === activeSlug;
          return (
            <li key={h.slug}>
              <Link
                href={`/jelajah/${h.slug}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-accent ${active ? "bg-surface-dark text-ink-on-dark" : "border border-line bg-canvas text-surface-dark hover:bg-navy-soft"}`}
              >
                <Icon className={`size-4 shrink-0 ${active ? "text-turquoise" : "text-turquoise-ink"}`} aria-hidden="true" />
                {lang === "en" ? h.labelEn : h.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -right-4 flex w-10 items-center justify-end bg-gradient-to-l from-page to-transparent lg:hidden">
        <ChevronRight className="size-5 animate-pulse text-accent motion-reduce:animate-none" />
      </span>
    </nav>
  );
}

/** Kartu-kartu sub-halaman satu hub: ikon asli/jelas + ringkasan + masuk.
 *  Item ber-`section` dikelompokkan dengan judul sub-bagian. */
export function HubItems({ hub, lang }: { hub: Hub; lang: string }) {
  const sections: { title?: string; items: Hub["items"] }[] = [];
  for (const item of hub.items) {
    const last = sections[sections.length - 1];
    if (last && last.title === item.section) last.items.push(item);
    else sections.push({ title: item.section, items: [item] });
  }
  return (
    <>
      {sections.map((sec, si) => (
        <section key={sec.title ?? `utama-${si}`} aria-label={sec.title}>
          {sec.title && (
            <h2 className="mt-8 flex items-center gap-3 text-xl font-extrabold text-surface-dark">
              {sec.title}
              <span aria-hidden="true" className="h-0.5 w-10 rounded bg-turquoise" />
            </h2>
          )}
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sec.items.map((item) => {
              const Icon = HUB_ICONS[item.icon] ?? Compass;
              const external = item.href.startsWith("http");
              const inner = (
                <>
                  <span className="flex items-start justify-between gap-2">
                    {external ? (
                      <OfficialIcon href={item.href} label={item.label} />
                    ) : (
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${hub.tone}`}>
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                    )}
                    <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy-soft text-surface-dark">
                      <ArrowRight className="size-4" />
                    </span>
                  </span>
                  <span className="mt-3 block text-base font-bold leading-snug text-ink">
                    {lang === "en" ? item.labelEn : item.label}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{item.desc}</span>
                  {external && (
                    <span className="mt-2 block text-xs font-semibold text-accent">
                      {lang === "en" ? "Official external site" : "Situs resmi eksternal"}
                    </span>
                  )}
                </>
              );
              const cls = "block h-full rounded-card border border-line bg-canvas p-4 shadow-card transition hover:shadow-pop active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-accent";
              return (
                <li key={item.href + item.label} className="min-w-0">
                  {external ? (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
                  ) : (
                    <Link href={item.href} className={cls}>{inner}</Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

/** Breadcrumb: Beranda / Jelajahi / <hub>. */
export function HubBreadcrumb({ hub, lang }: { hub?: Hub; lang: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li><Link href="/" className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline md:min-h-0">{lang === "en" ? "Home" : "Beranda"}</Link></li>
        <li aria-hidden="true">/</li>
        <li>
          {hub ? (
            <Link href="/jelajah" className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline md:min-h-0">{lang === "en" ? "Explore iTAP" : "Jelajahi iTAP"}</Link>
          ) : (
            <span aria-current="page" className="font-semibold text-ink">{lang === "en" ? "Explore iTAP" : "Jelajahi iTAP"}</span>
          )}
        </li>
        {hub && (
          <>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-ink">{lang === "en" ? hub.labelEn : hub.label}</li>
          </>
        )}
      </ol>
    </nav>
  );
}
