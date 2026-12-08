/**
 * Kadrlar papkasini WebP'ga o'giradi: 360° aylanish va skroll sahnasi kadrlari (08.12.2026).
 *
 *   node tools/kadrlar-webp.mjs <png yoki jpg papka> <chiqish papka> <eni px> [sifat=78]
 *
 * Do'konda aylanuvchi stolda olingan 36 ta surat ham shu bilan tayyorlanadi: fayllar nomi
 * bo'yicha tartiblanadi va 00.webp, 01.webp … deb yoziladi (components/ui/Aylana.tsx shunday o'qiydi).
 */
import sharp from "sharp";
import { readdirSync, mkdirSync } from "node:fs";

const [src, dst, w, q = "78"] = process.argv.slice(2);
if (!src || !dst || !w) {
  console.error("Ishlatish: node tools/kadrlar-webp.mjs <kirish> <chiqish> <eni> [sifat]");
  process.exit(1);
}
mkdirSync(dst, { recursive: true });
let tot = 0;
const files = readdirSync(src).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
for (const [i, f] of files.entries()) {
  const info = await sharp(`${src}/${f}`).resize(+w).webp({ quality: +q, alphaQuality: 90, effort: 6 }).toFile(`${dst}/${String(i).padStart(2, "0")}.webp`);
  tot += info.size;
}
console.log(`${dst}: ${files.length} kadr, ${Math.round(tot / 1024)} KB`);
