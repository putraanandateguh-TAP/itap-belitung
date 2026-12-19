// Data 12 kecamatan Kepulauan Belitung per desa/kelurahan (19 Des 2026).
// Daftar desa: kode wilayah Kemendagri. Penduduk Kab. Belitung: tabel
// resmi Disdukcapil Kab. Belitung (dukcapil.belitung.go.id/menurut-
// pendidikan, diakses 19 Des 2026; tahun data tidak tercantum di halaman
// sumber, total kabupaten 183.353 jiwa). Penduduk Beltim + wisata/
// komoditi/budaya per desa diisi hanya yang terverifikasi sumber resmi;
// kolom kosong tampil "data belum terverifikasi", tidak dikarang.

export type Desa = {
  name: string;
  kind: "Desa" | "Kelurahan";
  penduduk?: number;
  pendudukSumber?: string;
  wisata?: string;
  komoditi?: string;
  budaya?: string;
};

export type Kecamatan = {
  name: string;
  kabupaten: "Belitung" | "Belitung Timur";
  kode: string;
  desa: Desa[];
};

const DUKCAPIL_BEL = "Disdukcapil Kab. Belitung (diakses 19 Des 2026)";
const d = (name: string, penduduk: number): Desa => ({ name, kind: "Desa", penduduk, pendudukSumber: DUKCAPIL_BEL });
const k = (name: string, penduduk: number): Desa => ({ name, kind: "Kelurahan", penduduk, pendudukSumber: DUKCAPIL_BEL });
const v = (name: string): Desa => ({ name, kind: "Desa" });

export const KECAMATAN: Kecamatan[] = [
  {
    name: "Tanjungpandan", kabupaten: "Belitung", kode: "19.02.01",
    desa: [
      k("Kota", 4048), k("Parit", 5466), d("Buluh Tumbang", 4017), d("Perawas", 4877),
      k("Lesung Batang", 6820), k("Pangkal Lalang", 12477), d("Dukong", 5975),
      d("Juru Seberang", 2573), k("Tanjungpendam", 5306), d("Air Saga", 11432),
      k("Paal Satu", 8313), d("Air Merbau", 7722), d("Aik Pelempang Jaya", 6548),
      d("Aik Ketekok", 5362), d("Aik Rayak", 9690), k("Kampong Damai", 3888),
    ],
  },
  {
    name: "Membalong", kabupaten: "Belitung", kode: "19.02.02",
    desa: [
      d("Membalong", 4831), d("Perpat", 1870), d("Lassar", 3320), d("Simpang Rusa", 2958),
      d("Kembiri", 2821), d("Bantan", 2751), d("Tanjung Rusa", 2067), d("Mentigi", 1440),
      d("Pulau Seliu", 1061), d("Pulau Sumedang", 511), d("Gunung Riting", 1336), d("Padang Kandis", 1250),
    ],
  },
  {
    name: "Selat Nasik", kabupaten: "Belitung", kode: "19.02.03",
    desa: [d("Selat Nasik", 2288), d("Petaling", 652), d("Suak Gual", 921), d("Pulau Gersik", 2071)],
  },
  {
    name: "Sijuk", kabupaten: "Belitung", kode: "19.02.04",
    desa: [
      d("Sijuk", 3127), d("Batu Itam", 2543), d("Terong", 2712), d("Air Seruk", 5821),
      d("Tanjung Binga", 6247), d("Air Selumar", 3268), d("Sungai Padang", 2336),
      d("Keciput", 2546), d("Pelepak Pute", 1885), d("Tanjong Tinggi", 1100),
    ],
  },
  {
    name: "Badau", kabupaten: "Belitung", kode: "19.02.05",
    desa: [
      d("Badau", 3478), d("Air Batu Buding", 1429), d("Sungai Samak", 2327),
      d("Kacang Butor", 2589), d("Cerucuk", 2012), d("Pegantungan", 1963), d("Ibul", 1308),
    ],
  },
  {
    name: "Manggar", kabupaten: "Belitung Timur", kode: "19.06.01",
    desa: ["Baru", "Bentaian Jaya", "Buku Limau", "Kelubi", "Kurnia Jaya", "Lalang", "Lalang Jaya", "Mekar Jaya", "Padang"].map(v),
  },
  {
    name: "Gantung", kabupaten: "Belitung Timur", kode: "19.06.02",
    desa: ["Batu Penyu", "Gantung", "Jangkar Asam", "Lenggang", "Lilangan", "Limbongan", "Selingsing"].map(v),
  },
  {
    name: "Dendang", kabupaten: "Belitung Timur", kode: "19.06.03",
    desa: ["Balok", "Dendang", "Jangkang", "Nyuruk"].map(v),
  },
  {
    name: "Kelapa Kampit", kabupaten: "Belitung Timur", kode: "19.06.04",
    desa: ["Buding", "Cendil", "Mayang", "Mentawak", "Pembaharuan", "Senyubuk"].map(v),
  },
  {
    name: "Damar", kabupaten: "Belitung Timur", kode: "19.06.05",
    desa: ["Air Kelik", "Burong Mandi", "Mempaya", "Mengkubang", "Sukamandi"].map(v),
  },
  {
    name: "Simpang Renggiang", kabupaten: "Belitung Timur", kode: "19.06.06",
    desa: ["Aik Madu", "Lintang", "Renggiang", "Simpang Tiga"].map(v),
  },
  {
    name: "Simpang Pesak", kabupaten: "Belitung Timur", kode: "19.06.07",
    desa: ["Dukong", "Simpang Pesak", "Tanjung Batu Itam", "Tanjung Kelumpang"].map(v),
  },
];

// Wisata/komoditi/budaya per desa Kab. Belitung: riset sumber resmi
// (Dispar Belitung, Jadesta Kemenpar, Geopark, RPJMD, BPS) 19 Des 2026.
// Desa tak tercantum = belum terverifikasi.
const BELITUNG_DETAIL: Record<string, [string | null, string | null, string | null]> = {
  "Parit": [
    "Pantai Tanjung Pendam, Museum Tanjungpandan, kawasan kuliner KV Senang",
    null,
    "Warisan sejarah pertambangan timah"
  ],
  "Buluh Tumbang": [
    "Tahura Gunong Lalang",
    "Padi ladang",
    "Buluh Tumbang Fest"
  ],
  "Perawas": [
    "Danau Kaolin (bekas tambang kaolin)",
    "Manggis (sentra)",
    null
  ],
  "Lesung Batang": [
    "Rumah Adat Belitung",
    null,
    "Rumah panggung Melayu, makan bedulang"
  ],
  "Pangkal Lalang": [
    null,
    null,
    "Festival Kelurahan Pangkallalang (bedulang, nasi aruk, Campak)"
  ],
  "Juru Seberang": [
    "Geosite Juru Seberang/Gusong Bugis, ekowisata mangrove",
    "Olahan hasil laut, batik Belitung",
    "Kampung Bugis, ritual laut"
  ],
  "Air Saga": [
    "Suak Parak Mangrove, Sawah Aik Serkuk, Kampong Seni Aik Ranggong",
    "Perikanan tangkap",
    "Festival budaya Melayu Aik Ranggong"
  ],
  "Aik Ketekok": [
    null,
    null,
    "Komplek Timah Aik Ketekok, legenda Kepala Aik"
  ],
  "Membalong": [
    "Situs Ludai & Membalong (makam Raja Belantu)",
    "Lada, kelapa sawit",
    "Makam kuno nisan tipe Aceh, Kerajaan Belantu"
  ],
  "Perpat": [
    "Sawah Kremak di kaki Gunung Kubing",
    "Sapi potong (agropolitan), sawit rakyat",
    null
  ],
  "Lassar": [
    "Ekowisata pulau kecil, mangrove habitat dugong, Taman Kehati",
    "Kepiting rajungan, teripang, sawit rakyat",
    null
  ],
  "Simpang Rusa": [
    "Air Terjun Linsum Kawai (geosite)",
    "Manggis (sentra), lada",
    null
  ],
  "Kembiri": [
    "Agrowisata Kelekak Durian Aik Gede",
    "Durian, sawit rakyat",
    "Teater Dul Mulok, Nirok Nanggok"
  ],
  "Bantan": [
    "Mangrove Sungai Berangan, Festival De' Belantu",
    "Manggis (sentra), sawit rakyat",
    "Maras Taun"
  ],
  "Tanjung Rusa": [
    "Desa Wisata Pesisir: Pantai Merida, susur mangrove, Pulau Kampak",
    "Madu trigona, anyaman lais, kerambah ikan",
    "Kesenian Rudat"
  ],
  "Mentigi": [
    "Pantai Mentigi",
    "Perikanan, sawit, gula aren",
    "Makam Belanta Luday"
  ],
  "Pulau Seliu": [
    "Desa Wisata Pulau Seliu, rumah tua era kopra",
    "Emping, mangga, kepiting rajungan",
    "Akulturasi pribumi–Tionghoa–Eropa era kopra"
  ],
  "Pulau Sumedang": [
    "Mercusuar Pulau Sumedang, wisata bawah laut, penyu sisik",
    "Perikanan tangkap",
    "Masyarakat Bugis & Melayu"
  ],
  "Gunung Riting": [
    "Bukit Batu Telaga Bulan",
    null,
    "Maras Taun, makam Tuk Bidare Pute"
  ],
  "Padang Kandis": [
    "Geosite Batu Baginde, Pantai Teluk Gembira, Penyabong, Batu Lubang",
    "Hasil ikan, madu trigona, olahan nanas",
    "Pesta Nelayan, Maras Taun"
  ],
  "Selat Nasik": [
    "Pantai Pasir Panjang, Monumen Mendanau 1945, rumah adat",
    "Perikanan tangkap & budidaya",
    "Maras Taun, Buang Jong, Campak"
  ],
  "Petaling": [
    "Ekowisata mangrove",
    "Perikanan, karet",
    null
  ],
  "Suak Gual": [
    "Kampung Nelayan Maju, Mercusuar Tanjung Lancor 1883, Pulau Piling",
    "Lada putih, karet, perikanan",
    "Keroncong Stambul Fajar, Muang Jong, Maras Taun"
  ],
  "Pulau Gersik": [
    null,
    "Perikanan tangkap",
    "Masyarakat mayoritas Bugis"
  ],
  "Sijuk": [
    "Masjid Al-Ikhlas 1817, Kelenteng Sijuk, Geosite Lava Bantal Siantu",
    null,
    "Simbol toleransi masjid tua & kelenteng"
  ],
  "Batu Itam": [
    "Batu Pengasah mangrove nipah, susur Sungai Kubu",
    "Keramik Bica, Batik Sepiak, ikan asin",
    "Beselamat laut, hadrah, warisan shipwreck Dinasti Tang"
  ],
  "Terong": [
    "Desa Wisata Kreatif Terong/Aik Rusa Berehun (geosite)",
    "Anyaman, sulam, pertanian",
    "Tari & gambus Sanggar Aik Rusa Berehun"
  ],
  "Air Seruk": [
    "Pemandian Alam Tirta Marundang",
    "Ayam petelur, ikan nila",
    "Campak Kamboja, Kuda Lumping, Marawis"
  ],
  "Tanjung Binga": [
    "Kampung Nelayan Tanjung Binga",
    "Ikan asin unggulan, cumi",
    "Nelayan Bugis, tradisi nube"
  ],
  "Air Selumar": [
    "Geosite Bukit Peramun, Taman Kehati",
    null,
    "Meramu tanaman obat Kubok Peramun"
  ],
  "Sungai Padang": [
    "Pantai Batu Bedil (geosite), susur mangrove",
    "Perkebunan, terasi/belacan, kerupuk ikan",
    "Situs Padang Kelarin, kearifan belacan"
  ],
  "Keciput": [
    "Pantai Tanjung Kelayang, wisata pulau Lengkuas dkk, penangkaran penyu",
    "Madu trigona, hasil laut",
    "Selamat Kampong, Muang Jong, makan bedulang"
  ],
  "Pelepak Pute": [
    "Dusun Balitung (kampung Bali)",
    null,
    "Budaya Hindu Bali: Galungan, Nyepi, pura"
  ],
  "Tanjong Tinggi": [
    "Pantai Tanjung Tinggi (syuting Laskar Pelangi)",
    null,
    null
  ],
  "Badau": [
    "Museum Badau, Batu Mentas, agrowisata nanas & lada",
    "Nanas Badau, lada putih, manggis",
    "Sejarah Kerajaan Badau"
  ],
  "Air Batu Buding": [
    null,
    "Kelapa sawit rakyat",
    "Makam Tuk Semandi"
  ],
  "Sungai Samak": [
    null,
    "Perikanan, sawit plasma",
    null
  ],
  "Kacang Butor": [
    "Geosite Gunung Tajam, Air Terjun Gurok Beraye",
    "Lada putih, manggis, hortikultura",
    "Ziarah makam Syekh Abubakar Abdullah"
  ],
  "Cerucuk": [
    "Situs Kota Tanah (kubur Raja Balok)",
    "Padi sawah, sawit",
    "Festival Kota Tanah, makan bedulang"
  ],
  "Pegantungan": [
    "Pantai Tanjung Ru, pelabuhan ke Leebong & Selat Nasik",
    "Kepiting bakau, hasil laut",
    null
  ],
  "Ibul": [
    "Bukit Pepa Puyo, makam Raja Badau Gunung Lilangan",
    "Padi sawah",
    "Festival Kebudayaan Ibul"
  ]
};
for (const kec of KECAMATAN) {
  if (kec.kabupaten !== "Belitung") continue;
  for (const desa of kec.desa) {
    const det = BELITUNG_DETAIL[desa.name];
    if (!det) continue;
    if (det[0]) desa.wisata = det[0];
    if (det[1]) desa.komoditi = det[1];
    if (det[2]) desa.budaya = det[2];
  }
}

// Data per desa Kab. Belitung Timur: BPS Kecamatan Dalam Angka /
// Kemendagri / sumber resmi dinas (riset 19 Des 2026), null = belum
// terverifikasi.
const BELTIM_DETAIL: { kecamatan: string; desa: string; penduduk: number | null;
  pendudukSumber: string | null; wisata: string | null; komoditi: string | null;
  budaya: string | null }[] = [
  {
    "kecamatan": "Manggar",
    "desa": "Baru",
    "penduduk": 9504,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Pantai Serdang; Pantai Menara; Galeri Maritim Belitung Timur",
    "komoditi": null,
    "budaya": "Batik Kater"
  },
  {
    "kecamatan": "Manggar",
    "desa": "Bentaian Jaya",
    "penduduk": 1631,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Buku Limau",
    "penduduk": 874,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Kelubi",
    "penduduk": 2770,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Kurnia Jaya",
    "penduduk": 5581,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Lalang",
    "penduduk": 5206,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Pantai Nyiur Melambai; Bukit Samak",
    "komoditi": null,
    "budaya": "Festival Nepak Belulang"
  },
  {
    "kecamatan": "Manggar",
    "desa": "Lalang Jaya",
    "penduduk": 3653,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Mekar Jaya",
    "penduduk": 3113,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Padang",
    "penduduk": 7982,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Manggar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Batu Penyu",
    "penduduk": 5300,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Gantung Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Cagar Budaya Batu Penyu",
    "komoditi": null,
    "budaya": "Cagar Budaya Batu Penyu"
  },
  {
    "kecamatan": "Gantung",
    "desa": "Gantung",
    "penduduk": 6353,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Gantung Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Jangkar Asam",
    "penduduk": 1743,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Gantung Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Lenggang",
    "penduduk": 4762,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Gantung Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Replika SD Muhammadiyah Laskar Pelangi; Museum Kata Andrea Hirata; Kampoeng Ahok; Bendungan Pice",
    "komoditi": null,
    "budaya": "Wisata sastra Laskar Pelangi; Batik De Simpor"
  },
  {
    "kecamatan": "Gantung",
    "desa": "Lilangan",
    "penduduk": 3801,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Gantung Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Limbongan",
    "penduduk": 1622,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Gantung Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Selingsing",
    "penduduk": 6925,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Gantung Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Kawasan Wisata Budaya Desa Selinsing",
    "komoditi": null,
    "budaya": "Wisata sastra Desa Selinsing"
  },
  {
    "kecamatan": "Dendang",
    "desa": "Balok",
    "penduduk": 2238,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Dendang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Makam Raja Balok; Kawasan Sejarah Teluk Balok; Situs Balok Lama dan Balok Baru",
    "komoditi": null,
    "budaya": "Situs sejarah Kerajaan Balok"
  },
  {
    "kecamatan": "Dendang",
    "desa": "Dendang",
    "penduduk": 2010,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Dendang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Dendang",
    "desa": "Jangkang",
    "penduduk": 3407,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Dendang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Dendang",
    "desa": "Nyuruk",
    "penduduk": 3241,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Dendang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Galeri dan Kampong Seni Desa Nyuruk",
    "komoditi": null,
    "budaya": "Galeri dan Kampong Seni Desa Nyuruk"
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Buding",
    "penduduk": 2985,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Kelapa Kampit Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Museum Buding; Sumber Air Panas Buding; Makam Raja Buding",
    "komoditi": null,
    "budaya": "Sepen Buding (Warisan Budaya Takbenda, ditetapkan 2018)"
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Cendil",
    "penduduk": 1699,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Kelapa Kampit Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Mayang",
    "penduduk": 3345,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Kelapa Kampit Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Agrowisata Durian Mayang",
    "komoditi": "Durian",
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Mentawak",
    "penduduk": 4060,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Kelapa Kampit Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Agrowisata Bukit Pangkuan",
    "komoditi": "Buah-buahan agrowisata (durian, mangga, rambutan, lengkeng)",
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Pembaharuan",
    "penduduk": 3071,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Kelapa Kampit Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Senyubuk",
    "penduduk": 4314,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Kelapa Kampit Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Open Pit Nam Salu (bekas tambang timah Bukit Ki Karak); Menara Stoven",
    "komoditi": null,
    "budaya": "Sejarah pertambangan timah"
  },
  {
    "kecamatan": "Damar",
    "desa": "Air Kelik",
    "penduduk": 2165,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Damar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Burong Mandi",
    "penduduk": 1534,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Damar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Pantai Burong Mandi",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Mempaya",
    "penduduk": 2294,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Damar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Mengkubang",
    "penduduk": 3590,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Damar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Sukamandi",
    "penduduk": 4123,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Damar Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Desa Wisata Sukamandi",
    "komoditi": null,
    "budaya": "Situs peninggalan pabrik karet Desa Sukamandi"
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Aik Madu",
    "penduduk": 1064,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Renggiang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Lintang",
    "penduduk": 3072,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Renggiang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Desa Wisata Lintang; Geosite Tebat Rasau; Sungai Lenggang",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Renggiang",
    "penduduk": 1953,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Renggiang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Simpang Tiga",
    "penduduk": 1621,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Renggiang Dalam Angka 2024 Tabel 3.1 (Database Kemendagri Semester II 2023)",
    "wisata": "Galeri dan Kampong Seni Desa Simpang Tiga",
    "komoditi": null,
    "budaya": "Maras Taun Dusun Aik Ruak; Galeri dan Kampong Seni Desa Simpang Tiga"
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Dukong",
    "penduduk": 964,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Pesak Dalam Angka 2023 Tabel 3.1 (Database Kemendagri Semester II 2022)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Simpang Pesak",
    "penduduk": 3864,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Pesak Dalam Angka 2023 Tabel 3.1 (Database Kemendagri Semester II 2022)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Tanjung Batu Itam",
    "penduduk": 1844,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Pesak Dalam Angka 2023 Tabel 3.1 (Database Kemendagri Semester II 2022)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Tanjung Kelumpang",
    "penduduk": 1923,
    "pendudukSumber": "BPS Kab. Belitung Timur, Kecamatan Simpang Pesak Dalam Angka 2023 Tabel 3.1 (Database Kemendagri Semester II 2022)",
    "wisata": "Pantai Punai; Desa Wisata Tanjung Kelumpang",
    "komoditi": null,
    "budaya": null
  }
];
for (const row of BELTIM_DETAIL) {
  const kec = KECAMATAN.find((x) => x.name === row.kecamatan);
  const desa = kec?.desa.find((x) => x.name === row.desa);
  if (!desa) continue;
  if (row.penduduk != null) desa.penduduk = row.penduduk;
  if (row.pendudukSumber) desa.pendudukSumber = row.pendudukSumber;
  if (row.wisata) desa.wisata = row.wisata;
  if (row.komoditi) desa.komoditi = row.komoditi;
  if (row.budaya) desa.budaya = row.budaya;
}

export const KECAMATAN_SOURCES = [
  { label: "Disdukcapil Kabupaten Belitung — penduduk per desa/kelurahan", href: "https://dukcapil.belitung.go.id/menurut-pendidikan/" },
  { label: "BPS Kabupaten Belitung — Kecamatan Dalam Angka", href: "https://belitungkab.bps.go.id" },
  { label: "BPS Kabupaten Belitung Timur — Kecamatan Dalam Angka", href: "https://belitungtimurkab.bps.go.id" },
  { label: "Satu Data Belitung Timur", href: "https://sdi.beltim.go.id" },
] as const;
