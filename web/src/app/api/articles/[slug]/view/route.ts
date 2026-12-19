import { NextResponse } from "next/server";
import { getArticle, incrementArticleViews } from "@/lib/data";
import { checkRateLimit } from "@/lib/api";

// POST /api/articles/:slug/view — hitung 1 view artikel (sekali per sesi).
// Dipanggil ReadMarker (client, saat artikel benar-benar tampil), BUKAN
// saat halaman dirender di server: RPC increment-nya lambat dari server
// (~0,6–2 dtk — koneksi pooler Supabase) dan dulu menunggu di jalur kritis
// halaman (TTFB cepat karena skeleton, tapi total artikel 0,6–2 dtk).
// Sebagai beacon, latensi itu tidak terasa pengguna sama sekali.
// Sekali per sesi: bila cookie itap_read_<slug> sudah ada di request,
// tidak dihitung lagi. Cookie dipasang di respons ini (dan ReadMarker
// juga memasangnya saat POST sukses) supaya kunjungan berikutnya tidak
// menghitung ulang.
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  // Anti inflasi view: longgar (IP bersama/NAT tetap bisa membaca banyak
  // artikel), cookie sesi tetap lapis pertama.
  const limited = checkRateLimit(req, "article-view", 120);
  if (limited) return limited;
  const { slug } = await params;
  const name = `itap_read_${slug}`;
  const cookieHeader = req.headers.get("cookie") ?? "";
  const alreadyRead = cookieHeader.split(";").some((c) => c.trim().startsWith(`${name}=`));
  if (alreadyRead) {
    return NextResponse.json({ counted: false });
  }
  const article = await getArticle(slug);
  if (!article) {
    return NextResponse.json({ error: "Artikel tidak ditemukan" }, { status: 404 });
  }
  await incrementArticleViews(article.id);
  const res = NextResponse.json({ counted: true });
  res.cookies.set(name, "1", { path: "/", sameSite: "lax" });
  return res;
}
