"use client";

import { useEffect } from "react";

// Beacon penghitung view artikel (sekali per sesi) + penanda sudah dibaca.
// Berjalan saat halaman artikel benar-benar tampil di browser — BUKAN saat
// prefetch (komponen ini tidak di-mount saat prefetch), jadi prefetch tidak
// pernah menghitung view. Dan BUKAN di server saat render: RPC increment
// lambat (~0,6–2 dtk) dan dulu menahan halaman artikel; sebagai beacon
// latensi itu tidak terasa pengguna.
// Alur: bila cookie itap_read_<slug> belum ada → POST /api/articles/:slug/view
// (server menghitung + memasang cookie di respons) → pasang juga cookie di
// sini saat POST sukses. Bila cookie sudah ada, tidak ada POST.
export default function ReadMarker({ slug }: { slug: string }) {
  useEffect(() => {
    const name = `itap_read_${slug}`;
    const hasCookie = document.cookie.split(";").some((c) => c.trim().startsWith(`${name}=`));
    if (hasCookie) return;
    let cancelled = false;
    fetch(`/api/articles/${slug}/view`, { method: "POST" })
      .then((res) => {
        if (!cancelled && res.ok) {
          document.cookie = `${name}=1; path=/; SameSite=Lax`;
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [slug]);
  return null;
}
