/* YASHIRIN (egasi 08.12: «aniq emas»): papka app/_trade-in — Next uni sahifa qilmaydi. Qaytarish: papkani
   app/trade-in ga qaytarib, data/xizmatlar.ts > TRADE_IN = true, menyu (data/navigation.ts), sitemap, llms.txt. */
import Link from "next/link";
import { site } from "@/data/site";
import { branches } from "@/data/branches";
import { Sahifa, Blok, sahifaMeta } from "@/components/sections/Sahifa";
import { SorovTugma } from "@/components/sections/Xizmat";
import { TovarSorovOyna } from "@/components/sections/TovarSorov";

const M = site.facts.installmentMonthsMax;

export const metadata = sahifaMeta(
  "/trade-in",
  "Eski telefon va tillani topshirish (trade-in) — HAMKOR SAVDO, Andijon",
  `Eski telefon yoki tillangizni HAMKOR SAVDO filialida baholaymiz va yangisining hisobiga o'tkazamiz. Qolgan qismini ${M} oygacha muddatli to'lovga bo'lasiz.`,
);

export default function Page() {
  return (
    <Sahifa
      page="/trade-in"
      yol={[
        { name: "Xizmatlar", href: "/xizmatlar" },
        { name: "Eskisini topshirish", href: "/trade-in" },
      ]}
      kicker="Trade-in"
      h1="Eskisini topshiring — yangisini oling"
      lead={
        <p>
          Eski telefon yoki tillangizni baholaymiz va yangisining hisobiga o&apos;tkazamiz. Qolgan qismini {M} oygacha
          muddatli to&apos;lovga bo&apos;lishingiz mumkin.
        </p>
      }
    >
      <Blok id="qanday" title="Qanday bo'ladi">
        <ol className="list-decimal space-y-2 pl-6">
          <li>Ariza qoldirasiz: eskisi nima ekanini yozasiz (model, necha yil ishlatilgan; tilla bo&apos;lsa — turi va grammi).</li>
          <li>Operator qo&apos;ng&apos;iroq qilib, filialga qachon kelishni kelishadi.</li>
          <li>Filialda buyumni ko&apos;rib baholaymiz va qancha o&apos;tishini aytamiz.</li>
          <li>Yangisini tanlaysiz — farqini naqd yoki muddatli to&apos;lov bilan to&apos;laysiz.</li>
        </ol>
        <SorovTugma turi="trade-in">Baholashga ariza qoldirish</SorovTugma>
      </Blok>
      <Blok id="olib-keling" title="Nimani olib kelish kerak">
        <ul className="list-disc space-y-2 pl-6">
          <li>Pasport.</li>
          <li>Telefon bo&apos;lsa — zaryadlangan holda, quti va hujjatlari bo&apos;lsa ular ham.</li>
          <li>Muddatli to&apos;lovga olmoqchi bo&apos;lsangiz — plastik karta.</li>
        </ul>
        <p>
          Baholash filialda bo&apos;ladi: {branches.map((b) => `${b.city} (${b.landmark})`).join(", ")}. Narx saytda yozilmaydi —
          baho buyumning holatiga qarab joyida aytiladi.
        </p>
        <p>
          Yangi telefon yoki tilla tanlash uchun —{" "}
          <Link href="/katalog/" className="font-semibold text-purple underline-offset-4 hover:underline">
            katalog
          </Link>
          .
        </p>
      </Blok>
      <TovarSorovOyna />
    </Sahifa>
  );
}
