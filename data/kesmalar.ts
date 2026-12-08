/**
 * Bosh qismdagi mahsulot kesma rasmlari (vanta.supply tadqiqoti #1, Family uslubi): uy oynasi atrofida pastdan
 * ko'tariladi va sekin suzib turadi — faqat CSS (app/uy.css > .uh-kesma).
 *
 * Manba (egasi 08.12): katalogdagi haqiqiy tovarlar — texnika uchun ISHLAB CHIQARUVCHINING rasmiy mahsulot rasmi
 * (raqobatchi do'konlar suratlari olinmaydi), mebel va tilla uchun brend rasmi bo'lmasa — saytdagi 3D namuna modeldan
 * Blender render. AI yoki stok rasm yo'q. Shaffof WebP, ≤ 40 KB, public/kesma/. Do'kon o'z suratini bersa — almashtiriladi.
 * O'rni: tl — chap tepa, tr — o'ng tepa, bl — chap past, br — o'ng past (uy oynasiga nisbatan).
 */
export interface Kesma {
  src: string;
  alt: string;
  w: number;
  h: number;
  joy: "tl" | "tr" | "bl" | "br";
  /** Eni — uy rasmining necha foizi (tik tovar torroq). */
  en: number;
}

export const KESMALAR: Kesma[] = [
  {
    // Katalogda: «Холодильник Artel HD-395». Rasm — Artel rasmiy brandshop'i (fon o'zi shaffof):
    // https://shop.artelelectronics.com/ru/product/hd-395-fwen-grand-inverter?slug=refregirator-artel-hd-395-fwen-grand-inverter-grand-inverter-305-l-white
    // https://artelelectronics-new.s3.amazonaws.com/01.2026-09-30.05-53-43.webp (08.12.2026)
    src: "/kesma/muzlatgich-artel-hd395.webp",
    alt: "Artel HD 395 muzlatgichi",
    w: 165,
    h: 440,
    joy: "tr",
    en: 15,
  },
  {
    // Brend rasmi yo'q — 3D vitrinadagi divan modeli (Poly Haven «Sofa 03», CC0), Blender Cycles render:
    // tools/hero3d/blender (08.12.2026).
    src: "/kesma/divan.webp",
    alt: "Divan",
    w: 420,
    h: 238,
    joy: "bl",
    en: 36,
  },
  {
    // Brend rasmi yo'q — 3D vitrinadagi uzuk modeli (Sketchfab «The Ring: 1 carat», CC BY 4.0, Evan),
    // Blender Cycles 360° kadri (public/360/uzuk/03).
    src: "/kesma/uzuk.webp",
    alt: "Toshli uzuk",
    w: 300,
    h: 383,
    joy: "tl",
    en: 17,
  },
];
