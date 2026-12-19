// Halaman konten iTAP: Jasa — #29 Kartu Jasa.
// Harga ASLI dari index.html situs lama (Nov 2026).
import type { Metadata } from "next";
import Image from "next/image";
import { SECTION_ILLUSTRATIONS } from "@/lib/illustrations";
import { Check } from "lucide-react";
import { listServices } from "@/lib/data";
import { WA_NUMBER } from "@/lib/seed-data";
import { formatRupiah } from "@/lib/format";
import { getServerLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { OfficialIcon } from "@/components/official-links";

export const metadata: Metadata = {
  alternates: { canonical: "/jasa" },
  title: "Jasa iTAP Belitung",
  description: "Jasa iTAP: website UMKM, chatbot WhatsApp, video AI sinematik, kelas kreator video AI, dan slot iklan.",
  openGraph: { title: "Jasa iTAP Belitung · iTAP Belitung", description: "Jasa iTAP: website UMKM, chatbot WhatsApp, video AI sinematik, kelas kreator video AI, dan slot iklan.", url: "/jasa" },
};

export default async function JasaPage() {
  const services = await listServices();
  const lang = await getServerLang();

  return (
    <div className="flex flex-col gap-6 py-8">
      <header>
        <h1 className="text-xl font-bold text-ink md:text-display">{t(lang, "jasa.title")}</h1>
        <p className="mt-1 text-sm text-muted">{t(lang, "jasa.subtitle")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <article key={s.id} className="flex flex-col gap-3 overflow-hidden rounded-lg border border-line bg-canvas shadow-card">
            <div className="relative aspect-video overflow-hidden bg-surface-alt">
              {/* Kelas -> poster asli kelas AI; jasa lain -> ilustrasi jasa digital iTAP */}
              <Image
                src={/kelas/i.test(s.name) ? "/images/ai-content-creator.webp" : SECTION_ILLUSTRATIONS.jasa.src}
                alt={/kelas/i.test(s.name) ? `Poster kelas AI Content Creator iTAP — ${s.name}` : `${SECTION_ILLUSTRATIONS.jasa.alt} — ${s.name}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-3 px-4 pb-4">
            <h2 className="text-base font-semibold text-ink">{s.name}</h2>
            <p className="flex-1 text-sm text-muted">{s.desc}</p>
            <ul className="flex flex-col gap-1">
              {s.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-ink">
                  <Check className="mt-0.5 size-4 shrink-0 text-success-bright" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
            <p className="text-lg font-bold text-ink">
              {t(lang, "jasa.from")} {formatRupiah(s.price_from)}
              <span className="ml-2 block text-sm font-normal text-muted">{s.price_note}</span>
            </p>
            <a
              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo iTAP, saya mau tanya tentang ${s.name}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-3 text-sm font-semibold text-on-accent hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-accent"
            >
              <OfficialIcon href="https://www.whatsapp.com" label="WhatsApp" size={24} /> {t(lang, "jasa.askViaWa")}
            </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
