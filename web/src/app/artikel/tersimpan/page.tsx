// /artikel/tersimpan — daftar bookmark artikel LOKAL perangkat ini.
// Segmen statis "tersimpan" menang atas [slug]; tidak ada artikel ber-slug
// "tersimpan" di seed (dicek saat implementasi). noindex: isinya pribadi
// per perangkat, bukan konten publik.
import type { Metadata } from "next";
import { SavedArticles } from "@/components/saved-articles";

export const metadata: Metadata = {
  title: "Artikel Tersimpan",
  description: "Artikel yang kamu simpan di perangkat ini.",
  robots: { index: false, follow: false },
};

export default function SavedArticlesPage() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="text-xl font-bold text-ink">Artikel tersimpan</h1>
      <div className="mt-4">
        <SavedArticles />
      </div>
    </div>
  );
}
