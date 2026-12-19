// QA final iTAP v2.1 (19 Des 2026) — script uji sekali jalan, bukan unit test.
// Prasyarat: server lokal mode seed sudah jalan (next start), mis. port 3217.
//   QA_BASE=http://localhost:3217 node tests/qa-final.mjs
// Keluaran: JSON ke stdout + screenshot FINAL desktop/mobile.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const BASE = process.env.QA_BASE ?? "http://localhost:3217";
const OUT = process.env.QA_OUT ?? join(homedir(), "workspace/itap-v2");
const cached = join(homedir(), ".cache/ms-playwright/chromium-1148/chrome-linux/chrome");
const browser = await chromium.launch(existsSync(cached) ? { executablePath: cached } : {});
const result = { base: BASE, widths: {}, axe: {}, links: {}, music: {}, home: {} };

async function newPage(width, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  return ctx.newPage();
}

// --- Homepage DOM, musik, link (desktop 1440) ---
{
  const page = await newPage(1440, 1000);
  const resp = await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
  result.home.status = resp.status();
  result.home.title = await page.title();
  result.home.sectionsMain = await page.locator("main section").count();
  result.home.sectionLabels = await page.evaluate(() =>
    [...document.querySelectorAll("main section")].map(
      (s) => s.getAttribute("aria-labelledby") || s.getAttribute("aria-label") || "(tanpa label)",
    ),
  );
  result.home.header = await page.locator("header").count();
  result.home.footer = await page.locator("footer").count();
  result.home.h1 = await page.locator("h1").first().innerText().catch(() => null);

  // Musik: tombol + elemen audio di DOM + perilaku klik
  result.music.audioElementsInDom = await page.locator("audio").count();
  const btn = page.locator("[data-music-toggle]").first();
  result.music.buttonCount = await page.locator("[data-music-toggle]").count();
  result.music.buttonVisible = await btn.isVisible().catch(() => false);
  result.music.ariaLabelBefore = await btn.getAttribute("aria-label");
  result.music.ariaPressedBefore = await btn.getAttribute("aria-pressed");
  const mp3 = page
    .waitForResponse((r) => r.url().includes("/audio/belitung-bg-64k.mp3"), { timeout: 15000 })
    .then((r) => r.status())
    .catch(() => null);
  await btn.click();
  await page.waitForTimeout(800);
  result.music.mp3Status = await mp3;
  result.music.ariaPressedAfterPlay = await btn.getAttribute("aria-pressed");
  result.music.ariaLabelAfterPlay = await btn.getAttribute("aria-label");
  result.music.localStorage = await page.evaluate(() => localStorage.getItem("itap_music"));
  await btn.click();
  await page.waitForTimeout(1800); // fade-out 1500ms lalu pause
  result.music.ariaPressedAfterPause = await btn.getAttribute("aria-pressed");
  result.music.localStorageAfterPause = await page.evaluate(() => localStorage.getItem("itap_music"));

  // Link internal homepage + footer (semua anchor di halaman, footer subset)
  const hrefs = await page.evaluate(() => {
    const all = [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
    const foot = [...document.querySelectorAll("footer a[href]")].map((a) => a.getAttribute("href"));
    return { all, foot };
  });
  const internal = [...new Set(hrefs.all.filter((h) => h && h.startsWith("/") && !h.startsWith("//")))];
  const footerInternal = [...new Set(hrefs.foot.filter((h) => h && h.startsWith("/")))];
  result.links.totalAnchors = hrefs.all.length;
  result.links.uniqueInternal = internal.length;
  result.links.footerUniqueInternal = footerInternal.length;
  result.links.external = [...new Set(hrefs.all.filter((h) => h && /^https?:/.test(h)))].length;
  const failures = [];
  const statuses = {};
  for (const href of internal) {
    const url = BASE + href.split("#")[0];
    try {
      const r = await fetch(url, { redirect: "manual" });
      statuses[href] = r.status;
      await r.arrayBuffer().catch(() => {});
      if (r.status >= 400) failures.push({ href, status: r.status });
    } catch (e) {
      failures.push({ href, status: "ERR " + e.message });
    }
  }
  result.links.checked = internal.length;
  result.links.failures = failures;
  result.links.redirects = Object.entries(statuses)
    .filter(([, s]) => s >= 300 && s < 400)
    .map(([href, s]) => ({ href, status: s }));
  await page.context().close();
}

// --- Responsive overflow + screenshot FINAL ---
for (const width of [1440, 1280, 390, 360]) {
  const page = await newPage(width, width > 600 ? 1000 : 844);
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(500);
  result.widths[width] = await page.evaluate(() => {
    const de = document.documentElement;
    const header = document.querySelector("header");
    const navLinks = [...document.querySelectorAll("header nav a")].map((a) => {
      const r = a.getBoundingClientRect();
      return { text: a.textContent.trim().slice(0, 24), left: Math.round(r.left), right: Math.round(r.right), visible: r.width > 0 && r.right > 0 && r.left < innerWidth };
    });
    const bottomNav = [...document.querySelectorAll("nav")].map((n) => {
      const r = n.getBoundingClientRect();
      return { label: n.getAttribute("aria-label"), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) };
    });
    return {
      innerWidth,
      scrollWidth: de.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      overflowX: de.scrollWidth - innerWidth,
      headerRight: header ? Math.round(header.getBoundingClientRect().right) : null,
      headerScrollWidth: header ? header.scrollWidth : null,
      headerClientWidth: header ? header.clientWidth : null,
      navLinks,
      navs: bottomNav,
    };
  });
  if (width === 1440) await page.screenshot({ path: join(OUT, "screenshot-final-desktop.png") });
  if (width === 390) await page.screenshot({ path: join(OUT, "screenshot-final-mobile.png") });
  await page.context().close();
}

// --- Axe: homepage + 2 halaman lain ---
for (const path of ["/", "/cari?q=wisata", "/info-harian"]) {
  const page = await newPage(1280, 900);
  await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 });
  const axe = await new AxeBuilder({ page }).analyze();
  result.axe[path] = {
    violations: axe.violations.length,
    byImpact: axe.violations.reduce((m, v) => ((m[v.impact] = (m[v.impact] ?? 0) + 1), m), {}),
    nodesByImpact: axe.violations.reduce((m, v) => ((m[v.impact] = (m[v.impact] ?? 0) + v.nodes.length), m), {}),
    detail: axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })),
    passes: axe.passes.length,
    incomplete: axe.incomplete.length,
  };
  await page.context().close();
}

await browser.close();
console.log(JSON.stringify(result, null, 2));
