"use client";
// Tombol link arahan ke sumber/operator resmi (permintaan Teguh 19 Des 2026:
// info realtime + link arahan; ikon asli agar menarik diklik).
// Ikon = favicon resmi dari domain resminya lewat layanan favicon Google,
// fallback ikon lucide bila gambar gagal dimuat. Gaya mengikuti tampilan
// lama situs — hanya tombol link yang dipercantik, bukan redesign halaman.
import { useState } from "react";
import { ExternalLink, Globe } from "lucide-react";

export type OfficialLink = { href: string; label: string };

function faviconUrl(href: string): string | null {
  try {
    const host = new URL(href).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return null;
  }
}

/** Ikon asli layanan resmi (favicon domain resminya) dalam kotak membulat
 *  putih; fallback ikon globe lucide bila favicon gagal dimuat. */
export function OfficialIcon({ href, label, size = 28 }: { href: string; label: string; size?: number }) {
  const src = faviconUrl(href);
  const [failed, setFailed] = useState(false);
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line bg-canvas shadow-sm"
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- favicon eksternal kecil, next/image tidak cocok
        <img
          src={src}
          alt={`Logo ${label}`}
          width={size - 8}
          height={size - 8}
          loading="lazy"
          onError={() => setFailed(true)}
          className="rounded-sm object-contain"
          style={{ width: size - 8, height: size - 8 }}
        />
      ) : (
        <Globe className="size-4 text-accent" aria-hidden="true" />
      )}
    </span>
  );
}

export function OfficialLinks({ links, note }: { links: OfficialLink[]; note?: string }) {
  return (
    <section aria-label="Sumber dan link resmi" className="rounded-lg border border-line bg-canvas p-4 shadow-card">
      <h2 className="text-base font-bold text-ink">Sumber resmi &amp; cek live</h2>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <a key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer"
            className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-canvas py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent hover:shadow-card active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent">
            <OfficialIcon href={l.href} label={l.label} />
            {l.label}
            <ExternalLink className="size-4 text-muted transition group-hover:text-accent" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
