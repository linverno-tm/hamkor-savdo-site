import Link from "next/link";
import { site } from "@/data/site";
import { Sahifa, Blok, sahifaMeta } from "@/components/sections/Sahifa";
import { Muddatlar, XizmatlarRoyxati, SorovTugma } from "@/components/sections/Xizmat";
import { TovarSorovOyna } from "@/components/sections/TovarSorov";
import { TRADE_IN } from "@/data/xizmatlar";

const M = site.facts.installmentMonthsMax;

export const metadata = sahifaMeta(
  "/xizmatlar",
  "Yetkazish, o'rnatish va olib ketish — HAMKOR SAVDO xizmatlari",
  `Andijon viloyatida yetkazib berish va o'rnatish bepul, mebel yig'ib beriladi. Xaridni shu kuni filialdan olib ketasiz. ${M} oygacha muddatli to'lov — Andijon, Asaka, Shahrixon.`,
);

export default function Page() {
  return (
    <Sahifa
      page="/xizmatlar"
      yol={[{ name: "Xizmatlar", href: "/xizmatlar" }]}
      kicker="Xizmatlar"
      h1="Yetkazish, o'rnatish va olib ketish"
      lead={
        <p>
          Xarid qilgan narsangizni shu kuni filialdan olib ketasiz yoki uyingizgacha olib boramiz. {site.freeDeliveryArea}da
          yetkazish va o&apos;rnatish bepul.
        </p>
      }
    >
      <Blok id="royxat" title="Xizmatlar ro'yxati">
        <XizmatlarRoyxati />
      </Blok>
      <Blok id="muddat" title="Qachon olasiz">
        <p>Filiallar ish vaqti bo&apos;yicha. Kun va soat Toshkent vaqti bilan hisoblanadi.</p>
        <Muddatlar />
      </Blok>
      <Blok id="band" title="Do'konda ko'rish uchun band qilish">
        <p>
          Tilla yoki mebelni saytda tanlab, filialda ko&apos;rish uchun band qilib qo&apos;ying — kelganingizda tayyor turadi.
          Tovarni <Link href="/katalog/" className="font-semibold text-purple underline-offset-4 hover:underline">katalogdan</Link> tanlang
          va kartochkadagi «Do&apos;konda ko&apos;rish uchun band qilish» tugmasini bosing.
        </p>
      </Blok>
      {TRADE_IN ? (
      <Blok id="trade-in" title="Eskisini topshirish">
        <p>
          Eski telefon yoki tillangizni olib keling — baholab, yangisining hisobiga o&apos;tkazamiz.{" "}
          <Link href="/trade-in/" className="font-semibold text-purple underline-offset-4 hover:underline">
            Batafsil
          </Link>
        </p>
        <SorovTugma turi="trade-in">Baholashga ariza qoldirish</SorovTugma>
      </Blok>
      ) : null}
      <TovarSorovOyna />
    </Sahifa>
  );
}
