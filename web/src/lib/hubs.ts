// Peta kelompok terpadu iTAP (19 Des 2026, perintah Teguh): semua hal
// berkaitan dikelompokkan dalam 6 hub supaya pengunjung klik satu tab dan
// semua yang nyambung ada di situ. Ini SATU sumber peta navigasi —
// homepage Jelajahi, pil header, menu, footer, dan halaman hub membaca
// dari sini. Konten tetap di halaman asalnya (tidak diduplikasi); hub
// hanya mengelompokkan tautan + ringkasan, jadi tidak ada data basi dobel.

export type HubItem = {
  href: string;
  label: string;
  labelEn: string;
  desc: string;
  /** Kunci ikon lucide, dipetakan di components/hub-ui.tsx. */
  icon: string;
  /** Tautan silang: item ini juga relevan di hub lain. */
  alsoIn?: string[];
  /** Sub-bagian di dalam hub (judul seksi kartu). */
  section?: string;
};

export type Hub = {
  slug: string;
  label: string;
  labelEn: string;
  short: string;
  desc: string;
  icon: string;
  img: string;
  tone: string;
  items: HubItem[];
};

export const HUBS: Hub[] = [
  {
    slug: "cuaca-info",
    label: "Cuaca & Info Harian",
    labelEn: "Weather & Daily Info",
    short: "Cuaca & Info",
    desc: "Cuaca, gelombang, jadwal salat, gempa, CCTV publik, nomor penting, plus ekonomi & harga hari ini — semua info harian dalam satu tab.",
    icon: "cloud-sun",
    img: "/images/konten/pantai-tanjung-pendam.webp",
    tone: "bg-turquoise-soft text-turquoise-ink",
    items: [
      { href: "/info-harian", label: "Ringkasan Info Harian", labelEn: "Daily Info Summary", desc: "Semua info hari ini dalam satu halaman.", icon: "calendar" },
      { href: "/info-harian/cuaca", label: "Cuaca & Gelombang", labelEn: "Weather & Waves", desc: "Prakiraan BMKG dan tinggi gelombang laut.", icon: "waves" },
      { href: "/info-harian/salat", label: "Jadwal Salat", labelEn: "Prayer Times", desc: "Jadwal salat dan matahari terbit–terbenam WIB.", icon: "moon" },
      { href: "/info-harian/gempa", label: "Gempa BMKG", labelEn: "Earthquakes", desc: "Gempa terbaru dan yang dirasakan.", icon: "activity" },
      { href: "/info-harian/cctv", label: "CCTV Publik", labelEn: "Public CCTV", desc: "29 kamera portal resmi Pemkab Belitung.", icon: "cctv" },
      { href: "/info-harian/darurat", label: "Nomor Penting & Darurat", labelEn: "Important Numbers", desc: "Polisi, ambulans, damkar, SAR, RSUD — Belitung & Beltim.", icon: "siren", alsoIn: ["layanan-publik"] },
      // Ekonomi & harga hari ini BUKAN Data Belitung (koreksi Teguh
      // 19 Des 2026): kurs/IHSG/pangan/BBM/lowongan tinggal di sini.
      { href: "/kurs", label: "Kurs, IHSG & Emas", labelEn: "Rates, Index & Gold", desc: "USD e-Rate BCA, IHSG, emas Antam, BI.", icon: "coins", section: "Ekonomi & Harga Hari Ini" },
      { href: "/harga-pangan", label: "Harga Pangan", labelEn: "Food Prices", desc: "Harga pangan PIHPS Bank Indonesia.", icon: "shopping-basket", section: "Ekonomi & Harga Hari Ini" },
      { href: "/info-harian/bbm", label: "Harga BBM", labelEn: "Fuel Prices", desc: "Harga BBM dan tautan MyPertamina resmi.", icon: "fuel", section: "Ekonomi & Harga Hari Ini" },
      { href: "/lowongan", label: "Lowongan Kerja", labelEn: "Jobs", desc: "Lowongan Belitung & Babel berkredit sumber.", icon: "briefcase", section: "Ekonomi & Harga Hari Ini" },
    ],
  },
  {
    slug: "wisata-geopark",
    label: "Wisata & Geopark",
    labelEn: "Tourism & Geopark",
    short: "Wisata & Geopark",
    desc: "Destinasi wisata, geosite Belitong UNESCO Global Geopark, kebun agrowisata, dan rencana trip pesawat–kapal.",
    icon: "palmtree",
    img: "/images/konten/pantai-tanjung-kelayang.webp",
    tone: "bg-turquoise-soft text-turquoise-ink",
    items: [
      { href: "/kanal/wisata", label: "Wisata Belitung", labelEn: "Belitung Tourism", desc: "Panduan dan cerita destinasi wisata kedua kabupaten.", icon: "palmtree" },
      { href: "/direktori?kategori=geosite", label: "Geosite & Geopark", labelEn: "Geosites & Geopark", desc: "24 geosite resmi Belitong UNESCO Global Geopark.", icon: "gem" },
      { href: "/direktori?kategori=wisata", label: "Direktori Wisata", labelEn: "Tourism Directory", desc: "Alamat + Google Maps tempat wisata terverifikasi.", icon: "map-pin" },
      { href: "/direktori?kategori=budaya", label: "Situs & Budaya", labelEn: "Heritage & Culture Sites", desc: "Masjid/kelenteng tua, museum, makam kuno, desa budaya.", icon: "drama" },
      { href: "/direktori?kategori=kebun", label: "Kebun & Agrowisata", labelEn: "Gardens & Agrotourism", desc: "Kebun dan agrowisata desa yang nyata.", icon: "sprout" },
      { href: "/direktori", label: "Direktori Lokasi Lengkap", labelEn: "Full Location Directory", desc: "90 entri, 12 kecamatan Kepulauan Belitung.", icon: "compass" },
      { href: "/info-harian/transport", label: "Rencana Trip: Pesawat & Kapal", labelEn: "Trip: Flights & Ferries", desc: "Maskapai, Express Bahari, PELNI — tautan resmi operator.", icon: "route" },
    ],
  },
  {
    slug: "kuliner-umkm",
    label: "Kuliner & UMKM",
    labelEn: "Food & Local Business",
    short: "Kuliner & UMKM",
    desc: "Kuliner lokal, kedai, direktori UMKM, jual beli warga, produk digital, dan jasa iTAP.",
    icon: "utensils",
    img: "/images/konten/mie-belitung.webp",
    tone: "bg-coral-soft text-coral-ink",
    items: [
      { href: "/kanal/kuliner", label: "Kuliner Lokal", labelEn: "Local Food", desc: "Mie Belitung, gangan, dan rasa khas Belitong.", icon: "utensils" },
      { href: "/kedai", label: "Kedai Baso Aci iTAP", labelEn: "iTAP Kedai", desc: "Menu, lokasi, GrabFood & GoFood.", icon: "store" },
      { href: "/direktori?kategori=umkm", label: "Direktori UMKM", labelEn: "SME Directory", desc: "Usaha lokal terverifikasi + Google Maps.", icon: "store", alsoIn: ["layanan-publik"] },
      { href: "/jual-beli", label: "Jual Beli Warga", labelEn: "Community Marketplace", desc: "Iklan jual beli masyarakat Belitung.", icon: "shopping-basket" },
      { href: "/produk", label: "Produk Digital", labelEn: "Digital Products", desc: "Ebook, prompt, dan produk digital iTAP.", icon: "package" },
      { href: "/jasa", label: "Jasa Digital & Website UMKM", labelEn: "Digital Services", desc: "Jasa website, chatbot, dan video AI untuk UMKM.", icon: "briefcase" },
      { href: "/undangan", label: "Undangan Digital", labelEn: "Digital Invitations", desc: "Buat undangan digital gratis.", icon: "mail" },
    ],
  },
  {
    slug: "cerita-belitong",
    label: "Cerita Belitong",
    labelEn: "Belitong Stories",
    short: "Cerita Belitong",
    desc: "Sejarah, budaya, legenda, dan berita lokal berkredit sumber — cerita Pulau Belitung.",
    icon: "landmark",
    img: "/images/konten/pulau-lengkuas.webp",
    tone: "bg-sand text-surface-dark",
    items: [
      { href: "/kanal/sejarah", label: "Sejarah", labelEn: "History", desc: "Jejak granit, kerajaan, dan masa timah Belitung.", icon: "landmark" },
      { href: "/kanal/budaya", label: "Budaya", labelEn: "Culture", desc: "Adat, tradisi, dan kesenian Belitong.", icon: "drama" },
      { href: "/budaya", label: "Budaya Belitung", labelEn: "Belitung Culture", desc: "Koleksi cerita budaya Belitung.", icon: "book" },
      { href: "/kanal/legenda", label: "Legenda", labelEn: "Legends", desc: "Legenda dan cerita rakyat pulau.", icon: "scroll" },
      { href: "/berita", label: "Semua Berita", labelEn: "All News", desc: "Seluruh berita berkredit sumber + tautan aslinya.", icon: "newspaper" },
      { href: "/kanal/berita", label: "Kanal Berita", labelEn: "News Channel", desc: "Berita terbaru dari redaksi iTAP.", icon: "newspaper" },
    ],
  },
  {
    slug: "layanan-publik",
    label: "Layanan Publik",
    labelEn: "Public Services",
    short: "Layanan Publik",
    desc: "Pelayanan publik Belitung & Belitung Timur: Capil, perizinan/NIB, BeSAdu, SP4N-LAPOR, dan nomor penting.",
    icon: "building",
    img: "/images/konten/geopark-belitong.webp",
    tone: "bg-navy-soft text-surface-dark",
    items: [
      { href: "/pelayanan-publik", label: "Akses Pelayanan Publik", labelEn: "Public Service Access", desc: "35 layanan resmi kedua kabupaten, alamat + Maps + tautan resmi.", icon: "building" },
      { href: "/pelayanan-publik", label: "Capil: KTP, KK, Akta", labelEn: "Civil Registry", desc: "Disdukcapil Belitung & Beltim di halaman pelayanan publik.", icon: "id-card" },
      { href: "/pelayanan-publik", label: "Perizinan & NIB UMKM", labelEn: "Permits & Business ID", desc: "DPMPTSP dan OSS untuk usaha warga.", icon: "file-check", alsoIn: ["kuliner-umkm"] },
      { href: "https://besadu.belitung.go.id", label: "BeSAdu — Pengaduan Belitung", labelEn: "BeSAdu Complaints", desc: "Belitung Saluran Aspirasi dan Pengaduan, Diskominfo.", icon: "megaphone" },
      { href: "https://www.lapor.go.id", label: "SP4N-LAPOR! Beltim", labelEn: "SP4N-LAPOR", desc: "Pengaduan resmi Belitung Timur via lapor.go.id.", icon: "megaphone" },
      { href: "/info-harian/darurat", label: "Nomor Penting & Darurat", labelEn: "Important Numbers", desc: "Nomor instansi dan darurat terverifikasi.", icon: "siren", alsoIn: ["cuaca-info"] },
    ],
  },
  {
    slug: "data-belitung",
    label: "Data Belitung",
    labelEn: "Belitung Data",
    short: "Data Belitung",
    desc: "Tentang Belitungnya sendiri: profil kedua kabupaten, geografi dan pulau-pulau, 12 kecamatan, penduduk, geosite & Geopark, tambang timah, kebun, dan direktori lokasi — sumber resmi BPS, Satu Data, pemkab, dan Geopark.",
    icon: "chart",
    img: "/images/konten/pantai-serdang-pantai-burung-mandi.webp",
    tone: "bg-navy-soft text-surface-dark",
    items: [
      { href: "/data-belitung/kecamatan", label: "12 Kecamatan & Desa", labelEn: "12 Districts & Villages", desc: "88 desa/kelurahan: penduduk, wisata, komoditi, budaya per desa.", icon: "map-pin", section: "Wilayah & Direktori" },
      { href: "/direktori", label: "Direktori Lokasi Kepulauan Belitung", labelEn: "Location Directory", desc: "90 entri terverifikasi, 12 kecamatan, alamat + Google Maps.", icon: "map-pin", section: "Wilayah & Direktori" },
      { href: "/direktori?kategori=wisata", label: "Pulau & Destinasi Daerah", labelEn: "Islands & Destinations", desc: "Pantai, pulau, museum, rumah adat kedua kabupaten.", icon: "palmtree", section: "Wilayah & Direktori", alsoIn: ["wisata-geopark"] },
      { href: "/direktori?kategori=geosite", label: "Geosite & Geopark Belitong", labelEn: "Geosites & Geopark", desc: "24 geosite resmi Belitong UNESCO Global Geopark.", icon: "gem", section: "Alam & Geopark", alsoIn: ["wisata-geopark"] },
      { href: "/direktori?kategori=tambang", label: "Tambang Timah Terverifikasi", labelEn: "Verified Tin Mining", desc: "Unit resmi PT Timah dan situs heritage, konteks keselamatan.", icon: "pickaxe", section: "Alam & Geopark" },
      { href: "/direktori?kategori=kebun", label: "Kebun, Pertanian & Agrowisata", labelEn: "Gardens & Agriculture", desc: "Kebun lada dan agrowisata desa yang nyata.", icon: "sprout", section: "Alam & Geopark", alsoIn: ["wisata-geopark"] },
      { href: "https://belitungkab.bps.go.id", label: "BPS Kabupaten Belitung", labelEn: "Statistics Belitung", desc: "Statistik resmi: penduduk, kecamatan, Belitung Dalam Angka.", icon: "chart", section: "Statistik Resmi (BPS & Satu Data)" },
      { href: "https://belitungtimurkab.bps.go.id", label: "BPS Kabupaten Belitung Timur", labelEn: "Statistics East Belitung", desc: "Statistik resmi: penduduk, kecamatan, Beltim Dalam Angka.", icon: "chart", section: "Statistik Resmi (BPS & Satu Data)" },
      { href: "https://sdi.beltim.go.id", label: "Satu Data Belitung Timur", labelEn: "One Data East Belitung", desc: "Portal data resmi Pemkab Beltim + publikasi statistik.", icon: "database", section: "Statistik Resmi (BPS & Satu Data)" },
      { href: "https://portal.belitungkab.go.id", label: "Portal Pemkab Belitung", labelEn: "Belitung Regency Portal", desc: "Profil dan informasi resmi Kabupaten Belitung.", icon: "building", section: "Profil Daerah", alsoIn: ["layanan-publik"] },
      { href: "https://beltim.go.id", label: "Lawang Beltim — Portal Beltim", labelEn: "East Belitung Portal", desc: "Profil dan layanan digital Kabupaten Belitung Timur.", icon: "building", section: "Profil Daerah", alsoIn: ["layanan-publik"] },
    ],
  },
];

export function hubBySlug(slug: string): Hub | undefined {
  return HUBS.find((h) => h.slug === slug);
}

/** Hub pemilik sebuah path (untuk indikator aktif navigasi). */
export function hubForPath(pathname: string): Hub | undefined {
  // Kecocokan terpanjang menang supaya /info-harian/transport masuk
  // Wisata (rencana trip), bukan Cuaca & Info.
  let best: Hub | undefined;
  let bestLen = -1;
  for (const hub of HUBS) {
    if (pathname === `/jelajah/${hub.slug}`) return hub;
    for (const item of hub.items) {
      const p = item.href.split("?")[0];
      if (!p.startsWith("/")) continue;
      if ((pathname === p || pathname.startsWith(p + "/")) && p.length > bestLen) {
        best = hub;
        bestLen = p.length;
      }
    }
  }
  return best;
}
