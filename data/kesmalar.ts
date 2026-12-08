/**
 * Bosh qismdagi mahsulot kesma rasmlari (vanta.supply tadqiqoti #1, Family uslubi): uy oynasi atrofida pastdan
 * ko'tariladi va sekin suzib turadi — faqat CSS (app/uy.css > .uh-kesma).
 *
 * RASMLAR DO'KONNING O'Z SURATLARIDAN bo'lishi shart (AI yoki stok emas): tovarni do'konda suratga olib, fonini
 * olib tashlab (shaffof WebP, eni 320–480 px, ≤ 40 KB), public/kesma/ ga qo'yiladi. Ro'yxat bo'sh — bloki chiqmaydi.
 * O'rni: tl — chap tepa, tr — o'ng tepa, bl — chap past, br — o'ng past (uy oynasiga nisbatan).
 */
export interface Kesma {
  src: string;
  alt: string;
  w: number;
  h: number;
  joy: "tl" | "tr" | "bl" | "br";
}

export const KESMALAR: Kesma[] = [];
