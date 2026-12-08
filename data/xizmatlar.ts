import { site } from "./site";
import { content } from "@/lib/content";

/**
 * Xizmatlar, yetkazish va olib ketish — kartochka, mahsulot sahifasi va /xizmatlar/ uchun bitta manba.
 *
 * FAKTLAR (saytda avvaldan tasdiqlangan, data/topics.ts va content.json):
 *   - Andijon viloyatida yetkazish va o'rnatish bepul; mebel — yig'ib o'rnatiladi;
 *   - boshqa viloyatlarga ham yetkaziladi, shartlari qo'ng'iroqda;
 *   - xarid shu kuniyoq olib ketiladi; filiallar ish vaqti content.json da;
 *   - do'konda yo'q mahsulot ham muddatli to'lovga rasmiylashtiriladi.
 * Narx, ustama foizi, penya — YO'Q (egasining qarori, 07.12.2026).
 *
 * Yetkazish kuni (`settings.deliveryDays`): egasi 08.12 — Andijon viloyatida o'sha kunning o'zida (0).
 * Kechki buyurtma uchun soat chegarasi aytilmagan — to'qilmaydi, faqat «o'sha kuni».
 */

const s = content.settings;

/**
 * Trade-in (eskisini topshirish) — egasi 08.12: «aniq emas». Yashirin: /trade-in sahifasi (app/_trade-in — Next
 * uni yo'nalish qilmaydi), xizmatlar ro'yxati, menyu, sitemap va llms.txt. Kod o'chirilmagan: egasi tasdiqlasa
 * shu bayroqni `true` qilib, papkani app/trade-in ga qaytarish kifoya.
 */
export const TRADE_IN = false;
const M = site.facts.installmentMonthsMax;
const FREE = site.freeDeliveryArea;

/** Kartochka va mahsulot sahifasidagi bitta qator — summasiz. */
export const muddatliBelgi = `${M} oygacha muddatli to'lov · pasport va karta`;

export interface Xizmat {
  id: string;
  title: string;
  text: string;
  /** «Bepul» yoki «Shartlari qo'ng'iroqda» — narx yozilmaydi. */
  tag: string;
  /** Qaysi yo'nalishga tegishli (bo'sh — hammasiga). */
  cats?: ("texnika" | "mebel" | "tilla" | "skuter")[];
}

const hammasi: Xizmat[] = [
  { id: "yetkazish", title: "Yetkazib berish", text: `${FREE} bo'ylab uyingizgacha — o'sha kuni olib boramiz.`, tag: "Bepul" },
  { id: "ornatish", title: "O'rnatish", text: "Texnikani joyiga qo'yib, ulab beramiz.", tag: "Bepul", cats: ["texnika"] },
  { id: "yigish", title: "Mebelni yig'ish", text: "Mebelni uyingizda yig'ib, joyiga o'rnatamiz.", tag: "Bepul", cats: ["mebel"] },
  { id: "viloyat", title: "Boshqa viloyatga yetkazish", text: "O'zbekiston bo'ylab yetkazamiz.", tag: "Shartlari qo'ng'iroqda" },
  { id: "yoq", title: "Do'konda yo'q mahsulot", text: "Boshqa joyda ko'rgan mahsulotingizni ham muddatli to'lovga rasmiylashtiramiz.", tag: "Ariza bilan" },
  { id: "band", title: "Do'konda ko'rish uchun band qilish", text: "Tanlagan tovaringizni filialda tayyorlab qo'yamiz.", tag: "Bepul", cats: ["tilla", "mebel"] },
  { id: "tradein", title: "Eskisini topshirish (trade-in)", text: "Eski telefon yoki tillani baholab, yangisining hisobiga o'tkazamiz.", tag: "Baholash bepul", cats: ["texnika", "tilla"] },
];

export const xizmatlar: Xizmat[] = hammasi.filter((x) => TRADE_IN || x.id !== "tradein");

export const xizmatlarFor = (cat: string) => xizmatlar.filter((x) => !x.cats || x.cats.includes(cat as never));

/** Filial ish vaqti «8:00–18:00» -> [8, 18] (soat). O'qib bo'lmasa — null. */
export function soatlar(hours: string): [number, number] | null {
  const m = hours.match(/(\d{1,2})[:.]\d{2}\s*[–-]\s*(\d{1,2})[:.]\d{2}/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export const deliveryDays: number | null = typeof s.deliveryDays === "number" ? s.deliveryDays : null;
