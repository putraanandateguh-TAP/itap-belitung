"use client";

// Tombol simpan artikel — bookmark LOKAL perangkat (localStorage), bukan
// akun. Daftarnya di /artikel/tersimpan. Lihat lib/local-library.ts.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { isBookmarked, toggleBookmark, LOCAL_LIBRARY_EVENT } from "@/lib/local-library";

export function BookmarkButton({
  slug,
  title,
  channel,
}: {
  slug: string;
  title: string;
  channel: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isBookmarked(slug));
    sync();
    window.addEventListener(LOCAL_LIBRARY_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LOCAL_LIBRARY_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => setSaved(toggleBookmark({ slug, title, channel }))}
        className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-accent ${
          saved
            ? "border-accent bg-turquoise-soft text-turquoise-ink"
            : "border-line-input bg-canvas text-ink hover:bg-surface"
        }`}
      >
        {saved ? (
          <BookmarkCheck className="size-4" aria-hidden="true" />
        ) : (
          <Bookmark className="size-4" aria-hidden="true" />
        )}
        {saved ? "Tersimpan" : "Simpan artikel"}
      </button>
      {saved && (
        <Link
          href="/artikel/tersimpan"
          className="text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Lihat daftar tersimpan
        </Link>
      )}
    </span>
  );
}
