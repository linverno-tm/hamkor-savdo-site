/**
 * Media byudjeti (dizayn tadqiqoti #12, 08.12.2026) — postbuild'da, out/ bo'yicha.
 *
 * Qoida: birinchi ekran ≤ 500 KB (siqilgan holda), sahifa ≤ 2,5 MB; GIF, TTF/OTF va PNG ikon yo'q; preloader yo'q.
 * «Birinchi ekran» = HTML + uslublar + shriftlar + skriptlar + loading="lazy" bo'lmagan rasmlar.
 * Sahifa = shu + lazy rasmlar (3D, video va 360° kadrlar bosilganda/ko'ringanda yuklanadi — hisobga olinmaydi).
 *
 *   node tools/media-byudjet.mjs           — hisobot, faqat ogohlantiradi
 *   BYUDJET_QATIY=1 node tools/media-byudjet.mjs — oshsa build to'xtaydi
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = "out";
const FIRST = 500 * 1024;
const PAGE = 2.5 * 1024 * 1024;
const qatiy = process.env.BYUDJET_QATIY === "1";
const cache = new Map();

function size(url) {
  const p = join(OUT, decodeURIComponent(url.split(/[?#]/)[0]));
  if (cache.has(p)) return cache.get(p);
  let n = 0;
  if (existsSync(p) && statSync(p).isFile()) {
    const buf = readFileSync(p);
    n = /\.(js|css|html|svg|txt|json)$/i.test(p) ? gzipSync(buf).length : buf.length;
  }
  cache.set(p, n);
  return n;
}

const pages = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (["_next", "admin", "api", "3d", "360", "vendor"].includes(e.name)) continue;
      walk(p);
    } else if (e.name === "index.html") pages.push(p);
  }
})(OUT);

const yomon = [];
for (const p of pages) {
  const html = readFileSync(p, "utf8");
  const set = new Set();
  let first = gzipSync(Buffer.from(html)).length;
  let lazy = 0;
  const add = (u, lz) => {
    if (!u || !u.startsWith("/") || u.startsWith("//") || set.has(u)) return;
    set.add(u);
    if (lz) lazy += size(u);
    else first += size(u);
  };
  for (const m of html.matchAll(/<link\b[^>]*rel="(?:stylesheet|preload)"[^>]*href="([^"]+)"/g)) add(m[1]);
  for (const m of html.matchAll(/<script\b[^>]*src="([^"]+)"/g)) add(m[1]);
  for (const m of html.matchAll(/<img\b([^>]*)>/g)) {
    const src = /\bsrc="([^"]+)"/.exec(m[1])?.[1];
    add(src, /loading="lazy"/.test(m[1]));
  }
  if (/preloader|now loading/i.test(html)) yomon.push(`${relative(OUT, p)}: preloader`);
  const k = relative(OUT, p).split(sep).join("/");
  if (first > FIRST) yomon.push(`${k}: birinchi ekran ${Math.round(first / 1024)} KB > 500 KB`);
  if (first + lazy > PAGE) yomon.push(`${k}: sahifa ${Math.round((first + lazy) / 1024)} KB > 2,5 MB`);
  pages[pages.indexOf(p)] = { k, first, all: first + lazy };
}

(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "admin" && e.name !== "_next") walk(p);
      continue;
    }
    const r = relative(OUT, p).split(sep).join("/");
    if (/\.gif$/i.test(e.name)) yomon.push(`${r}: GIF`);
    if (/\.(ttf|otf)$/i.test(e.name) && !r.startsWith("_og-fonts")) yomon.push(`${r}: TTF/OTF shrift`);
    if (/\.png$/i.test(e.name) && !/(icon|opengraph|apple|favicon)/i.test(e.name) && statSync(p).size > 50 * 1024) yomon.push(`${r}: katta PNG (${Math.round(statSync(p).size / 1024)} KB)`);
  }
})(OUT);

const bosh = pages.find((t) => t.k === "index.html");
if (bosh) console.log(`Bosh sahifa: birinchi ekran ${Math.round(bosh.first / 1024)} KB, lazy rasmlar bilan ${Math.round(bosh.all / 1024)} KB (siqilgan)`);
const top = pages.slice().sort((a, b) => b.first - a.first).slice(0, 5);
console.log(`Media byudjeti: ${pages.length} sahifa. Eng og'ir birinchi ekran: ${top.map((t) => `${t.k.replace("/index.html", "") || "/"} ${Math.round(t.first / 1024)} KB`).join(", ")}`);
if (yomon.length) {
  console[qatiy ? "error" : "warn"](`Byudjetdan oshgan (${yomon.length}):\n  ${yomon.slice(0, 30).join("\n  ")}`);
  if (qatiy) process.exit(1);
}
