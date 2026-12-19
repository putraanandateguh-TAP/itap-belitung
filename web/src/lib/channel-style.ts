// Gaya per kanal (label berwarna + latar placeholder) — modul bersama
// server/klien (tanpa "use client") supaya bisa dipakai halaman server.
import { Drama, Landmark, Newspaper, Palmtree, ScrollText, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { Article, Channel } from "@/lib/types";

/** Warna label kanal dari token --color-kanal-* (globals.css, kontras ink
 *  ≥4,5:1 di putih dan di latar soft-nya) + gradasi placeholder lembut. */
export const CHANNEL_STYLE: Record<Channel, { icon: LucideIcon; text: string; art: string }> = {
  berita: { icon: Newspaper, text: "text-kanal-berita", art: "from-kanal-berita-soft via-sand-soft to-kanal-berita-soft text-kanal-berita" },
  kuliner: { icon: UtensilsCrossed, text: "text-kanal-kuliner", art: "from-kanal-kuliner-soft via-sand-soft to-kanal-kuliner-soft text-kanal-kuliner" },
  wisata: { icon: Palmtree, text: "text-kanal-wisata", art: "from-kanal-wisata-soft via-sand-soft to-kanal-wisata-soft text-kanal-wisata" },
  sejarah: { icon: Landmark, text: "text-kanal-sejarah", art: "from-kanal-sejarah-soft via-sand-soft to-kanal-sejarah-soft text-kanal-sejarah" },
  budaya: { icon: Drama, text: "text-kanal-budaya", art: "from-kanal-budaya-soft via-sand-soft to-kanal-budaya-soft text-kanal-budaya" },
  legenda: { icon: ScrollText, text: "text-kanal-legenda", art: "from-kanal-legenda-soft via-sand-soft to-kanal-legenda-soft text-kanal-legenda" },
};

export function hasPhoto(a: Article) {
  return !!a.gallery[0]?.url;
}
