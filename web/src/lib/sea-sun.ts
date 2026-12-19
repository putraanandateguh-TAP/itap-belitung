// Informasi cepat beranda (desain mockup 19 Des 2026): gelombang laut dan
// matahari terbenam untuk Belitung. Gelombang = data nyata Open-Meteo
// Marine (gratis, tanpa kunci) untuk perairan lepas Tanjung Pandan,
// di-cache 1 jam; gagal = null (kartu tampil jujur, bukan angka karangan).
// Matahari terbenam = perhitungan astronomi (algoritma NOAA ringkas) untuk
// koordinat Tanjung Pandan, jam WIB.
import { unstable_cache } from "next/cache";

// Perairan lepas pantai barat Belitung, dekat Tanjung Pandan.
const SEA_LAT = -2.85;
const SEA_LNG = 107.45;
// Tanjung Pandan.
const LAT = -2.74;
const LNG = 107.63;

export interface WaveInfo {
  heightM: number;
  label: string;
  /** Jam data yang dipakai, "HH.00 WIB" — label waktu update di kartu. */
  timeLabel: string;
}

function waveLabel(h: number): string {
  if (h < 0.5) return "Tenang";
  if (h < 1.25) return "Rendah";
  if (h < 2.5) return "Sedang";
  return "Tinggi";
}

async function fetchWaveOnce(): Promise<WaveInfo | null> {
  const url =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${SEA_LAT}&longitude=${SEA_LNG}` +
    `&hourly=wave_height&timezone=Asia%2FJakarta&forecast_days=2`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    hourly?: { time?: string[]; wave_height?: (number | null)[] };
  };
  const times = json.hourly?.time ?? [];
  const heights = json.hourly?.wave_height ?? [];
  // Jam WIB sekarang sebagai kunci "YYYY-MM-DDTHH" agar bisa dibandingkan
  // leksikografis dengan time[] Open-Meteo (format sama, zona sama).
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", hour12: false, timeZone: "Asia/Jakarta",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const nowKey = `${part("year")}-${part("month")}-${part("day")}T${part("hour") === "24" ? "00" : part("hour")}`;
  // Ambil jam terdekat yang tidak lewat dari sekarang dan nilainya ada;
  // bila semua jam hari ini kosong, jam pertama berikutnya yang ada.
  let best = -1;
  for (let i = 0; i < times.length; i++) {
    if (heights[i] === null || heights[i] === undefined) continue;
    if (times[i].slice(0, 13) <= nowKey) best = i;
    else if (best < 0) { best = i; break; }
    else break;
  }
  if (best < 0) return null;
  const h = heights[best] as number;
  if (Number.isNaN(h)) return null;
  return {
    heightM: Math.round(h * 10) / 10,
    label: waveLabel(h),
    timeLabel: `${times[best].slice(11, 13)}.00 WIB`,
  };
}

async function fetchWave(): Promise<WaveInfo | null> {
  // Retry: kegagalan sesaat (timeout/jaringan) tidak boleh mengosongkan
  // kartu — 19 Des 2026 malam kartu kosong padahal API sehat, karena satu
  // fetch gagal ikut ter-cache 1 jam oleh unstable_cache.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const wave = await fetchWaveOnce();
      if (wave) return wave;
    } catch {
      // coba lagi di bawah
    }
    if (attempt < 2) await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
  }
  return null;
}

// revalidate 15 menit (bukan 1 jam): data memang per jam, dan bila sumber
// benar-benar mati, kekosongan jujur tidak bertahan lama sebelum dicoba lagi.
export const getWaveCached = unstable_cache(fetchWave, ["wave-belitung-v2"], {
  revalidate: 900,
});

function fmtWIBMinutes(total: number): string {
  const m = ((Math.round(total) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;
}

/** Jam matahari terbit + terbenam hari ini (WIB, "HH.MM") di Tanjung Pandan. */
export function sunTimesWIB(date = new Date()): { sunrise: string; sunset: string } {
  const wib = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  const start = new Date(wib.getFullYear(), 0, 0);
  const doy = Math.floor((wib.getTime() - start.getTime()) / 86400000);
  const rad = Math.PI / 180;
  // Deklinasi matahari (Cooper) + sudut jam saat terbenam (zenit 90,833°).
  const decl = -23.44 * Math.cos(rad * (360 / 365) * (doy + 10));
  const cosH =
    (Math.cos(rad * 90.833) - Math.sin(rad * LAT) * Math.sin(rad * decl)) /
    (Math.cos(rad * LAT) * Math.cos(rad * decl));
  const hourAngle = Math.acos(Math.min(1, Math.max(-1, cosH))) / rad; // derajat
  // Koreksi persamaan waktu ringkas (menit).
  const b = rad * (360 / 365) * (doy - 81);
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  // Tengah hari matahari UTC = 12:00 - EOT - 4*bujur (menit).
  // Terbit = tengah hari - 4*sudut jam; terbenam = tengah hari + 4*sudut
  // jam; lalu +7 jam WIB.
  const solarNoonUtc = 720 - eot - 4 * LNG;
  return {
    sunrise: fmtWIBMinutes(solarNoonUtc - 4 * hourAngle + 420),
    sunset: fmtWIBMinutes(solarNoonUtc + 4 * hourAngle + 420),
  };
}

/** Jam matahari terbenam hari ini (WIB, "HH.MM") di Tanjung Pandan. */
export function sunsetWIB(date = new Date()): string {
  return sunTimesWIB(date).sunset;
}
