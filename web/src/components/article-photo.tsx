// Foto artikel satu pintu (30 Nov 2026): foto asli diutamakan, ilustrasi AI
// selalu berlabel "Ilustrasi AI", dan foto milik media sumber (agregasi
// berita) dimuat langsung dari situs aslinya tanpa referrer, dengan
// cadangan ilustrasi kanal bila gagal dimuat. Tidak pernah menebak foto.
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Article, GalleryItem } from "@/lib/types";
import { articleIllustration } from "@/lib/illustrations";

/** Gambar pertama yang punya url, atau undefined. */
export function primaryPhoto(article: Pick<Article, "gallery">): GalleryItem | undefined {
  return article.gallery.find((g) => g.url);
}

/** true bila gambar adalah ilustrasi AI (flag `ai` atau caption lama "Ilustrasi ... AI"). */
export function isAiImage(g: GalleryItem | undefined): boolean {
  if (!g) return false;
  return g.ai === true || /^ilustrasi\b.*\bai\b/i.test(g.caption ?? "");
}

function isRemote(g: GalleryItem): boolean {
  if (g.remote) return true;
  const u = g.url ?? "";
  return /^https?:\/\//.test(u) && !u.includes(".supabase.co/storage/");
}

export function AiBadge({ className = "", label = "Ilustrasi AI" }: { className?: string; label?: string }) {
  return (
    <span className={`pointer-events-none absolute bottom-2 left-2 rounded-full bg-surface-dark/70 px-2 py-0.5 text-2xs font-semibold text-ink-on-dark backdrop-blur ${className}`}>
      {label}
    </span>
  );
}

/** Foto media sumber dilayani lewat proxy+cache iTAP (/api/img) supaya
 * tidak kena proteksi hotlink dan ukurannya ringan di HP. */
export function proxied(url: string, sizes = "640px"): string {
  const fixed = /^(\d+)px$/.exec(sizes.trim());
  let w = 640;
  if (fixed) {
    const px = Number(fixed[1]);
    w = px <= 120 ? 320 : px <= 300 ? 480 : px <= 640 ? 640 : 960;
  } else if (sizes.includes("100vw") && !sizes.includes("50vw")) {
    w = 960;
  }
  return `/api/img?u=${encodeURIComponent(url.replace(/^http:\/\//, "https://"))}&w=${w}`;
}

/** Mengisi kontainer ber-`relative` (pakai `fill`). */
export function ArticlePhoto({
  article,
  sizes,
  priority,
  className = "object-cover transition-transform duration-300 group-hover:scale-[1.03]",
  showAiBadge = true,
}: {
  article: Pick<Article, "gallery" | "channel" | "slug">;
  sizes: string;
  priority?: boolean;
  className?: string;
  showAiBadge?: boolean;
}) {
  const g = primaryPhoto(article);
  const [failed, setFailed] = useState(false);
  // Foto media sumber: 0 = lewat proxy iTAP, 1 = URL asli langsung (bila
  // penerbit memblokir server), lalu ilustrasi.
  const [stage, setStage] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  // Gambar bisa gagal sebelum hidrasi (onError React belum terpasang):
  // cek ulang setelah mount supaya tetap jatuh ke ilustrasi.
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) onImgError();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ill = articleIllustration(article);
  function onImgError() {
    if (g && isRemote(g) && stage === 0) setStage(1);
    else setFailed(true);
  }

  if (g?.url && !failed && isRemote(g)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- foto milik media sumber, dimuat dari situs aslinya
      <img
        ref={imgRef}
        key={stage}
        src={stage === 0 ? proxied(g.url, sizes) : g.url.replace(/^http:\/\//, "https://")}
        alt={g.alt}
        loading={priority ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
        decoding="async"
        onError={onImgError}
        className={`absolute inset-0 h-full w-full ${className}`}
      />
    );
  }
  if (g?.url && !failed) {
    return (
      <>
        <Image src={g.url} alt={g.alt} fill sizes={sizes} priority={priority} className={className} onError={() => setFailed(true)} />
        {showAiBadge && isAiImage(g) && <AiBadge />}
      </>
    );
  }
  // Belum ada foto asli -> ilustrasi kanal (bukan foto peristiwa; alt jujur).
  return (
    <>
      <Image src={ill.src} alt={ill.alt} fill sizes={sizes} priority={priority} className={className} data-illustration="true" />
      {showAiBadge && <AiBadge label="Ilustrasi" />}
    </>
  );
}

/** Teks kredit foto pendek: "Foto: X (lisensi)" / "Ilustrasi AI iTAP". */
export function photoCreditText(g: GalleryItem | undefined): string {
  if (!g?.url) return "Gambar ilustrasi iTAP, bukan foto peristiwa.";
  if (isAiImage(g)) return "Ilustrasi AI iTAP, bukan foto asli.";
  return g.caption || (g.credit ? `Foto: ${g.credit}${g.license ? ` (${g.license})` : ""}` : "");
}
