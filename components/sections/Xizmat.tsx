"use client";

import { useEffect, useState } from "react";
import { branches } from "@/data/branches";
import { site } from "@/data/site";
import { deliveryDays, soatlar, xizmatlar, xizmatlarFor } from "@/data/xizmatlar";
import { sorovOch, type SorovTovar, type SorovTuri } from "@/components/sections/TovarSorov";

/**
 * Xizmatlar ro'yxati, olib ketish/yetkazish muddati va ariza tugmasi (07.12.2026).
 *
 * Olib ketish kuni brauzerda, Toshkent vaqti bo'yicha hisoblanadi: filial ish vaqti tugashiga
 * 1 soatdan ko'p qolgan bo'lsa — «bugun», aks holda — «ertaga». Serverda (statik HTML) faqat ish
 * vaqti yoziladi: sahifa kecha yasalgan bo'lishi mumkin, «bugun» unda yolg'on bo'lib qolardi.
 */

const KUNLAR = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
const OYLAR = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

/** Toshkentdagi hozirgi vaqt (brauzer qaysi mintaqada bo'lishidan qat'i nazar). */
function toshkent(): Date {
  const now = new Date();
  return new Date(now.getTime() + (now.getTimezoneOffset() + 300) * 60000);
}

const sana = (d: Date) => `${d.getDate()}-${OYLAR[d.getMonth()]}, ${KUNLAR[d.getDay()]}`;

function useHozir(): Date | null {
  const [d, setD] = useState<Date | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setD(toshkent()), 0);
    return () => clearTimeout(t);
  }, []);
  return d;
}

/** «Bugun olib ketish» qatori — bitta filial uchun. */
function olibKetish(hours: string, now: Date | null): string {
  const s = soatlar(hours);
  if (!now || !s) return `ish vaqti ${hours}`;
  const soat = now.getHours() + now.getMinutes() / 60;
  if (soat < s[1] - 1) return `bugun, ${s[1]}:00 gacha`;
  const ertaga = new Date(now.getTime() + 86400000);
  return `ertaga (${sana(ertaga)}), ${s[0]}:00 dan`;
}

/** Olib ketish va yetkazish — kartochka/mahsulot sahifasi uchun ixcham jadval. */
export function Muddatlar({ codes: kodlar }: { codes?: string[] | string }) {
  const now = useHozir();
  // Mahsulot shablonida kodlar bitta satr («a,b») bo'lib keladi — server almashtiradi.
  const codes = typeof kodlar === "string" ? kodlar.split(",").filter(Boolean) : kodlar;
  // Filial bo'yicha ajratish — faqat brauzerda (mahsulot shablonida kodlar serverda almashtiriladi,
  // statik HTML hamma filialni ko'rsatadi; gidratatsiya mos kelsin).
  const tanlangan = now && codes?.length ? branches.filter((b) => codes.includes(b.id)) : [];
  const list = tanlangan.length ? tanlangan : branches;
  // 0 — o'sha kuni (egasi 08.12). Soat chegarasi aytilmagan, shuning uchun «bugun» emas, «o'sha kuni».
  const yetkazish =
    deliveryDays === null
      ? "kunini qo'ng'iroqda kelishamiz"
      : deliveryDays === 0
        ? "buyurtma kunining o'zida"
        : now
          ? `${sana(new Date(now.getTime() + deliveryDays * 86400000))} dan`
          : `${deliveryDays} kunda`;
  return (
    <dl className="tv-muddatlar">
      {list.map((b) => (
        <div key={b.id}>
          <dt>
            Olib ketish — {b.city}, {b.landmark}
          </dt>
          <dd>{b.closed ? "vaqtincha yopiq" : olibKetish(b.hours, now)}</dd>
        </div>
      ))}
      <div>
        <dt>Yetkazish — {site.freeDeliveryArea}</dt>
        <dd>bepul, {yetkazish}</dd>
      </div>
      <div>
        <dt>Yetkazish — boshqa viloyatlar</dt>
        <dd>shartlari va muddatini qo&apos;ng&apos;iroqda aytamiz</dd>
      </div>
    </dl>
  );
}

export function XizmatlarRoyxati({ cat }: { cat?: string }) {
  // Yo'nalish bo'yicha ajratish brauzerda (mahsulot shablonida `cat` serverda almashtiriladi — gidratatsiya).
  const mounted = useHozir() !== null;
  const tanlangan = mounted && cat ? xizmatlarFor(cat) : [];
  const list = tanlangan.length ? tanlangan : xizmatlar;
  return (
    <ul className="tv-xizmatlar">
      {list.map((x) => (
        <li key={x.id}>
          <span className="tv-xizmat-nom">{x.title}</span>
          <span className="tv-xizmat-tag">{x.tag}</span>
          <span className="tv-xizmat-matn">{x.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** Ariza oynasini ochadigan tugma. JavaScriptsiz — pastdagi formaga havola. */
export function SorovTugma({
  turi,
  tovar,
  children,
  className = "btn btn-primary",
}: {
  turi: SorovTuri;
  tovar?: SorovTovar;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href="#ariza"
      className={className}
      onClick={(e) => {
        if (sorovOch(turi, tovar)) e.preventDefault();
      }}
    >
      {children}
    </a>
  );
}
