"use client";

// Daftar artikel tersimpan (bookmark lokal perangkat). Baca/hapus dari
// localStorage via lib/local-library.ts; tidak ada data yang dikirim ke
// server dan daftar ini tidak ikut berpindah antar perangkat.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import {
  clearBookmarks,
  getBookmarks,
  removeBookmark,
  LOCAL_LIBRARY_EVENT,
  type SavedArticle,
} from "@/lib/local-library";
import { channelLabel } from "@/lib/labels";
import type { Channel } from "@/lib/types";
import { useLanguage } from "@/components/language-provider";
import { Button, ButtonLink, EmptyState } from "@/components/ui";

export function SavedArticles() {
  const [items, setItems] = useState<SavedArticle[] | null>(null);
  const { lang } = useLanguage();

  useEffect(() => {
    const sync = () => setItems(getBookmarks());
    sync();
    window.addEventListener(LOCAL_LIBRARY_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LOCAL_LIBRARY_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (items === null) {
    return <p className="py-8 text-sm text-muted">Memuat daftar tersimpan…</p>;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Belum ada artikel tersimpan"
        desc="Tekan tombol “Simpan artikel” di halaman artikel. Daftar tersimpan hanya ada di perangkat ini — tidak dikirim ke server dan tidak terikat akun."
        action={<ButtonLink href="/cari">Cari artikel</ButtonLink>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        {items.length} artikel tersimpan di perangkat ini saja (tidak dikirim ke server,
        tidak terikat akun). Menghapus data browser akan menghapus daftar ini.
      </p>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li
            key={item.slug}
            className="flex items-start gap-3 rounded-lg border border-line bg-canvas p-4"
          >
            <Bookmark className="mt-1 size-5 shrink-0 text-accent" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <Link
                href={`/artikel/${item.slug}`}
                className="font-semibold text-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
              >
                {item.title}
              </Link>
              <p className="mt-1 text-sm text-muted">
                {(["berita", "kuliner", "wisata", "sejarah", "budaya", "legenda"] as string[]).includes(item.channel)
                  ? `${channelLabel(item.channel as Channel, lang)} · `
                  : ""}
                disimpan{" "}
                {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(item.savedAt)}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Hapus “${item.title}” dari tersimpan`}
              onClick={() => removeBookmark(item.slug)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-danger hover:text-danger focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div>
        <Button variant="ghost" onClick={clearBookmarks}>
          Hapus semua tersimpan
        </Button>
      </div>
    </div>
  );
}
