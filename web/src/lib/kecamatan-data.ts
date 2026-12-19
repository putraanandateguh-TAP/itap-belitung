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
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Pantai Serdang; Galeri Maritim Belitung Timur",
    "komoditi": "Perikanan tangkap (desa nelayan)",
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Bentaian Jaya",
    "penduduk": 1631,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Buku Limau",
    "penduduk": 874,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Pulau Buku Limau (snorkeling/diving terumbu karang)",
    "komoditi": "Ikan asin dan ikan segar",
    "budaya": "Budaya Bugis pesisir, Makan Bedulang"
  },
  {
    "kecamatan": "Manggar",
    "desa": "Kelubi",
    "penduduk": 2770,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Geosite Batu Begalang, Desa Wisata Kelubi",
    "komoditi": "Olahan buah kelubi; budidaya arwana perak",
    "budaya": "Makan Bedulang Bakul Randau"
  },
  {
    "kecamatan": "Manggar",
    "desa": "Kurnia Jaya",
    "penduduk": 5581,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Lalang",
    "penduduk": 5206,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Pantai Nyiur Melambai, Pantai Olivier, Bukit Samak (Desa Wisata/Budaya Lalang)",
    "komoditi": null,
    "budaya": "Hadrah Maindi, Festival Nepak Belulang, Selamat Laut/Kampong, Berebut Lawang"
  },
  {
    "kecamatan": "Manggar",
    "desa": "Lalang Jaya",
    "penduduk": 3653,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": "Telur ayam petelur (BUMDes)",
    "budaya": null
  },
  {
    "kecamatan": "Manggar",
    "desa": "Mekar Jaya",
    "penduduk": 3113,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Waterboom Wisata Sungai Manggar",
    "komoditi": null,
    "budaya": "Selamat Kampong 1 Muharram"
  },
  {
    "kecamatan": "Manggar",
    "desa": "Padang",
    "penduduk": 7982,
    "pendudukSumber": "BPS Beltim, Kecamatan Manggar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Batu Penyu",
    "penduduk": 5370,
    "pendudukSumber": "BPS Beltim, Kecamatan Gantung Dalam Angka 2025, Tabel 3.1 (Kemendagri Semester II 2024)",
    "wisata": "Pantai Gusong Cine; Cagar Budaya Batu Penyu",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Gantung",
    "penduduk": 6455,
    "pendudukSumber": "BPS Beltim, Kecamatan Gantung Dalam Angka 2025, Tabel 3.1 (Kemendagri Semester II 2024)",
    "wisata": null,
    "komoditi": "Budidaya arwana perak",
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Jangkar Asam",
    "penduduk": 1735,
    "pendudukSumber": "BPS Beltim, Kecamatan Gantung Dalam Angka 2025, Tabel 3.1 (Kemendagri Semester II 2024)",
    "wisata": "Gunong Medang (ziarah)",
    "komoditi": null,
    "budaya": "Maras Taun; ziarah Gunong Medang"
  },
  {
    "kecamatan": "Gantung",
    "desa": "Lenggang",
    "penduduk": 4794,
    "pendudukSumber": "BPS Beltim, Kecamatan Gantung Dalam Angka 2025, Tabel 3.1 (Kemendagri Semester II 2024)",
    "wisata": "Replika SD Laskar Pelangi; Museum Kata Andrea Hirata; Kampung Ahok; Bendungan Pice",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Lilangan",
    "penduduk": 3846,
    "pendudukSumber": "BPS Beltim, Kecamatan Gantung Dalam Angka 2025, Tabel 3.1 (Kemendagri Semester II 2024)",
    "wisata": "Kawasan Gunung Duren",
    "komoditi": "Kopi Lilangan",
    "budaya": null
  },
  {
    "kecamatan": "Gantung",
    "desa": "Limbongan",
    "penduduk": 1651,
    "pendudukSumber": "BPS Beltim, Kecamatan Gantung Dalam Angka 2025, Tabel 3.1 (Kemendagri Semester II 2024)",
    "wisata": "Geosite Gunong Lumut, Desa Wisata Limbongan",
    "komoditi": "Songket Limbongan",
    "budaya": "Lesong Ketintong, Gambus, Teater Lanun, Maras Taun"
  },
  {
    "kecamatan": "Gantung",
    "desa": "Selingsing",
    "penduduk": 7084,
    "pendudukSumber": "BPS Beltim, Kecamatan Gantung Dalam Angka 2025, Tabel 3.1 (Kemendagri Semester II 2024)",
    "wisata": "Kampong Reklamasi Selinsing (edu-ecotourism bekas tambang)",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Dendang",
    "desa": "Balok",
    "penduduk": 2238,
    "pendudukSumber": "BPS Beltim, Kecamatan Dendang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Situs Makam Raja Balok, Desa Wisata Balok",
    "komoditi": "Tepung mocafa singkong",
    "budaya": "Marastaun, Silat Sambut, Becampak, Lesong Santok"
  },
  {
    "kecamatan": "Dendang",
    "desa": "Dendang",
    "penduduk": 2010,
    "pendudukSumber": "BPS Beltim, Kecamatan Dendang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": "Budidaya kerapu",
    "budaya": null
  },
  {
    "kecamatan": "Dendang",
    "desa": "Jangkang",
    "penduduk": 3407,
    "pendudukSumber": "BPS Beltim, Kecamatan Dendang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": "Kelapa sawit",
    "budaya": null
  },
  {
    "kecamatan": "Dendang",
    "desa": "Nyuruk",
    "penduduk": 3241,
    "pendudukSumber": "BPS Beltim, Kecamatan Dendang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Agrowisata Wangi Hijau; Air Terjun Marsilla; Kampong Seni Nyuruk",
    "komoditi": "Kelapa wangi pandan",
    "budaya": "Kampong Seni Nyuruk"
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Buding",
    "penduduk": 2985,
    "pendudukSumber": "BPS Beltim, Kecamatan Kelapa Kampit Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Geosite Pulau Keran; Museum Buding; Air Panas Buding; Makam Raja Buding",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Cendil",
    "penduduk": 1699,
    "pendudukSumber": "BPS Beltim, Kecamatan Kelapa Kampit Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Geosite Pantai Batu Pulas; Hutan Kerangas; Kampong Mangguru",
    "komoditi": "Terasi mengguru, madu hutan, anyaman",
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Mayang",
    "penduduk": 3345,
    "pendudukSumber": "BPS Beltim, Kecamatan Kelapa Kampit Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Pantai Sengaran; Agrowisata Durian Mayang",
    "komoditi": "Durian",
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Mentawak",
    "penduduk": 4060,
    "pendudukSumber": "BPS Beltim, Kecamatan Kelapa Kampit Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Bukit Pangkuan",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Pembaharuan",
    "penduduk": 3071,
    "pendudukSumber": "BPS Beltim, Kecamatan Kelapa Kampit Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Kelapa Kampit",
    "desa": "Senyubuk",
    "penduduk": 4314,
    "pendudukSumber": "BPS Beltim, Kecamatan Kelapa Kampit Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Geosite Open Pit Nam Salu (UNESCO Global Geopark)",
    "komoditi": null,
    "budaya": "Makan Bedulang Desa Wisata Geologi Senyubuk"
  },
  {
    "kecamatan": "Damar",
    "desa": "Air Kelik",
    "penduduk": 2165,
    "pendudukSumber": "BPS Beltim, Kecamatan Damar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Burong Mandi",
    "penduduk": 1534,
    "pendudukSumber": "BPS Beltim, Kecamatan Damar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Pantai Burong Mandi; Vihara Dewi Kwan Im; Pantai Bukit Batu",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Mempaya",
    "penduduk": 2294,
    "pendudukSumber": "BPS Beltim, Kecamatan Damar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Danau Mempaya (bekas tambang timah)",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Mengkubang",
    "penduduk": 3590,
    "pendudukSumber": "BPS Beltim, Kecamatan Damar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Damar",
    "desa": "Sukamandi",
    "penduduk": 4123,
    "pendudukSumber": "BPS Beltim, Kecamatan Damar Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Pantai Tambak; Geosite Garumedang",
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Aik Madu",
    "penduduk": 1064,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Renggiang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": "Madu; nanas dan dodol nanas",
    "budaya": null
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Lintang",
    "penduduk": 3072,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Renggiang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Geosite Tebat Rasau",
    "komoditi": "Budidaya arwana",
    "budaya": "Makan Bedulang gangan ikan Tebat Rasau"
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Renggiang",
    "penduduk": 1953,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Renggiang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": null,
    "komoditi": null,
    "budaya": null
  },
  {
    "kecamatan": "Simpang Renggiang",
    "desa": "Simpang Tiga",
    "penduduk": 1621,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Renggiang Dalam Angka 2024, Tabel 3.1 (Kemendagri Semester II 2023)",
    "wisata": "Agrowisata Sawah Eks Jepang; Curug Meranti; Desa Wisata Simpang Tiga",
    "komoditi": "Padi sawah; anyaman daun lais",
    "budaya": "Makan Bedulang ikan air tawar"
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Dukong",
    "penduduk": 964,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Pesak Dalam Angka 2023, Tabel 3.1 (Kemendagri Semester II 2022)",
    "wisata": null,
    "komoditi": "Teripang pasir; budidaya kerapu",
    "budaya": null
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Simpang Pesak",
    "penduduk": 3864,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Pesak Dalam Angka 2023, Tabel 3.1 (Kemendagri Semester II 2022)",
    "wisata": "Galeri Desa Simpang Pesak",
    "komoditi": null,
    "budaya": "Maras Taun"
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Tanjung Batu Itam",
    "penduduk": 1844,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Pesak Dalam Angka 2023, Tabel 3.1 (Kemendagri Semester II 2022)",
    "wisata": "Pantai/Geosite Batu Buyong",
    "komoditi": "Budidaya kerapu",
    "budaya": null
  },
  {
    "kecamatan": "Simpang Pesak",
    "desa": "Tanjung Kelumpang",
    "penduduk": 1923,
    "pendudukSumber": "BPS Beltim, Kecamatan Simpang Pesak Dalam Angka 2023, Tabel 3.1 (Kemendagri Semester II 2022)",
    "wisata": "Pantai Punai dan Pulau Punai; Pantai Pulau Pandan",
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


// Pengisian kekosongan Tier A (riset terverifikasi 19 Des 2026): 26 sel
// yang sebelumnya kosong, tiap isian berlabel sumber + tahun di teksnya.
// Rencana/potensi ditandai eksplisit, bukan diklaim sudah beroperasi.
// Hanya mengisi sel kosong; tidak menimpa data sebelumnya.
const TIER_A_FILL: [string, string, "wisata" | "komoditi" | "budaya", string][] = [
  ["Tanjungpandan", "Kota", "wisata", "Gedung Nasional — cagar budaya (penetapan 2021; Dispar Kab. Belitung, dispar.belitung.go.id/gedung-nasional/)"],
  ["Tanjungpandan", "Kota", "budaya", "Kute Festival Makan Besame de Dulang Gede (2026; Setda Kab. Belitung, setda.belitung.go.id)"],
  ["Tanjungpandan", "Pangkal Lalang", "komoditi", "Ecoprint Pratisthaku (2023; DJKN Kemenkeu, djkn.kemenkeu.go.id)"],
  ["Tanjungpandan", "Aik Rayak", "komoditi", "Batik handmade Belitong Geo Park (2023; DJKN Kemenkeu, djkn.kemenkeu.go.id)"],
  ["Membalong", "Lassar", "budaya", "Maras Taun Dusun Ulim (2026; Pemprov Babel, babelprov.go.id)"],
  ["Sijuk", "Sijuk", "komoditi", "Batik/fashion Sepiak (2023; DJKN Kemenkeu, djkn.kemenkeu.go.id)"],
  ["Badau", "Pegantungan", "budaya", "Festival Mancing Bebulus (2024; Portal Pemkab Belitung, portal.belitung.go.id)"],
  ["Manggar", "Baru", "budaya", "Warung kopi / Tugu 1001 Warung Kopi (2019; eLibrary Kemenpar, elibrary.kemenpar.go.id)"],
  ["Manggar", "Lalang", "komoditi", "Cencang Nenas (Jadesta Babel, babel.jadesta.com/desa/budaya_lalang; dicek 19 Des 2026)"],
  ["Manggar", "Mekar Jaya", "komoditi", "Batik Mangrove (Jadesta Kemenpar, jadesta.kemenpar.go.id/desa/waterboom_sungai_manggar; dicek 19 Des 2026)"],
  ["Manggar", "Padang", "wisata", "Pemancingan Kolong Kero (Perda RTRW No. 13/2014; JDIH BPK Babel, babel.bpk.go.id)"],
  ["Gantung", "Lenggang", "budaya", "Laskar Pelangi / Museum Kata Andrea Hirata (Jadesta Kemenpar, jadesta.kemenpar.go.id/desa/lenggang; dicek 19 Des 2026)"],
  ["Gantung", "Lenggang", "komoditi", "Batik De Simpor (2024; PT Timah, timah.com)"],
  ["Gantung", "Selingsing", "budaya", "Suku Sawang / Kawasan Wisata Budaya (RTRW Beltim + Serumpun Pemprov Babel, serumpun.babelprov.go.id; dicek 19 Des 2026)"],
  ["Gantung", "Gantung", "wisata", "Danau Nujau (BPS Beltim / RTRW Beltim; dicek 19 Des 2026)"],
  ["Dendang", "Dendang", "wisata", "RENCANA: sawah apung learning center pascatambang — belum beroperasi (2026; Pemprov Babel, babelprov.go.id)"],
  ["Kelapa Kampit", "Buding", "budaya", "Museum Istiqomah (Indonesia.travel Kemenpar; dicek 19 Des 2026)"],
  ["Kelapa Kampit", "Cendil", "budaya", "Makam kuno Mengguru (Jadesta Babel, babel.jadesta.com/desa/cendil; dicek 19 Des 2026)"],
  ["Kelapa Kampit", "Mentawak", "komoditi", "Kopi robusta (2020; Pemprov Babel, babelprov.go.id)"],
  ["Kelapa Kampit", "Senyubuk", "komoditi", "Kelapa sawit / CPO industri PT SWP — label hati-hati, data direktori industri (BPS Direktori Industri 2019)"],
  ["Kelapa Kampit", "Pembaharuan", "budaya", "Desa Sadar Kerukunan (2018; Kemenag Babel, babel.kemenag.go.id)"],
  ["Damar", "Burong Mandi", "komoditi", "Kerajinan tas, kerupuk ikan, pisang salai (Jadesta Babel, babel.jadesta.com/desa/burong_mandi; dicek 19 Des 2026)"],
  ["Damar", "Burong Mandi", "budaya", "Vihara Dewi Kwan Im (Jadesta Babel, babel.jadesta.com/desa/burong_mandi; dicek 19 Des 2026)"],
  ["Damar", "Sukamandi", "komoditi", "Tambak udang (dataset OSS, data.beltim.go.id, 2020)"],
  ["Simpang Pesak", "Tanjung Kelumpang", "komoditi", "Tambak udang vaname (dataset OSS Beltim, 2020)"],
  ["Simpang Renggiang", "Aik Madu", "wisata", "POTENSI: wisata edukasi madu HKm Gunung Legau — potensi, belum tentu beroperasi (2026; DLHK Pemprov Babel, dlhk.babelprov.go.id)"],
];
for (const [kecName, desaName, field, value] of TIER_A_FILL) {
  const desa = KECAMATAN.find((x) => x.name === kecName)?.desa.find((x) => x.name === desaName);
  if (desa && !desa[field]) desa[field] = value;
}

export const KECAMATAN_SOURCES = [
  { label: "Disdukcapil Kabupaten Belitung — penduduk per desa/kelurahan", href: "https://dukcapil.belitung.go.id/menurut-pendidikan/" },
  { label: "BPS Kabupaten Belitung — Kecamatan Dalam Angka", href: "https://belitungkab.bps.go.id" },
  { label: "BPS Kabupaten Belitung Timur — Kecamatan Dalam Angka", href: "https://belitungtimurkab.bps.go.id" },
  { label: "Satu Data Belitung Timur", href: "https://sdi.beltim.go.id" },
  { label: "Dispar Kab. Belitung — Gedung Nasional", href: "https://dispar.belitung.go.id/gedung-nasional/" },
  { label: "DJKN Kemenkeu — UMKM Belitung (ecoprint/batik)", href: "https://www.djkn.kemenkeu.go.id" },
  { label: "Jadesta Kemenpar — desa wisata/budaya", href: "https://jadesta.kemenpar.go.id" },
  { label: "Jadesta Babel — desa wisata/budaya Beltim", href: "https://babel.jadesta.com" },
  { label: "Pemprov Kep. Bangka Belitung", href: "https://babelprov.go.id" },
  { label: "Portal Data Belitung Timur (dataset OSS)", href: "https://data.beltim.go.id" },
] as const;
