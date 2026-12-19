"use client";

// Pembuat undangan LOKAL (feature recovery v2.1, bagian aman tanpa DB/
// pembayaran): isi formulir -> pratinjau -> bagikan sebagai teks WhatsApp
// atau unduh satu file HTML mandiri yang bisa dikirim ke tamu.
// Batasan jujur (ditulis juga di UI): TIDAK ada tautan publik, RSVP,
// ucapan, atau amplop digital — itu butuh database + keputusan pemilik
// (roadmap §3.5). Draf hanya tersimpan di localStorage perangkat ini.
import { useEffect, useMemo, useState } from "react";
import { Copy, Download, MessageCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";

type TemplateId = "navy" | "turquoise" | "sand";

interface Draft {
  template: TemplateId;
  eventType: string;
  name1: string;
  name2: string;
  date: string;
  time: string;
  place: string;
  address: string;
  message: string;
  host: string;
}

const DRAFT_KEY = "itap_undangan_draft_v1";
const EMPTY: Draft = {
  template: "navy",
  eventType: "Pernikahan",
  name1: "",
  name2: "",
  date: "",
  time: "",
  place: "",
  address: "",
  message: "",
  host: "",
};

const TEMPLATES: Record<
  TemplateId,
  { label: string; bg: string; card: string; ink: string; muted: string; accent: string }
> = {
  navy: { label: "Navy", bg: "#082c50", card: "#ffffff", ink: "#082c50", muted: "#475569", accent: "#0e7870" },
  turquoise: { label: "Turquoise", bg: "#ddf3f0", card: "#ffffff", ink: "#0b5f58", muted: "#475569", accent: "#16b8ad" },
  sand: { label: "Pasir & emas", bg: "#f1e7d5", card: "#fffaf0", ink: "#7a4f00", muted: "#6b5b3e", accent: "#f2b632" },
};

function formatDate(value: string): string {
  if (!value) return "";
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function UndanganBuilder() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) setDraft({ ...EMPTY, ...(JSON.parse(raw) as Partial<Draft>) });
    } catch {
      // Draf rusak/diblokir — mulai kosong.
    }
  }, []);

  function update(patch: Partial<Draft>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        // Abaikan kegagalan simpan draf.
      }
      return next;
    });
  }

  function clearDraft() {
    setDraft(EMPTY);
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Abaikan.
    }
  }

  const names = [draft.name1.trim(), draft.name2.trim()].filter(Boolean).join(" & ");
  const dateLabel = formatDate(draft.date);
  const theme = TEMPLATES[draft.template] ?? TEMPLATES.navy;

  const plainText = useMemo(() => {
    const lines = [
      `Undangan ${draft.eventType}`,
      names || "(nama belum diisi)",
      "",
      draft.message.trim() || "Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara kami.",
      "",
      dateLabel ? `Hari/Tanggal: ${dateLabel}` : "",
      draft.time.trim() ? `Waktu: ${draft.time.trim()}` : "",
      draft.place.trim() ? `Tempat: ${draft.place.trim()}` : "",
      draft.address.trim() ? `Alamat: ${draft.address.trim()}` : "",
      "",
      draft.host.trim() ? `Kami yang mengundang,\n${draft.host.trim()}` : "",
    ];
    return lines.filter((l, i, arr) => l !== "" || (arr[i - 1] !== "" && i > 0)).join("\n").trim();
  }, [draft, names, dateLabel]);

  function downloadHtml() {
    const rows = [
      dateLabel ? `<p><strong>Hari/Tanggal</strong><br>${escapeHtml(dateLabel)}</p>` : "",
      draft.time.trim() ? `<p><strong>Waktu</strong><br>${escapeHtml(draft.time.trim())}</p>` : "",
      draft.place.trim() ? `<p><strong>Tempat</strong><br>${escapeHtml(draft.place.trim())}</p>` : "",
      draft.address.trim() ? `<p>${escapeHtml(draft.address.trim())}</p>` : "",
    ].join("\n");
    const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Undangan ${escapeHtml(draft.eventType)} — ${escapeHtml(names)}</title>
<style>body{margin:0;font-family:Georgia,serif;background:${theme.bg};min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}
main{background:${theme.card};color:${theme.ink};max-width:480px;width:100%;border-radius:20px;padding:40px 28px;text-align:center;box-shadow:0 12px 32px rgba(8,44,80,.18)}
h1{font-size:30px;margin:8px 0} .jenis{letter-spacing:.2em;text-transform:uppercase;font-size:12px;color:${theme.accent};font-weight:bold}
p{line-height:1.6;color:${theme.muted}} .garis{width:64px;height:3px;background:${theme.accent};border:0;border-radius:2px;margin:20px auto}
footer{margin-top:28px;font-size:12px;color:${theme.muted}}</style></head>
<body><main>
<p class="jenis">Undangan ${escapeHtml(draft.eventType)}</p>
<h1>${escapeHtml(names || "Undangan")}</h1>
<hr class="garis">
<p>${escapeHtml(draft.message.trim() || "Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara kami.")}</p>
${rows}
${draft.host.trim() ? `<p>Kami yang mengundang,<br><strong>${escapeHtml(draft.host.trim())}</strong></p>` : ""}
<footer>Dibuat dengan pembuat undangan lokal iTAP Belitung</footer>
</main></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `undangan-${(names || "itap").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-md border border-line-input bg-canvas px-3 text-base text-ink focus:border-accent focus:outline-2 focus:outline-accent";
  const labelClass = "text-sm font-semibold text-ink";

  return (
    <section aria-labelledby="buat-undangan" className="mt-10">
      <h2 id="buat-undangan" className="text-xl font-bold text-ink">
        Buat undangan sederhana (gratis, di perangkat ini)
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Isi formulir, lihat pratinjau, lalu bagikan sebagai teks WhatsApp atau unduh file
        undangannya untuk dikirim ke tamu. Data hanya tersimpan sebagai draf di perangkat ini —
        tidak dikirim ke server. Versi ini belum punya tautan publik, RSVP, ucapan tamu, atau
        amplop digital; untuk undangan lengkap, pesan lewat WhatsApp iTAP di atas.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
          <span className="flex flex-col gap-1">
            <label htmlFor="u-jenis" className={labelClass}>Jenis acara</label>
            <select
              id="u-jenis"
              value={draft.eventType}
              onChange={(e) => update({ eventType: e.target.value })}
              className={inputClass}
            >
              {["Pernikahan", "Syukuran", "Ulang Tahun", "Aqiqah", "Pengajian", "Lainnya"].map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </span>
          <div className="grid gap-4 sm:grid-cols-2">
            <span className="flex flex-col gap-1">
              <label htmlFor="u-nama1" className={labelClass}>Nama utama</label>
              <input id="u-nama1" value={draft.name1} onChange={(e) => update({ name1: e.target.value })} placeholder="mis. Sari" className={inputClass} />
            </span>
            <span className="flex flex-col gap-1">
              <label htmlFor="u-nama2" className={labelClass}>Nama pasangan (bila ada)</label>
              <input id="u-nama2" value={draft.name2} onChange={(e) => update({ name2: e.target.value })} placeholder="mis. Budi" className={inputClass} />
            </span>
            <span className="flex flex-col gap-1">
              <label htmlFor="u-tanggal" className={labelClass}>Tanggal</label>
              <input id="u-tanggal" type="date" value={draft.date} onChange={(e) => update({ date: e.target.value })} className={inputClass} />
            </span>
            <span className="flex flex-col gap-1">
              <label htmlFor="u-waktu" className={labelClass}>Waktu</label>
              <input id="u-waktu" value={draft.time} onChange={(e) => update({ time: e.target.value })} placeholder="mis. 09.00 WIB s.d. selesai" className={inputClass} />
            </span>
          </div>
          <span className="flex flex-col gap-1">
            <label htmlFor="u-tempat" className={labelClass}>Tempat</label>
            <input id="u-tempat" value={draft.place} onChange={(e) => update({ place: e.target.value })} placeholder="mis. Gedung Serbaguna Tanjungpandan" className={inputClass} />
          </span>
          <span className="flex flex-col gap-1">
            <label htmlFor="u-alamat" className={labelClass}>Alamat / petunjuk lokasi</label>
            <input id="u-alamat" value={draft.address} onChange={(e) => update({ address: e.target.value })} placeholder="mis. Jl. … (tautan Google Maps boleh ditempel)" className={inputClass} />
          </span>
          <span className="flex flex-col gap-1">
            <label htmlFor="u-pesan" className={labelClass}>Kalimat pembuka</label>
            <textarea
              id="u-pesan"
              value={draft.message}
              onChange={(e) => update({ message: e.target.value })}
              rows={3}
              placeholder="Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara kami."
              className="w-full rounded-md border border-line-input bg-canvas px-3 py-2 text-base text-ink focus:border-accent focus:outline-2 focus:outline-accent"
            />
          </span>
          <span className="flex flex-col gap-1">
            <label htmlFor="u-host" className={labelClass}>Kami yang mengundang</label>
            <input id="u-host" value={draft.host} onChange={(e) => update({ host: e.target.value })} placeholder="mis. Keluarga besar Sari & Budi" className={inputClass} />
          </span>

          <fieldset>
            <legend className={labelClass}>Tema warna</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(TEMPLATES) as TemplateId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={draft.template === id}
                  onClick={() => update({ template: id })}
                  className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-accent ${
                    draft.template === id
                      ? "border-accent bg-turquoise-soft text-turquoise-ink"
                      : "border-line-input bg-canvas text-ink hover:bg-surface"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-4 rounded-full border border-line"
                    style={{ background: TEMPLATES[id].bg }}
                  />
                  {TEMPLATES[id].label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={downloadHtml}>
              <Download className="size-4" aria-hidden="true" /> Unduh file undangan
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(plainText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line-input bg-canvas px-5 text-sm font-semibold text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Bagikan via WhatsApp
            </a>
            <Button type="button" variant="secondary" onClick={copyText}>
              <Copy className="size-4" aria-hidden="true" /> {copied ? "Tersalin" : "Salin teks"}
            </Button>
            <Button type="button" variant="ghost" onClick={clearDraft}>
              <Trash2 className="size-4" aria-hidden="true" /> Hapus draf
            </Button>
          </div>
        </form>

        <div aria-label="Pratinjau undangan" className="lg:sticky lg:top-24 lg:self-start">
          <div
            className="flex min-h-[420px] items-center justify-center rounded-lg p-6"
            style={{ background: theme.bg }}
          >
            <div
              className="w-full max-w-sm rounded-xl px-6 py-10 text-center shadow-pop"
              style={{ background: theme.card, color: theme.ink }}
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: theme.accent }}>
                Undangan {draft.eventType}
              </p>
              <p className="mt-2 font-serif text-3xl font-bold">{names || "Nama Anda"}</p>
              <hr className="mx-auto my-5 h-[3px] w-16 rounded" style={{ background: theme.accent, border: 0 }} />
              <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
                {draft.message.trim() ||
                  "Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara kami."}
              </p>
              <div className="mt-5 flex flex-col gap-3 text-sm" style={{ color: theme.muted }}>
                {dateLabel && (
                  <p><strong style={{ color: theme.ink }}>Hari/Tanggal</strong><br />{dateLabel}</p>
                )}
                {draft.time.trim() && (
                  <p><strong style={{ color: theme.ink }}>Waktu</strong><br />{draft.time.trim()}</p>
                )}
                {draft.place.trim() && (
                  <p><strong style={{ color: theme.ink }}>Tempat</strong><br />{draft.place.trim()}</p>
                )}
                {draft.address.trim() && <p>{draft.address.trim()}</p>}
              </div>
              {draft.host.trim() && (
                <p className="mt-6 text-sm" style={{ color: theme.muted }}>
                  Kami yang mengundang,
                  <br />
                  <strong style={{ color: theme.ink }}>{draft.host.trim()}</strong>
                </p>
              )}
            </div>
          </div>
          <p className="mt-2 text-center text-xs text-muted">
            Pratinjau langsung — file unduhan tampil sama seperti ini.
          </p>
        </div>
      </div>
    </section>
  );
}
