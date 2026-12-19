// CCTV publik resmi Belitung — daftar kamera dari Portal CCTV Kabupaten
// Belitung (cctv.belitung.go.id), diverifikasi hidup 19 Des 2026:
// portal menampilkan "Total 29 CCTV aktif", publik tanpa login, halaman
// detail per kamera berisi pemutar live di portal resminya.
//
// iTAP TIDAK meng-embed stream: belum ada dokumentasi/izin embed resmi
// dari portal, jadi tiap kamera ditautkan ke halaman detail resminya.
// Status "Aktif" mengikuti portal; tayangan bisa offline sewaktu-waktu
// dan label portal bukan jaminan gambar bergerak saat dibuka.
//
// Belitung Timur: per 19 Des 2026 tidak ditemukan portal CCTV publik
// resmi Pemkab Beltim. CCTV SPBU Beltim adalah pengawasan internal
// Forkopimda (bukan publik) — sengaja tidak ditampilkan.

export type CctvCamera = {
  id: number;
  name: string;
  wilayah: "Tanjungpandan" | "Sijuk" | "Membalong";
  kategori: string;
};

export const CCTV_PORTAL = "https://cctv.belitung.go.id/";
export const CCTV_PORTAL_LIST = "https://cctv.belitung.go.id/?page=daftar";
export const CCTV_PORTAL_MAP = "https://cctv.belitung.go.id/?page=peta";
export const CCTV_VERIFIED_AT = "19 Desember 2026";

export function cctvDetailUrl(id: number): string {
  return `https://cctv.belitung.go.id/?page=detail&id=${id}`;
}

// Nama persis seperti tertulis di portal resmi (termasuk ejaan
// "Pangkallalang"). Urutan: wisata/pasar/ruang publik lebih dulu.
export const CCTV_CAMERAS: CctvCamera[] = [
  { id: 4, name: "Pantai Tanjung Tinggi", wilayah: "Sijuk", kategori: "Wisata" },
  { id: 21, name: "Pantai Wisata Tanjung Pendam", wilayah: "Tanjungpandan", kategori: "Wisata" },
  { id: 17, name: "Pendopo Tanjung Kelayang", wilayah: "Sijuk", kategori: "Wisata" },
  { id: 20, name: "Museum Tanjungpandan", wilayah: "Tanjungpandan", kategori: "Wisata" },
  { id: 11, name: "Pasar Tanjungpandan/Jl. Kimting", wilayah: "Tanjungpandan", kategori: "Pasar" },
  { id: 45, name: "Halaman Gedung Nasional 2", wilayah: "Tanjungpandan", kategori: "Ruang Publik" },
  { id: 37, name: "Halte GOR Tanjungpandan", wilayah: "Tanjungpandan", kategori: "Ruang Publik" },
  { id: 29, name: "Kv. Senang Dalam", wilayah: "Tanjungpandan", kategori: "Ruang Publik" },
  { id: 12, name: "Traffic Light Jl. Pemuda", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 9, name: "Traffic Light Pangkallalang", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 41, name: "Traffic Light Rahat", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 23, name: "Simpang Kerjan", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 31, name: "Simpang DPRD", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 43, name: "Simpang Masjid Al Mabrur", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 26, name: "Simpang 4 Sijuk", wilayah: "Sijuk", kategori: "Persimpangan" },
  { id: 13, name: "Traffic Light Simp. Membalong", wilayah: "Membalong", kategori: "Persimpangan" },
  { id: 39, name: "Traffic Light Kp Ujung 2/Sriwijaya", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 35, name: "Traffic Light Rumah Adat 1", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 36, name: "Traffic Light Rumah Adat 2", wilayah: "Tanjungpandan", kategori: "Persimpangan" },
  { id: 32, name: "Traffic Light Terminal", wilayah: "Tanjungpandan", kategori: "Pelabuhan" },
  { id: 33, name: "Traffic Light Terminal 2", wilayah: "Tanjungpandan", kategori: "Pelabuhan" },
  { id: 49, name: "Dinas Perikanan", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
  { id: 40, name: "Kantor Bapenda", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
  { id: 46, name: "Kantor Dekranasda", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
  { id: 42, name: "PKM Tanjungpandan", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
  { id: 30, name: "RSUD Marsidi Judono (Loket)", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
  { id: 38, name: "Simp. Dinas Arpus", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
  { id: 34, name: "Simp. Kantor Pol PP", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
  { id: 50, name: "Simpang PKM Air Saga", wilayah: "Tanjungpandan", kategori: "Perkantoran" },
];
