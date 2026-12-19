// Nomor penting Belitung & Belitung Timur — HANYA nomor yang terverifikasi
// tertulis di sumber resmi (dicek 19 Des 2026). Nomor yang hanya muncul di
// blog/aggregator/dokumen lama TIDAK ditampilkan di sini.
//
// Celah yang belum terverifikasi dari sumber resmi per 19 Des 2026 (jangan
// diisi karangan): BPBD & Damkar Kab. Belitung, Damkar Beltim, IGD/telepon
// RSUD Marsidi Judono & RSUD Muhammad Zein, PDAM kedua kabupaten, Dishub
// kedua kabupaten, KSOP Tanjung Pandan, UPP Manggar, Polres lokal, dan
// status aktivasi 112 di kedua kabupaten. Nomor lokal PSC 119 Belitung
// tidak ditampilkan karena halaman resmi Pemkab menulis dua versi digit
// yang berbeda (0817-4119-119 vs 081741191119) — menunggu konfirmasi
// Dinkes/Pemkab; jalur amannya nomor nasional 119.

export type ImportantNumber = {
  name: string;
  number: string; // tampil persis seperti di sumber
  tel: string; // format tel: tanpa spasi/strip
  note: string;
  sourceLabel: string;
  sourceUrl: string;
  whatsapp?: boolean;
};

export type NumberGroup = {
  id: "nasional" | "belitung" | "belitung-timur";
  title: string;
  desc: string;
  numbers: ImportantNumber[];
};

export const NUMBERS_VERIFIED_AT = "19 Desember 2026";

export const IMPORTANT_NUMBER_GROUPS: NumberGroup[] = [
  {
    id: "nasional",
    title: "Darurat & layanan nasional",
    desc: "Berlaku di Belitung dan Belitung Timur. Dalam keadaan darurat yang mengancam nyawa, hubungi polisi 110, ambulans 119, atau pemadam 113 lebih dulu.",
    numbers: [
      {
        name: "Polri — Call Center",
        number: "110",
        tel: "110",
        note: "Kejahatan, kecelakaan, gangguan keamanan. Disosialisasikan Polda Kep. Bangka Belitung.",
        sourceLabel: "Tribrata News Polda Babel",
        sourceUrl: "https://tribratanews.babel.polri.go.id/2026/11/20/dekat-dengan-masyarakat-bhabinkamtibmas-desa-pugul-sampaikan-imbauan-kamtibmas/",
      },
      {
        name: "Ambulans / gawat darurat kesehatan",
        number: "119",
        tel: "119",
        note: "Nomor nasional ambulans dan Public Safety Center (PSC) 119.",
        sourceLabel: "Kementerian Perhubungan",
        sourceUrl: "https://nusantara.kemenhub.go.id/nataru-2026",
      },
      {
        name: "Pemadam kebakaran",
        number: "113",
        tel: "113",
        note: "Nomor nasional pemadam kebakaran. Nomor lokal Damkar Belitung/Beltim belum terverifikasi dari sumber resmi.",
        sourceLabel: "Kementerian Perhubungan",
        sourceUrl: "https://nusantara.kemenhub.go.id/nataru-2026",
      },
      {
        name: "Basarnas / Pos SAR Belitung",
        number: "115",
        tel: "115",
        note: "Kecelakaan laut, kapal bermasalah, orang hilang di perairan Belitung dan Belitung Timur.",
        sourceLabel: "Basarnas Pangkalpinang",
        sourceUrl: "https://pangkalpinang.basarnas.go.id/berita/basarnas-evakuasi-enam-nelayan-korban-kapal-mati-mesin-di-perairan-pulau-siadong-belitung-timur",
      },
      {
        name: "WhatsApp Pos SAR Belitung",
        number: "0811-7810-115",
        tel: "+628117810115",
        note: "Jalur WhatsApp resmi yang disampaikan Koordinator Pos SAR Belitung.",
        sourceLabel: "Basarnas Pangkalpinang",
        sourceUrl: "https://pangkalpinang.basarnas.go.id/berita/basarnas-evakuasi-enam-nelayan-korban-kapal-mati-mesin-di-perairan-pulau-siadong-belitung-timur",
        whatsapp: true,
      },
      {
        name: "BNPB Pusdalops — bencana",
        number: "117",
        tel: "117",
        note: "Pusat pengendalian operasi BNPB, siaga 24 jam untuk laporan bencana.",
        sourceLabel: "BNPB",
        sourceUrl: "https://bnpb.go.id/tugas-dan-fungsi-bnpb",
      },
      {
        name: "BPBD Provinsi Kep. Bangka Belitung",
        number: "0811-7818-600",
        tel: "+628117818600",
        note: "Kontak darurat bencana daerah tingkat provinsi (bukan BPBD kabupaten).",
        sourceLabel: "BPBD Provinsi Babel",
        sourceUrl: "https://bpbd.babelprov.go.id/detail-post/perkuat-kesiapsiagaan-daerah-bpbd-prov-babel-salurkan-dukungan-peralatan-kebencanaan-di-parit-lalang",
      },
      {
        name: "PLN Contact Center",
        number: "123",
        tel: "123",
        note: "Gangguan listrik, token, dan layanan pelanggan PLN. Dari HP tambahkan kode area (0719)123 bila 123 tidak tersambung.",
        sourceLabel: "PLN",
        sourceUrl: "https://www.pln.co.id/uang-jaminan-langganan-id",
      },
      {
        name: "Kemenhub Contact Center",
        number: "151",
        tel: "151",
        note: "Transportasi, pelabuhan (KSOP Tanjung Pandan / UPP Manggar), dan keselamatan perjalanan. WhatsApp 0811-2011-151.",
        sourceLabel: "Kementerian Perhubungan",
        sourceUrl: "https://nusantara.kemenhub.go.id/nataru-2026",
      },
      {
        name: "Bandara — InJourney Airports",
        number: "172",
        tel: "172",
        note: "Contact center 24 jam bandara InJourney Airports, termasuk Bandara H.A.S. Hanandjoeddin (TJQ). WhatsApp 0816-770-172.",
        sourceLabel: "InJourney Airports",
        sourceUrl: "https://ppid.injourneyairports.id/news/injourney-airports-contact-center-service-retains-top-ranking-in-indonesia-20261201-132759",
      },
      {
        name: "Darurat terpadu 112",
        number: "112",
        tel: "112",
        note: "Nomor tunggal darurat nasional. Per 19 Des 2026 belum ada bukti resmi 112 sudah aktif di Belitung/Belitung Timur — bila tidak tersambung, pakai 110/119/113 di atas.",
        sourceLabel: "Kementerian Perhubungan",
        sourceUrl: "https://nusantara.kemenhub.go.id/nataru-2026",
      },
    ],
  },
  {
    id: "belitung",
    title: "Kabupaten Belitung (Tanjungpandan)",
    desc: "Nomor lokal Kabupaten Belitung yang terverifikasi dari sumber resmi. Nomor BPBD, Damkar, IGD RSUD, PDAM, Dishub, dan KSOP setempat belum ditemukan di sumber resmi — gunakan nomor nasional di atas untuk keadaan darurat.",
    numbers: [
      {
        name: "RSUD dr. H. Marsidi Judono — Unit Layanan Pengaduan (WhatsApp)",
        number: "0877-3524-5888",
        tel: "+6287735245888",
        note: "Pengaduan layanan rumah sakit, BUKAN nomor IGD. Untuk gawat darurat hubungi 119.",
        sourceLabel: "Besadu Pemkab Belitung",
        sourceUrl: "https://besadu.belitung.go.id/tanggapan/detailTanggapan/1858",
        whatsapp: true,
      },
      {
        name: "UDD PMI Kabupaten Belitung",
        number: "(0719) 21585",
        tel: "+6271921585",
        note: "Unit Donor Darah PMI di Tanjung Pandan — kebutuhan darah dan donor.",
        sourceLabel: "PMI — Ayo Donor",
        sourceUrl: "https://ayodonor.pmi.or.id/kontakpmi.php",
      },
      {
        name: "Pemkab Belitung — Sekretariat Daerah",
        number: "(0719) 21338",
        tel: "+6271921338",
        note: "Telepon Sekretariat Daerah Kabupaten Belitung (jam kerja). Faks (0719) 21339.",
        sourceLabel: "Setda Kabupaten Belitung",
        sourceUrl: "https://setda.belitung.go.id/wp-content/uploads/2026/04/Press-Release-Sosialisasi-Strategi-Pengelolaan-Penyu.pdf",
      },
    ],
  },
  {
    id: "belitung-timur",
    title: "Kabupaten Belitung Timur (Manggar)",
    desc: "Nomor lokal Kabupaten Belitung Timur yang terverifikasi dari sumber resmi. Nomor Damkar, IGD RSUD Muhammad Zein, PDAM, dan PSC 119 Beltim belum ditemukan di sumber resmi — gunakan nomor nasional di atas untuk keadaan darurat.",
    numbers: [
      {
        name: "BPBD Kabupaten Belitung Timur — darurat kebakaran lahan 24 jam",
        number: "0878-6977-5023",
        tel: "+6287869775023",
        note: "Laporan darurat kebakaran hutan dan lahan (karhutla), disediakan 24 jam menurut Pemkab Beltim.",
        sourceLabel: "Pemkab Belitung Timur (Lawang Beltim)",
        sourceUrl: "https://beltim.go.id/news/2026-kasus-karhutla-beltim-tertinggi-i3I02",
      },
      {
        name: "UPT Puskesmas Manggar",
        number: "(0719) 9310017",
        tel: "+627199310017",
        note: "Puskesmas Manggar, Dinas Kesehatan Kabupaten Belitung Timur.",
        sourceLabel: "Pemkab Belitung Timur",
        sourceUrl: "https://beltim.go.id/storage/file/8L5yc2HkNtuTwLVS3vGwlq0BeDfRHHcBBygI9sxL.pdf",
      },
      {
        name: "Puskesmas Manggar — SMS/WA pengaduan",
        number: "0821-8126-8019",
        tel: "+6282181268019",
        note: "Jalur pengaduan layanan Puskesmas Manggar.",
        sourceLabel: "Pemkab Belitung Timur",
        sourceUrl: "https://beltim.go.id/storage/file/8L5yc2HkNtuTwLVS3vGwlq0BeDfRHHcBBygI9sxL.pdf",
        whatsapp: true,
      },
    ],
  },
];
