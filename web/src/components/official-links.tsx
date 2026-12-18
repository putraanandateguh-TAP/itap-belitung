// Tombol link arahan ke sumber/operator resmi (permintaan Teguh 19 Des 2026:
// info realtime + link arahan). Gaya mengikuti tampilan lama situs.
import { ExternalLink } from "lucide-react";

export type OfficialLink = { href: string; label: string };

export function OfficialLinks({ links, note }: { links: OfficialLink[]; note?: string }) {
  return (
    <section aria-label="Sumber dan link resmi" className="rounded-lg border border-line bg-canvas p-4 shadow-card">
      <h2 className="text-base font-bold text-ink">Sumber resmi &amp; cek live</h2>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <a key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-accent">
            {l.label} <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
