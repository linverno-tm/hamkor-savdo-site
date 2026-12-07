import Link from "next/link";
import { site } from "@/data/site";
import { Sahifa, Blok, sahifaMeta } from "@/components/sections/Sahifa";
import { CrmTanlov } from "@/components/sections/CrmKatalog";

/**
 * To'y sahifasi (07.12.2026): nikoh uzuklari, kelin seti (sovchilik taqinchoqlari) va sep — texnika
 * va mebel. Tilla, texnika va mebel bitta do'konda — raqobatchi tilla saytlarida yo'q narsa.
 * Mahsulotlar CRM katalogidan (CrmTanlov; yo'q bo'lsa blok chiqmaydi). Narx yo'q.
 */

const M = site.facts.installmentMonthsMax;

export const metadata = sahifaMeta(
  "/toy",
  `To'yga: nikoh uzuklari, kelin seti va sep — ${M} oygacha muddatli to'lov | HAMKOR SAVDO`,
  `Nikoh uzuklari, sovchilik taqinchoqlari va sep (maishiy texnika, mebel) bitta do'konda. ${M} oygacha muddatli to'lov, pasport va karta bilan. Andijon, Asaka, Shahrixon.`,
);

const SEP = [
  ["Oshxona", "muzlatgich, gaz plita yoki duxovka, mikroto'lqinli pech, oshxona mebeli"],
  ["Kir va tozalik", "kir yuvish mashinasi, changyutgich, dazmol"],
  ["Mehmonxona", "televizor, yumshoq mebel, konditsioner"],
  ["Yotoqxona", "yotoqxona mebeli: karavot, shkaf, tumba"],
];

export default function Page() {
  return (
    <Sahifa
      wide
      page="/toy"
      yol={[{ name: "To'yga", href: "/toy" }]}
      kicker="To'y"
      h1="To'yga: uzuk, kelin seti va sep"
      lead={
        <p>
          Nikoh uzuklari, sovchilik taqinchoqlari, sepga texnika va mebel — hammasi bitta do&apos;konda. {M} oygacha muddatli
          to&apos;lov, rasmiylashtirish uchun pasport va plastik karta.
        </p>
      }
      formLead="To'yga nima kerakligini yozing — qaysi filialda borligini va oylik to'lovni hisoblab, o'zimiz qo'ng'iroq qilamiz."
    >
      <nav aria-label="Bo'limlar" className="flex flex-wrap gap-2">
        <a href="#uzuk" className="btn btn-outline">Nikoh uzuklari</a>
        <a href="#kelin-seti" className="btn btn-outline">Kelin seti</a>
        <a href="#sep" className="btn btn-outline">Sep</a>
        <Link href="/uzuk-olchami/" className="btn btn-outline">Uzuk o&apos;lchami</Link>
      </nav>

      <div className="-mx-5 mt-10 sm:-mx-8" id="uzuk">
        <CrmTanlov
          cat="tilla"
          q="uzuk"
          id="toy-uzuk"
          title="Nikoh uzuklari"
          lead="Do'konlarimizda hozir bor uzuklar. O'lchamini bilmasangiz — uzuk o'lchami qo'llanmasiga qarang yoki filialda taqib ko'ring."
        />
      </div>
      <div className="-mx-5 sm:-mx-8" id="kelin-seti">
        <CrmTanlov
          cat="tilla"
          q="to'plam"
          id="toy-set"
          title="Kelin seti va to'plamlar"
          lead="Sirg'a, uzuk va marjon bir to'plamda — sovchilik va kelin uchun."
        />
        <CrmTanlov cat="tilla" q="sirg'a" n={4} id="toy-sirga" title="Sirg'alar" lead="Sovchilikka va kelin salomga." />
      </div>

      <div id="sep">
        <Blok title="Sep: nimalar kerak bo'ladi">
          <p>Ko&apos;p oilalar sepga oladigan narsalar — ro&apos;yxatni filialga olib kelsangiz, bittada tanlab chiqasiz:</p>
          <ul className="tv-sep">
            {SEP.map(([x, y]) => (
              <li key={x}>
                <span className="font-semibold text-ink">{x}:</span> {y}
              </li>
            ))}
          </ul>
          <p>
            {site.freeDeliveryArea}da yetkazish va o&apos;rnatish bepul, mebelni yig&apos;ib beramiz —{" "}
            <Link href="/xizmatlar/" className="font-semibold text-purple underline-offset-4 hover:underline">
              xizmatlar
            </Link>
            .
          </p>
        </Blok>
      </div>
      <div className="-mx-5 mt-10 sm:-mx-8">
        <CrmTanlov cat="texnika" id="toy-texnika" title="Sepga texnika" />
        <CrmTanlov cat="mebel" id="toy-mebel" title="Sepga mebel" />
      </div>
    </Sahifa>
  );
}
