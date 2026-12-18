"use client";
// Penanda salat berikutnya + hitung mundur realtime (WIB) dari jadwal hari ini.
import { useEffect, useState } from "react";

export function PrayerCountdown({ times }: { times: { label: string; time: string }[] }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  const wib = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  const mins = wib.getHours() * 60 + wib.getMinutes() + wib.getSeconds() / 60;
  const parsed = times
    .filter((t) => !["Imsak", "Terbit", "Duha"].includes(t.label))
    .map((t) => { const [h, m] = t.time.split(":").map(Number); return { ...t, mins: h * 60 + m }; })
    .sort((a, b) => a.mins - b.mins);
  const next = parsed.find((t) => t.mins > mins) ?? parsed[0];
  if (!next) return null;
  let diff = next.mins - mins;
  if (diff < 0) diff += 24 * 60;
  const hh = Math.floor(diff / 60), mm = Math.floor(diff % 60), ss = Math.floor((diff * 60) % 60);
  const clock = wib.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  return (
    <p className="rounded-lg border border-line bg-canvas p-4 text-sm text-ink shadow-card" aria-live="off">
      Sekarang <strong>{clock} WIB</strong> · Salat berikutnya:{" "}
      <strong>{next.label} pukul {next.time} WIB</strong> —{" "}
      {hh > 0 ? `${hh} jam ` : ""}{mm} menit {ss} detik lagi.
    </p>
  );
}
