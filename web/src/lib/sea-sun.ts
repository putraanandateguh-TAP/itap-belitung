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
}

function waveLabel(h: number): string {
  if (h < 0.5) return "Tenang";
  if (h < 1.25) return "Rendah";
  if (h < 2.5) return "Sedang";
  return "Tinggi";
}

async function fetchWave(): Promise<WaveInfo | null> {
  try {
    const url =
      `https://marine-api.open-meteo.com/v1/marine?latitude=${SEA_LAT}&longitude=${SEA_LNG}` +
      `&hourly=wave_height&timezone=Asia%2FJakarta&forecast_days=1`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      hourly?: { time?: string[]; wave_height?: (number | null)[] };
    };
    const times = json.hourly?.time ?? [];
    const heights = json.hourly?.wave_height ?? [];
    const nowHour = new Intl.DateTimeFormat("en-CA", {
      hour: "2-digit", hour12: false, timeZone: "Asia/Jakarta",
    }).format(new Date());
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
    const idx = times.findIndex((t) => t === `${today}T${nowHour}:00`);
    const h = idx >= 0 ? heights[idx] : heights.find((v) => v !== null);
    if (h === null || h === undefined || Number.isNaN(h)) return null;
    return { heightM: Math.round(h * 10) / 10, label: waveLabel(h) };
  } catch {
    return null;
  }
}

export const getWaveCached = unstable_cache(fetchWave, ["wave-belitung"], {
  revalidate: 3600,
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
