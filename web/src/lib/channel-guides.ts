// Panduan detail kanal budaya/sejarah/wisata/kuliner/legenda — ditulis
// iTAP dari sumber resmi/tepercaya yang ditautkan di tiap kanal (dicek
// 19 Des 2026). Harga dan jam buka hanya dicantumkan bila ada di sumber
// resmi; selebihnya diarahkan ke dinas terkait agar tidak menyesatkan.
// Artikel produksi ada di database — panduan ini lapisan konteks kanal,
// bukan pengganti isi artikel.

import type { Channel } from "./types";
import type { OfficialLink } from "@/components/official-links";

export type GuideSection = { title: string; body: string[] };
export type ChannelGuide = {
  intro: string[];
  sections: GuideSection[];
  tips: string[];
  dinas: OfficialLink[];
  sources: OfficialLink[];
};

const DISPAR_BELITUNG: OfficialLink = { href: "https://dispar.belitung.go.id/2026/11/", label: "Dinas Pariwisata Kab. Belitung" };
const PEMKAB_BELITUNG: OfficialLink = { href: "https://portal.belitung.go.id", label: "Portal Pemkab Belitung" };
const PEMKAB_BELTIM: OfficialLink = { href: "https://beltim.go.id/news", label: "Pemkab Belitung Timur (Lawang Beltim)" };
const DISPARBUDKEPORA: OfficialLink = { href: "https://disparbudkepora.babelprov.go.id/detail-post/pariwisata-babel-hadapi-dampak-global-wydia-kemala-sari-soroti-strategi-adaptasi-di-podcast-“bangka", label: "Disparbudkepora Provinsi Babel" };
const GEOPARK: OfficialLink = { href: "https://belitonggeopark.id/", label: "Belitong UNESCO Global Geopark" };
const MUSEUM: OfficialLink = { href: "https://dispar.belitung.go.id/museum-tanjung-pandan/", label: "Museum Tanjung Pandan (info resmi Dispar)" };
const DATA_BELITUNG: OfficialLink = { href: "https://data.belitung.go.id/faq", label: "Belitung Satu Data" };
const DATA_UMKM_BELITUNG: OfficialLink = { href: "https://data.belitung.go.id/organization/dinas-koperasi-usaha-kecil-menengah-perdagangan-dan-tenaga-kerja-kabupaten-belitung", label: "Data UMKM DKUKMPTK Belitung" };
const DATA_UMKM_BELTIM: OfficialLink = { href: "https://data.beltim.go.id/sl/organization/dinas-tenaga-kerja-koperasi-usaha-kecil-dan-menengah-kab-belitung-timur", label: "Data UMKM Disnakerkop UKM Beltim" };
const SDI_BELTIM: OfficialLink = { href: "https://sdi.beltim.go.id/", label: "Satu Data Belitung Timur" };
const DINDIK_BELTIM: OfficialLink = { href: "https://dindik.beltim.go.id/", label: "Dinas Pendidikan Kab. Belitung Timur" };
const PPID_BELITUNG: OfficialLink = { href: "https://ppid.belitung.go.id/page?slug=daftar-informasi-publik", label: "PPID Kab. Belitung" };
const PPID_BELTIM: OfficialLink = { href: "https://beltim.go.id/ppid/dip-utama", label: "PPID Kab. Belitung Timur" };
// Tautan panduan Dispar Kab. Belitung (terverifikasi 19 Des 2026):
const DISPAR_MAKAN_BEDULANG: OfficialLink = { href: "https://dispar.belitung.go.id/", label: "Makan Bedulang (Dispar Belitung)" };
const DISPAR_TANJUNG_PENDAM: OfficialLink = { href: "https://dispar.belitung.go.id/pantai-tanjung-pendam/", label: "Pantai Tanjung Pendam 08.00–23.00, tiket Rp3.000 (Dispar Belitung)" };
const DISPAR_BATU_MENTAS: OfficialLink = { href: "https://dispar.belitung.go.id/", label: "Batu Mentas (Dispar Belitung)" };
const DISPAR_KULINER_KHAS: OfficialLink = { href: "https://dispar.belitung.go.id/", label: "Kuliner khas Belitung (Dispar Belitung)" };

export const CHANNEL_GUIDES: Partial<Record<Channel, ChannelGuide>> = {
  wisata: {
    intro: [
      "Belitung adalah pulau granit di lepas pantai timur Sumatra, bagian dari Provinsi Kepulauan Bangka Belitung, terbagi dua kabupaten: Belitung (ibu kota Tanjungpandan) dan Belitung Timur (ibu kota Manggar). Ciri khasnya pantai pasir putih dengan bongkahan granit raksasa, laut jernih, dan pulau-pulau kecil yang bisa dijelajahi dengan perahu nelayan.",
      "Seluruh pulau berstatus UNESCO Global Geopark (Belitong Geopark), jadi wisata di sini bukan cuma pantai: ada geosite, bekas tambang timah dan kaolin, museum, dan kampung budaya. Pintu masuk utama Bandara H.A.S. Hanandjoeddin (TJQ) di Tanjungpandan dan Pelabuhan Tanjung Pandan; Belitung Timur dicapai lewat darat dari Tanjungpandan ke Manggar.",
    ],
    sections: [
      {
        title: "Kawasan pantai barat & pulau (Kab. Belitung)",
        body: [
          "Pantai Tanjung Tinggi di Sijuk terkenal dengan formasi granit besar di tepi laut dan menjadi lokasi syuting film Laskar Pelangi. Dari kawasan Tanjung Kelayang, perahu wisata berangkat ke pulau-pulau kecil seperti Pulau Lengkuas yang memiliki mercusuar peninggalan Belanda, Pulau Kepayang, Pulau Burung, dan Pulau Batu Berlayar. Pantai Tanjung Pendam di Tanjungpandan adalah pantai kota untuk sore hari dan kuliner tepi laut.",
          "Danau Kaolin adalah bekas galian kaolin yang terisi air berwarna biru toska — pemandangan fotogenik, tetapi airnya bekas tambang sehingga tidak untuk berenang. Untuk aktivitas air, perhatikan musim angin dan gelombang; cek halaman Cuaca & Gelombang iTAP dan tanya operator perahu setempat sebelum berangkat.",
        ],
      },
      {
        title: "Belitung Timur: Manggar, Gantung, dan Laskar Pelangi",
        body: [
          "Di Belitung Timur, Pantai Serdang dan Pantai Nyiur Melambai di Manggar menjadi andalan, sementara Gantung dikenal sebagai kampung halaman Andrea Hirata: ada replika SD Muhammadiyah Gantung dan Museum Kata Andrea Hirata. Manggar juga dijuluki Kota 1001 Warung Kopi — budaya ngopi yang hidup sampai malam.",
          "Situs alam dan budaya lain yang sering dikunjungi antara lain Vihara Dewi Kwan Im di Damar, Rumah Adat Belitung, dan kawasan Batu Baginda di Membalong. Jam buka dan tarif resmi tiap objek bisa berubah; konfirmasi ke Dinas Pariwisata atau pengelola sebelum berangkat, jangan berpatokan pada blog lama.",
        ],
      },
      {
        title: "Akses & perencanaan",
        body: [
          "Rute pesawat ke TJQ dan kapal ke Tanjung Pandan dirangkum di halaman Transportasi iTAP beserta link resmi operatornya. Di dalam pulau, pilihan transport adalah sewa mobil/motor, ojek, dan perahu wisata dari dermaga Tanjung Kelayang atau Tanjung Binga; sepakati harga dan rute sebelum berangkat dan utamakan operator lokal berizin.",
        ],
      },
    ],
    tips: [
      "Cek cuaca dan tinggi gelombang sebelum island hopping; musim angin barat membuat laut lebih berombak.",
      "Bawa uang tunai untuk perahu, parkir, dan warung kecil; sinyal dan pembayaran nontunai tidak selalu tersedia di pulau kecil.",
      "Jaga kebersihan pantai dan jangan memanjat granit yang licin; beberapa geosite adalah kawasan lindung Geopark.",
      "Untuk rombongan dan kunjungan resmi, hubungi Dinas Pariwisata Kab. Belitung atau Pemkab Belitung Timur lewat link resmi di bawah.",
      "Jam/tiket resmi Dispar Belitung (dicek 19 Des 2026): Pantai Tanjung Pendam 08.00–23.00 WIB tiket Rp3.000; Museum Tanjung Pandan 08.00–16.00 WIB. Batu Mentas di Badau juga dipandu halaman Dispar — cek link resmi di bawah sebelum berangkat.",
    ],
    dinas: [DISPAR_BELITUNG, DISPAR_TANJUNG_PENDAM, MUSEUM, DISPAR_BATU_MENTAS, GEOPARK, PEMKAB_BELTIM, DISPARBUDKEPORA],
    sources: [DISPAR_BELITUNG, DISPAR_TANJUNG_PENDAM, MUSEUM, DISPAR_BATU_MENTAS, GEOPARK, PEMKAB_BELITUNG, PEMKAB_BELTIM],
  },
  kuliner: {
    intro: [
      "Kuliner Belitung adalah perpaduan Melayu pesisir dan pengaruh Tionghoa serta warisan tambang timah. Hidangan paling dikenal adalah Mie Belitung: mi kuning dengan kuah udang kental manis-gurih, kentang, tauge, emping, dan sambal. Pasangannya yang wajib dicoba adalah gangan, sup ikan berkuah kuning asam pedas dengan nanas.",
      "Di Belitung Timur, budaya warung kopi Manggar adalah kuliner sekaligus ruang sosial: kopi diseduh dan dinikmati pelan-pelan, ditemani kudapan. Oleh-oleh khas antara lain kerupuk ikan, sambal lingkung, kemplang, dan madu hutan Belitung.",
    ],
    sections: [
      {
        title: "Hidangan khas yang perlu dikenal",
        body: [
          "Selain Mie Belitung dan gangan, ada suto (soto khas Belitung), berego (kue beras kukus berkuah santan), ketupat kandar, lempah darat, dan aneka olahan hasil laut segar di kawasan pantai. Makanan adat yang muncul pada acara tertentu antara lain dulang berisi lauk dalam tradisi makan bedulang, simbol kebersamaan masyarakat Melayu Belitung.",
          "Harga di warung dan rumah makan berubah-ubah dan iTAP tidak menampilkan harga yang tidak terverifikasi. Untuk kepastian, tanya langsung ke penjual; untuk data UMKM kuliner dan sertifikasi halal, lihat dataset resmi DKUKMPTK Belitung dan Disnakerkop UKM Beltim pada link di bawah.",
        ],
      },
      {
        title: "UMKM kuliner & oleh-oleh",
        body: [
          "Kedua kabupaten belum memiliki situs mandiri dinas koperasi/UKM yang aktif; data resmi UMKM (jumlah per kecamatan, sertifikat halal, koperasi) diterbitkan lewat portal Satu Data masing-masing kabupaten, dan berita kegiatannya terbit di portal pemkab. Pelaku UMKM yang ingin naik kelas dapat memantau pelatihan dan pendampingan dari kanal resmi tersebut.",
        ],
      },
    ],
    tips: [
      "Tanya tingkat pedas dan bahan alergen (udang, kacang) sebelum memesan; kuah Mie Belitung berbasis udang.",
      "Beli oleh-oleh dari produsen lokal berlabel jelas; periksa tanggal kedaluwarsa dan izin edar PIRT/BPOM pada kemasan.",
      "Warung kopi Manggar paling hidup pagi dan malam; datanglah untuk ngobrol, bukan sekadar minum kopi.",
    ],
    dinas: [DISPAR_KULINER_KHAS, DISPAR_MAKAN_BEDULANG, DATA_UMKM_BELITUNG, DATA_UMKM_BELTIM, PEMKAB_BELITUNG, PEMKAB_BELTIM],
    sources: [DISPAR_KULINER_KHAS, DISPAR_MAKAN_BEDULANG, DATA_UMKM_BELITUNG, DATA_UMKM_BELTIM, DISPAR_BELITUNG],
  },
  sejarah: {
    intro: [
      "Sejarah Belitung dibentuk oleh jalur pelayaran Selat Karimata, kerajaan-kerajaan Melayu, dan terutama timah. Pada masa kolonial Belanda, penambangan timah skala besar mengubah pulau ini menjadi kawasan industri tambang dengan kota, pelabuhan, rel, dan permukiman pekerja yang jejaknya masih terlihat sampai sekarang.",
      "Sebelum era timah, Belitung berada dalam lingkup kerajaan-kerajaan lokal seperti Badau, Balok, Belantu, dan Buding. Nama Belitung sendiri dikaitkan dengan kata billiton dalam catatan lama; pulau ini lama menjadi persinggahan pelayaran antara Jawa, Sumatra, dan Semenanjung Malaya.",
    ],
    sections: [
      {
        title: "Jejak timah dan kota tua",
        body: [
          "Museum Tanjung Pandan (UPT Museum Pemkab Belitung) menyimpan koleksi alat pertambangan timah, artefak budaya, dan peninggalan sejarah; menurut halaman resmi Dinas Pariwisata, museum di Jl. Melati No. 41A Tanjungpandan ini buka setiap hari pukul 08.00–16.00 WIB. Mercusuar Pulau Lengkuas adalah peninggalan navigasi Belanda yang masih menjadi penanda pelayaran.",
          "Di Belitung Timur, Manggar tumbuh sebagai kota tambang timah; bangunan dan kawasan kota tuanya menyimpan memori era perusahaan tambang. Danau Kaolin dan kolong-kolong bekas galian di berbagai tempat adalah lanskap pascatambang yang kini menjadi objek wisata sekaligus pengingat dampak ekologis penambangan.",
        ],
      },
      {
        title: "Geopark dan warisan bumi",
        body: [
          "Status Belitong sebagai UNESCO Global Geopark menautkan sejarah manusia dengan sejarah bumi: granit Belitung adalah bagian dari sabuk granit Asia Tenggara yang terbentuk ratusan juta tahun lalu. Situs resmi Belitong Geopark memuat geosite, keanekaragaman hayati, dan budaya yang menjadi dasar status tersebut.",
          "Untuk dokumen dan data resmi sejarah/daerah, gunakan PPID kedua kabupaten dan portal Satu Data; iTAP mencantumkan kredit sumber pada tiap artikel dan tidak mengarang tanggal atau angka yang belum terverifikasi.",
        ],
      },
    ],
    tips: [
      "Mulai dari Museum Tanjung Pandan untuk konteks, baru jelajahi situs lapangan seperti Lengkuas dan kota tua Manggar.",
      "Hormati situs cagar budaya: jangan memindahkan artefak, corat-coret, atau masuk area terlarang.",
      "Peneliti dan pelajar dapat mengajukan permohonan informasi resmi lewat PPID Kab. Belitung / Kab. Belitung Timur.",
    ],
    dinas: [MUSEUM, GEOPARK, DATA_BELITUNG, SDI_BELTIM, PPID_BELITUNG, PPID_BELTIM],
    sources: [MUSEUM, GEOPARK, PEMKAB_BELITUNG, PEMKAB_BELTIM],
  },
  budaya: {
    intro: [
      "Budaya Belitung berakar pada masyarakat Melayu pesisir dengan pengaruh Tionghoa, Bugis, dan pendatang era tambang. Bahasa Melayu Belitung (base Belitong) dipakai sehari-hari dengan kosakata dan intonasi khas; ungkapan seperti \"kamek\" dan \"sidak\" adalah penanda identitas yang masih hidup.",
      "Tradisi yang masih dijalankan antara lain Maras Taun (syukuran panen), makan bedulang, Beripat Beregong, tari Campak, dan musik gambus serta dambus. Di sisi lain, vihara tua seperti Vihara Dewi Kwan Im di Damar menunjukkan keberagaman yang sudah lama hidup berdampingan di pulau ini.",
    ],
    sections: [
      {
        title: "Tradisi, seni, dan perayaan",
        body: [
          "Maras Taun adalah perayaan syukur masyarakat agraris Belitung atas hasil panen, diisi doa, makan bersama, dan pertunjukan. Makan bedulang menyajikan hidangan dalam dulang besar untuk disantap bersama, melambangkan kesetaraan dan kebersamaan. Tari Campak adalah tari pergaulan muda-mudi yang diiringi musik dan pantun bersahut.",
          "Jadwal perayaan adat mengikuti kalender desa dan pengumuman pemkab/dinas; iTAP tidak menampilkan tanggal acara yang belum diumumkan resmi. Pantau portal Pemkab Belitung, Lawang Beltim, dan Disparbudkepora Provinsi untuk agenda budaya yang terkonfirmasi.",
        ],
      },
      {
        title: "Bahasa dan identitas Belitong",
        body: [
          "Kanal ini juga memuat cerita lagu daerah, pantun, dan kosakata Belitong. Untuk pembelajaran formal, Dinas Pendidikan Kab. Belitung Timur menerbitkan layanan dan berita pendidikan di situs resminya; urusan kebudayaan di Beltim berada pada dinas pariwisata/kebudayaan setempat yang publikasinya terbit lewat portal pemkab.",
        ],
      },
    ],
    tips: [
      "Saat menghadiri acara adat, berpakaian sopan dan minta izin sebelum memotret orang atau ritual.",
      "Dukung seniman dan sanggar lokal dengan mengundang pertunjukan resmi, bukan sekadar menonton gratis.",
      "Konfirmasi jadwal festival ke dinas/portal pemkab; tanggal di media sosial sering berubah.",
    ],
    dinas: [DISPAR_MAKAN_BEDULANG, DISPAR_BELITUNG, PEMKAB_BELTIM, DISPARBUDKEPORA, DINDIK_BELTIM],
    sources: [GEOPARK, PEMKAB_BELITUNG, PEMKAB_BELTIM, DISPARBUDKEPORA],
  },
  legenda: {
    intro: [
      "Cerita rakyat Belitung hidup dari mulut ke mulut: kisah Batu Baginda, putri dan raja-raja lama, sampai cerita asal-usul tempat. Kanal ini menyajikan legenda sebagai warisan tutur — dibedakan jelas dari fakta sejarah, dan kredit sumbernya dicantumkan pada tiap cerita.",
      "Di era modern, novel Laskar Pelangi karya Andrea Hirata dari Gantung, Belitung Timur, membawa nama pulau ini ke dunia; kisah anak-anak SD Muhammadiyah Gantung kini menjadi bagian dari identitas budaya Belitung yang diceritakan ulang ke generasi berikutnya.",
    ],
    sections: [
      {
        title: "Cara membaca kanal ini",
        body: [
          "Legenda adalah cerita yang dipercaya dan diwariskan masyarakat; unsur gaib di dalamnya adalah bagian dari tradisi, bukan klaim fakta. Untuk fakta sejarah yang terverifikasi, baca kanal Sejarah dan tautan museum/geopark di sana.",
        ],
      },
    ],
    tips: [
      "Ceritakan kembali legenda dengan menyebut sumbernya; jangan mengubahnya menjadi klaim sejarah.",
      "Kunjungi Museum Kata Andrea Hirata dan replika SD Muhammadiyah di Gantung untuk konteks Laskar Pelangi.",
    ],
    dinas: [DISPAR_BELITUNG, PEMKAB_BELTIM, GEOPARK],
    sources: [GEOPARK, PEMKAB_BELTIM, DISPAR_BELITUNG],
  },
};
