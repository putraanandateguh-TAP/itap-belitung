/* Service worker iTAP Belitung — PWA offline jujur (feature recovery v2.1).
 *
 * Prinsip keamanan/privasi:
 * - HANYA GET same-origin yang ditangani; selain itu lewat apa adanya.
 * - /api/** TIDAK PERNAH di-cache (data harian, auth, data pribadi).
 * - Halaman akun/auth/chat/redaksi TIDAK PERNAH di-cache.
 * - Navigasi halaman publik: network-first (selalu segar bila online),
 *   cache hanya cadangan offline. Data harga/cuaca tidak disajikan basi
 *   selama ada koneksi.
 * - Aset statis ber-hash (/_next/static/) cache-first; gambar publik
 *   stale-while-revalidate. Audio musik tidak di-cache (besar, streaming).
 * - Update terkontrol: versi baru menunggu; halaman menampilkan tombol
 *   "Muat ulang" yang mengirim SKIP_WAITING. Cache lama dibersihkan saat
 *   activate. Naikkan VERSION setiap mengubah file ini.
 */
"use strict";

const VERSION = "v1";
const SHELL_CACHE = `itap-shell-${VERSION}`;
const PAGE_CACHE = `itap-pages-${VERSION}`;
const ASSET_CACHE = `itap-assets-${VERSION}`;
const KNOWN_CACHES = [SHELL_CACHE, PAGE_CACHE, ASSET_CACHE];

const PRECACHE = [
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
];

// Prefix halaman publik yang boleh jadi cadangan offline.
const CACHEABLE_PAGE_PREFIXES = [
  "/kanal/",
  "/artikel/",
  "/budaya",
  "/info-harian",
  "/kurs",
  "/harga-pangan",
  "/lowongan",
  "/jasa",
  "/produk",
  "/kedai",
  "/undangan",
  "/cari",
  "/privasi",
  "/ketentuan",
];

// Tidak pernah disentuh cache: API, auth, akun, dan permukaan privat.
const NEVER_CACHE_PREFIXES = [
  "/api/",
  "/masuk",
  "/pengaturan",
  "/akun",
  "/chat",
  "/kontributor",
  "/redaksi",
  "/verifikasi",
  "/hapus-akun",
  "/audio/",
];

function isNeverCache(pathname) {
  return NEVER_CACHE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p));
}

function isCacheablePage(pathname) {
  if (pathname === "/") return true;
  return CACHEABLE_PAGE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE)),
  );
  // Sengaja TIDAK skipWaiting otomatis: update menunggu persetujuan
  // pengguna lewat banner (pesan SKIP_WAITING), kecuali instalasi pertama
  // (tidak ada controller lama, browser langsung mengaktifkan).
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.startsWith("itap-") && !KNOWN_CACHES.includes(k)).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    // Simpan hanya respons publik yang sukses dan tidak dialihkan
    // (redirect bisa berarti gerbang login — jangan cache itu).
    if (response.ok && !response.redirected && response.type === "basic") {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const offline = await caches.match("/offline.html");
    if (offline) return offline;
    return new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

async function cacheFirstAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok && response.type === "basic") {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isNeverCache(url.pathname)) return; // jaringan langsung, tanpa cache

  if (request.mode === "navigate") {
    if (isCacheablePage(url.pathname)) {
      event.respondWith(networkFirstPage(request));
    }
    // Navigasi lain (mis. /jual-beli, /ai): jaringan langsung; browser
    // menampilkan halaman offline bawaannya bila gagal — lebih jujur
    // daripada menyajikan salinan basi halaman dinamis.
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirstAsset(request));
    return;
  }

  if (
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/og.png" ||
    url.pathname === "/icon.png" ||
    url.pathname === "/apple-icon.png" ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(staleWhileRevalidate(request));
  }
  // Sisanya (termasuk RSC payload /_next/data dan fetch halaman):
  // jaringan langsung, tidak di-cache.
});
