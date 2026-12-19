"use client";

// Riwayat pencarian lokal (localStorage perangkat ini saja, maks 8).
// Chip bisa diklik untuk mencari lagi, dihapus per item, atau semua.
import { useEffect, useState } from "react";
import { History, X } from "lucide-react";
import {
  clearSearchHistory,
  getSearchHistory,
  removeSearchHistoryItem,
  LOCAL_LIBRARY_EVENT,
} from "@/lib/local-library";

export function SearchHistory({ onPick }: { onPick: (query: string) => void }) {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setItems(getSearchHistory());
    sync();
    window.addEventListener(LOCAL_LIBRARY_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LOCAL_LIBRARY_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section aria-label="Pencarian terakhir" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
          <History className="size-4 text-muted" aria-hidden="true" /> Pencarian terakhir
        </h2>
        <button
          type="button"
          onClick={clearSearchHistory}
          className="text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Hapus semua
        </button>
        <span className="text-xs text-muted">Hanya tersimpan di perangkat ini, tidak dikirim ke server.</span>
      </div>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item}
            className="inline-flex items-center rounded-full border border-line bg-surface pl-3 pr-1"
          >
            <button
              type="button"
              onClick={() => onPick(item)}
              className="py-1.5 text-sm font-medium text-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {item}
            </button>
            <button
              type="button"
              aria-label={`Hapus riwayat “${item}”`}
              onClick={() => removeSearchHistoryItem(item)}
              className="flex size-7 items-center justify-center rounded-full text-muted hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
