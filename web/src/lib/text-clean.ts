// Pembersih teks dari situs penerbit (30 Nov 2026): decode entitas HTML
// (termasuk yang ter-encode ganda seperti "&amp;lrm;"), buang tanda arah /
// karakter tak terlihat (LRM, RLM, ZWSP, BOM, soft hyphen), rapikan spasi.

const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ensp: " ", emsp: " ", thinsp: " ",
  ndash: "–", mdash: "—", hellip: "…", lsquo: "‘", rsquo: "’", sbquo: "‚", ldquo: "“", rdquo: "”", bdquo: "„",
  laquo: "«", raquo: "»", bull: "•", middot: "·", copy: "©", reg: "®", trade: "™", deg: "°", times: "×",
  divide: "÷", plusmn: "±", frac12: "½", frac14: "¼", frac34: "¾", euro: "€", pound: "£", yen: "¥", cent: "¢",
  sect: "§", para: "¶", prime: "′", Prime: "″", minus: "−", rarr: "→", larr: "←",
  eacute: "é", Eacute: "É", egrave: "è", aacute: "á", agrave: "à", oacute: "ó", uacute: "ú", iacute: "í",
  ntilde: "ñ", ccedil: "ç", uuml: "ü", ouml: "ö", auml: "ä",
  // tanda arah & karakter tak terlihat -> dibuang
  lrm: "", rlm: "", zwj: "", zwnj: "", shy: "",
};

const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]/g;

function decodeOnce(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      if (!Number.isFinite(n) || n <= 0 || n > 0x10ffff) return "";
      try {
        return String.fromCodePoint(n);
      } catch {
        return "";
      }
    }
    if (e in NAMED) return NAMED[e];
    const lower = e.toLowerCase();
    if (lower in NAMED) return NAMED[lower];
    return m; // entitas tak dikenal: dibuang di akhir
  });
}

/** Decode entitas berulang (maks 3x), buang sisa entitas tak dikenal + karakter tak terlihat. */
export function cleanText(raw: string | null | undefined): string {
  if (!raw) return "";
  let s = raw;
  for (let i = 0; i < 3; i++) {
    const next = decodeOnce(s);
    if (next === s) break;
    s = next;
  }
  return s
    .replace(/&[a-z][a-z0-9]{1,10};/gi, " ")
    .replace(INVISIBLE, "")
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
