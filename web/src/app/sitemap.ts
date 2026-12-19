import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { listArticles } from "@/lib/data";
import { listCulture } from "@/lib/daily";
import { listListings } from "@/lib/marketplace";
import { ARTICLES } from "@/lib/seed-data";

// Sitemap dinamis (audit 23 Nov 2026): artikel diambil dari database (bukan
// hanya seed), plus halaman publik yang sebelumnya terlewat (info harian,
// budaya, jual beli). Halaman login-gated/internal (redaksi, kontributor,
// chat, akun, pengaturan, pasang, aturan, kirim, verifikasi, hapus-akun)
// dan /undangan (noindex, halaman penampung) TIDAK dicantumkan; /masuk
// dikeluarkan karena halaman login tidak perlu diindeks.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const channels = ["berita", "kuliner", "wisata", "sejarah", "budaya", "legenda"];
  const statics = [
    "", "/cari", "/info-harian", "/info-harian/cuaca", "/info-harian/salat", "/info-harian/gempa",
    "/info-harian/bbm", "/info-harian/transport", "/info-harian/darurat", "/info-harian/cctv", "/berita", "/direktori", "/pelayanan-publik", "/harga-pangan", "/kurs",
    "/lowongan", "/jual-beli", "/budaya", "/produk", "/jasa", "/kedai", "/penerjemah", "/ai",
    "/privasi", "/ketentuan", "/jelajah",
    "/jelajah/cuaca-info", "/jelajah/wisata-geopark", "/jelajah/kuliner-umkm",
    "/jelajah/cerita-belitong", "/jelajah/layanan-publik", "/jelajah/data-belitung", "/data-belitung/kecamatan",
  ];

  let articles: { slug: string; published_at: string }[];
  try {
    articles = (await listArticles({ perPage: 5000 })).items;
  } catch {
    articles = ARTICLES.filter((a) => a.status === "published");
  }
  let culture: { slug: string }[] = [];
  try {
    culture = await listCulture();
  } catch {
    culture = [];
  }
  // Listing jual beli aktif (maks 1.000 = 20 halaman × 50; listListings
  // membatasi perPage 50 dan hanya status aktif).
  let listings: { id: string; created_at: string }[] = [];
  try {
    const first = await listListings({ perPage: 50, page: 1 });
    listings = first.items;
    const pages = Math.min(first.total_pages, 20);
    if (pages > 1) {
      const rest = await Promise.all(
        Array.from({ length: pages - 1 }, (_, i) => listListings({ perPage: 50, page: i + 2 })),
      );
      listings = [...listings, ...rest.flatMap((r) => r.items)];
    }
  } catch {
    listings = [];
  }

  return [
    ...statics.map((p) => ({ url: `${base}${p}`, lastModified: now })),
    ...channels.map((c) => ({ url: `${base}/kanal/${c}`, lastModified: now })),
    ...articles.map((a) => ({ url: `${base}/artikel/${a.slug}`, lastModified: new Date(a.published_at) })),
    ...culture.map((c) => ({ url: `${base}/budaya/${c.slug}` })),
    ...listings.map((l) => ({ url: `${base}/jual-beli/${l.id}`, lastModified: new Date(l.created_at) })),
  ];
}
