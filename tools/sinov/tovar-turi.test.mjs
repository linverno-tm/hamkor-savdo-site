/**
 * Tovar turi (lib/tovar-turi.ts) — katalogdagi haqiqiy 1C nomlari bo'yicha (08.12.2026).
 * Karta rasmi yo'q bo'lsa shu turga mos chizma chiqadi (components/ui/TurRasm.tsx).  npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { tovarTuri } from "../../lib/tovar-turi.ts";

const HOLLAR = [
  ["Cтир. маш. Shivaki-TG110FP 11кг Nature 02", "texnika", "kir"],
  ["Ст м/п TG90P 9кг Water 01", "texnika", "kir"],
  ["LG Авто9кг. F2V3FS4W", "texnika", "kir"],
  ["Совутгич Premier 400BFNF/SI", "texnika", "muzlatgich"],
  ["Xing Moroz. 219", "texnika", "muzlatgich"],
  ["Конд.Midea NAOMI-12EZ2", "texnika", "konditsioner"],
  ["Haier Конд. AS12IDHHRA-BL1", "texnika", "konditsioner"],
  ["43 ZAKIY TV SMART WEBOS MAGIC ПОЛНЫЙ ЭКРАН", "texnika", "televizor"],
  ["Samsung A576 5G 8/256", "texnika", "telefon"],
  ["Газ/п Milagro 01-K V1 с ГК дух Чер.Мат", "texnika", "plita"],
  ["Газовый конвектор Royal R-HDU3", "texnika", "isitgich"],
  ["ABA PECHKA MINIX 2000", "texnika", "isitgich"],
  ["Note Book HP N 250 4+125 UFS 15.6FHD", "texnika", "noutbuk"],
  ["Пылсос Самсунг VCW7555S3K", "texnika", "changyutgich"],
  ["Манти козон Эмал 830", "texnika", "idish"],
  ["Зарядчик Kabel 14Pro NFC", "texnika", "texnika"],
  ["Стол стулли Анкара", "mebel", "stol"],
  ["Юм. Мебел Венеция", "mebel", "divan"],
  ["Сп Истамбул крем", "mebel", "krovat"],
  ["Сури 2,5*3 3Д Дулана", "mebel", "gilam"],
  ["Дазмол тахта", "mebel", "mebel"],
  ["Велосипед горний 26", "skuter", "velosiped"],
  ["Скутер Tesla", "skuter", "skuter"],
  ["Bilaguzuk · Caravan · 4,1 g", "tilla", "bilaguzuk"],
  ["Uzuk · 2,99 g", "tilla", "uzuk"],
  ["Sirg'a · 3,2 g", "tilla", "sirga"],
];

test("1C nomlaridan tur", () => {
  for (const [nom, kat, tur] of HOLLAR) assert.equal(tovarTuri(nom, kat), tur, nom);
});

test("noma'lum yo'nalish — texnika qoidalari, mos kelmasa umumiy", () => {
  assert.equal(tovarTuri("Сейф Т30", "boshqa"), "texnika");
});
