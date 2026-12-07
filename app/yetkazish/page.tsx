import Link from "next/link";
import { site } from "@/data/site";
import { tumanlar } from "@/data/tumanlar";
import { Sahifa, Blok, sahifaMeta } from "@/components/sections/Sahifa";
import { Muddatlar } from "@/components/sections/Xizmat";

const M = site.facts.installmentMonthsMax;

export const metadata = sahifaMeta(
  "/yetkazish",
  "Andijon viloyati bo'ylab bepul yetkazib berish — HAMKOR SAVDO",
  `Texnika, mebel va skuterlarni Andijon viloyatining barcha tumanlariga bepul yetkazamiz va o'rnatamiz. ${M} oygacha muddatli to'lov. Boshqa viloyatlarga ham yetkazamiz.`,
);

export default function Page() {
  return (
    <Sahifa
      page="/yetkazish"
      yol={[{ name: "Yetkazib berish", href: "/yetkazish" }]}
      kicker="Yetkazib berish"
      h1={`${site.freeDeliveryArea} bo'ylab bepul yetkazish`}
      lead={
        <p>
          Viloyatning hamma tuman va shaharlariga yetkazish va o&apos;rnatish bepul. Boshqa viloyatlarga ham yetkazamiz —
          shartlarini qo&apos;ng&apos;iroqda aytamiz.
        </p>
      }
    >
      <Blok id="tumanlar" title="Tumanlar">
        <ul className="tv-tumanlar">
          {tumanlar.map((t) => (
            <li key={t.slug}>
              <Link href={`/yetkazish/${t.slug}/`}>{t.nom}</Link>
              {t.filial ? <span> · filial bor</span> : null}
            </li>
          ))}
        </ul>
      </Blok>
      <Blok id="muddat" title="Qachon olasiz">
        <Muddatlar />
      </Blok>
    </Sahifa>
  );
}
