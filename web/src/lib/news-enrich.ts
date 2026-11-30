// Pengaya berita agregasi (30 Nov 2026): tautan Google News RSS didekode
// ke URL artikel asli, lalu og:description + og:image halaman penerbit
// dipakai sebagai deskripsi singkat + thumbnail (dengan kredit media).
// Gagal di langkah mana pun -> null (artikel tetap tampil dengan ilustrasi
// kanal Belitung), job tidak ikut gagal. Tidak ada kunci/rahasia di sini.

import { cleanText } from "@/lib/text-clean";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function get(url: string, init: RequestInit = {}, timeoutMs = 7000, maxChars = 600_000): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: ctrl.signal,
      redirect: "follow",
      headers: { "User-Agent": UA, "Accept-Language": "id-ID,id;q=0.9", ...(init.headers ?? {}) },
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text.slice(0, maxChars);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** news.google.com/rss/articles/<id> -> URL artikel asli (batchexecute). */
export async function resolveGoogleNews(url: string): Promise<string | null> {
  if (!/^https:\/\/news\.google\.com\//.test(url)) return url;
  const aid = new URL(url).pathname.split("/").pop();
  if (!aid) return null;
  const page = await get(`https://news.google.com/articles/${aid}`, {}, 7000, 3_000_000);
  if (!page) return null;
  const sg = page.match(/data-n-a-sg="([^"]+)"/)?.[1];
  const ts = page.match(/data-n-a-ts="([^"]+)"/)?.[1];
  if (!sg || !ts) return null;
  const inner = `["garturlreq",[["X","X",["X","X"],null,null,1,1,"US:en",null,1,null,null,null,null,null,0,1],"X","X",1,[1,1,1],1,1,null,0,0,null,0],"${aid}",${ts},"${sg}"]`;
  const body = new URLSearchParams({ "f.req": JSON.stringify([[["Fbv4je", inner]]]) }).toString();
  const r = await get("https://news.google.com/_/DotsSplashUi/data/batchexecute", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
  });
  if (!r) return null;
  try {
    const chunk = r.split("\n\n")[1];
    const outer = JSON.parse(chunk) as unknown[][];
    const decoded = JSON.parse(outer[0][2] as string) as unknown[];
    const real = decoded[1];
    return typeof real === "string" && /^https?:\/\//.test(real) ? real : null;
  } catch {
    return null;
  }
}

function meta(html: string, names: string[]): string | null {
  for (const n of names) {
    const a = new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*content=["']([^"']+)`, "i").exec(html);
    const b = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${n}["']`, "i").exec(html);
    const v = (a ?? b)?.[1];
    if (v) return cleanText(v);
  }
  return null;
}

/** Bersihkan og:description: buang dateline/nama media di depan, potong
 * rapi <= maxLen di batas kalimat. null bila terlalu pendek / sama judul. */
export function cleanDescription(raw: string | null, title: string, maxLen = 300): string | null {
  if (!raw) return null;
  let d = cleanText(cleanText(raw).replace(/<[^>]+>/g, " "));
  for (let i = 0; i < 3; i++) {
    d = d
      .replace(/^[\w.]{2,30}\s*\|\s*[A-Za-z .]{2,30}\s*[-–—]\s+/, "")
      .replace(/^[A-Za-z .]{2,30}\s\|\s/, "")
      .replace(/^[A-Z][A-Z .]{2,30}, [A-Za-z .]{2,40}\s[-–—]\s+/, "")
      .replace(/^[A-Z][A-Z0-9 .,()/]{2,50}\s*[-–—:]+\s*/, "")
      .trim();
  }
  d = d
    .replace(/^Polda [^,]{3,40}, Bidang Hubungan Masyarakat,\s*-\s*/i, "")
    .replace(/^[-–—,|:\s]+/, "")
    .replace(/\s*(Read more|Baca selengkapnya|Selengkapnya)\.?\s*$/i, "")
    .replace(/([a-z])\.([A-Z][a-z])/g, "$1. $2")
    .trim();
  if (d.length < 40) return null;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  // Cuplikan RSS Google News sering cuma "judul + nama media" -> bukan deskripsi.
  const nd = norm(d);
  const nt = norm(title);
  if (nd === nt || nt.startsWith(nd) || (nd.startsWith(nt.slice(0, 40)) && nd.length - nt.length < 40)) return null;
  if (d.length > maxLen) {
    const cut = d.slice(0, maxLen);
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    d = end > 80 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
  }
  // Jangan berhenti di singkatan gelar ("Prof. Dr.") atau titik tiga.
  const ABBR = /(\s+(Dr|Prof|Ir|Hj?|Drs|dr|St|No|Kec|Kab|Jl|S\.\w+|M\.\w+)\.)+$/;
  if (ABBR.test(d)) {
    d = `${d.replace(ABBR, "").replace(/[\s,;:]+$/, "")}…`;
  } else if (/\.\.\.$/.test(d)) {
    d = `${d.replace(/\.+$/, "").trim()}…`;
  } else if (!/[.!?…"”]$/.test(d)) {
    d = `${d}…`;
  }
  return d;
}

/** Pastikan URL gambar benar-benar bisa dimuat (HTTP 200 + image/*, bukan
 * SVG, ukuran wajar). Dipakai saat ingest; gagal -> fallback ilustrasi. */
export async function isLoadableImage(url: string, timeoutMs = 7000): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: "follow", headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*;q=0.8" } });
    const type = res.headers.get("content-type") ?? "";
    const len = Number(res.headers.get("content-length") ?? "0");
    await res.body?.cancel().catch(() => {});
    // 401/403/429 = penerbit memblokir fetch server, belum tentu browser;
    // tetap dipakai (proxy /api/img mengalihkan ke URL asli, onError -> ilustrasi).
    if (res.status === 404 || res.status === 410) return false;
    if (!res.ok) return true; // 401/403/429/5xx: belum tentu rusak di browser
    return /^image\//i.test(type) && !/svg/i.test(type) && (len === 0 || (len > 1000 && len < 25_000_000));
  } catch (e) {
    // Hanya DNS/sertifikat gagal yang pasti rusak; timeout/reset belum tentu.
    const code = ((e as { cause?: { code?: string } }).cause?.code ?? "").toUpperCase();
    return !/ENOTFOUND|CERT|SELF_SIGNED|UNABLE_TO_VERIFY/.test(code);
  } finally {
    clearTimeout(timer);
  }
}

export type NewsEnrichment = { realUrl: string | null; description: string | null; image: string | null };

export async function enrichNewsLink(link: string, title: string): Promise<NewsEnrichment> {
  const realUrl = await resolveGoogleNews(link);
  if (!realUrl) return { realUrl: null, description: null, image: null };
  const html = await get(realUrl);
  if (!html) return { realUrl, description: null, image: null };
  const description = cleanDescription(meta(html, ["og:description", "description", "twitter:description"]), title);
  const img = meta(html, ["og:image", "twitter:image", "twitter:image:src"]);
  let image: string | null = null;
  if (img) {
    try {
      const u = new URL(img, realUrl);
      if (u.protocol === "http:") u.protocol = "https:";
      if (u.protocol === "https:" && !/\.svg(\?|$)/i.test(u.pathname) && (await isLoadableImage(u.toString()))) image = u.toString();
    } catch {
      image = null;
    }
  }
  return { realUrl, description, image };
}

/** Body + galeri artikel agregasi dari hasil pengayaan (fallback jujur). */
export function newsBodyAndGallery(
  e: NewsEnrichment,
  title: string,
  source: string,
  rssDescription = "",
): { bodyId: string; gallery: Record<string, unknown>[] } {
  const rss = cleanDescription(rssDescription, title);
  const lead =
    e.description ?? rss ?? `Berita dari ${source} tentang Belitung. Ringkasannya belum tersedia, buka tautan sumber untuk membaca beritanya.`;
  const bodyId = `${lead}\n\nCuplikan dari ${source}. Baca berita lengkapnya di situs aslinya lewat tautan sumber.`;
  // Dekode gagal (mis. Google membatasi permintaan) -> galeri kosong agar
  // backfill harian mencoba lagi; ilustrasi kanal tampil sementara.
  const gallery = !e.realUrl
    ? []
    : e.image
    ? [{ url: e.image, alt: title, caption: `Foto: ${source}`, credit: source, credit_url: e.realUrl ?? undefined, remote: true }]
    : // penanda "sudah dicoba" supaya backfill tidak mengulang terus
      [{ url: null, alt: title, caption: "", credit: source, remote: true }];
  return { bodyId, gallery };
}

/** Jalankan fn untuk tiap item dengan paralelisme terbatas (hindari 429 Google). */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}
