// Perpustakaan lokal perangkat: riwayat pencarian + bookmark artikel.
// PRIVASI: semua hanya di localStorage perangkat ini — tidak dikirim ke
// server, tidak terikat akun (tabel bookmarks server hanya untuk listing
// jual-beli; bookmark artikel server butuh migrasi skema = izin pemilik).
// Pengguna bisa menghapus per item / semua dari UI.

export interface SavedArticle {
  slug: string;
  title: string;
  channel: string;
  savedAt: number;
}

const HISTORY_KEY = "itap_search_history_v1";
const BOOKMARKS_KEY = "itap_bookmarks_v1";
const MAX_HISTORY = 8;
const MAX_BOOKMARKS = 100;

export const LOCAL_LIBRARY_EVENT = "itap-local-library-changed";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Penyimpanan penuh/diblokir — fitur lokal gagal diam-diam, UI tetap jalan.
  }
  window.dispatchEvent(new Event(LOCAL_LIBRARY_EVENT));
}

/* ---------- Riwayat pencarian ---------- */

export function getSearchHistory(): string[] {
  const items = read<unknown>(HISTORY_KEY, []);
  if (!Array.isArray(items)) return [];
  return items.filter((i): i is string => typeof i === "string" && i.trim().length > 0).slice(0, MAX_HISTORY);
}

export function recordSearch(rawQuery: string) {
  const query = rawQuery.trim().replace(/\s+/g, " ");
  if (query.length < 3) return;
  const current = getSearchHistory();
  // Mengetik bertahap ("belit" -> "belitung") tidak menumpuk riwayat:
  // entri lama yang jadi awalan query baru diganti, bukan ditambah.
  const withoutPrefixes = current.filter(
    (item) => item.toLowerCase() !== query.toLowerCase() && !query.toLowerCase().startsWith(item.toLowerCase()),
  );
  write(HISTORY_KEY, [query, ...withoutPrefixes].slice(0, MAX_HISTORY));
}

export function removeSearchHistoryItem(query: string) {
  write(HISTORY_KEY, getSearchHistory().filter((item) => item !== query));
}

export function clearSearchHistory() {
  write(HISTORY_KEY, []);
}

/* ---------- Bookmark artikel ---------- */

export function getBookmarks(): SavedArticle[] {
  const items = read<unknown>(BOOKMARKS_KEY, []);
  if (!Array.isArray(items)) return [];
  return items
    .filter(
      (i): i is SavedArticle =>
        typeof i === "object" &&
        i !== null &&
        typeof (i as SavedArticle).slug === "string" &&
        typeof (i as SavedArticle).title === "string",
    )
    .slice(0, MAX_BOOKMARKS);
}

export function isBookmarked(slug: string): boolean {
  return getBookmarks().some((b) => b.slug === slug);
}

export function toggleBookmark(article: { slug: string; title: string; channel: string }): boolean {
  const current = getBookmarks();
  if (current.some((b) => b.slug === article.slug)) {
    write(BOOKMARKS_KEY, current.filter((b) => b.slug !== article.slug));
    return false;
  }
  write(
    BOOKMARKS_KEY,
    [{ ...article, savedAt: Date.now() }, ...current].slice(0, MAX_BOOKMARKS),
  );
  return true;
}

export function removeBookmark(slug: string) {
  write(BOOKMARKS_KEY, getBookmarks().filter((b) => b.slug !== slug));
}

export function clearBookmarks() {
  write(BOOKMARKS_KEY, []);
}
