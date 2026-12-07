import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/data/site";
import { branches, mapsUrl } from "@/data/branches";
import { tumanlar } from "@/data/tumanlar";
import { Sahifa, Blok, sahifaMeta } from "@/components/sections/Sahifa";
import { Muddatlar, XizmatlarRoyxati } from "@/components/sections/Xizmat";

/**
 * Tuman sahifasi: /yetkazish/asaka/ … (07.12.2026, Texnomart'dagi shahar sahifalari kabi).
 * Faqat tasdiqlangan faktlar: bepul yetkazish va o'rnatish (viloyat ichida), filiallar, muddat.
 */

const M = site.facts.installmentMonthsMax;

export const dynamicParams = false;

export function generateStaticParams() {
  return tumanlar.map((t) => ({ tuman: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ tuman: string }> }) {
  const { tuman } = await params;
  const t = tumanlar.find((x) => x.slug === tuman);
  if (!t) return {};
  return sahifaMeta(
    `/yetkazish/${t.slug}`,
    `${t.nom}: texnika va mebel muddatli to'lovga, bepul yetkazish | HAMKOR SAVDO`,
    `${t.ga} maishiy texnika, mebel va skuterlarni bepul yetkazamiz va o'rnatamiz. ${M} oygacha muddatli to'lov, pasport va karta bilan.${t.filial ? ` ${t.filial}da filialimiz bor.` : ""}`,
  );
}

export default async function Page({ params }: { params: Promise<{ tuman: string }> }) {
  const { tuman } = await params;
  const t = tumanlar.find((x) => x.slug === tuman);
  if (!t) notFound();
  const shu = branches.filter((b) => b.city === t.filial);
  return (
    <Sahifa
      page={`/yetkazish/${t.slug}`}
      yol={[
        { name: "Yetkazib berish", href: "/yetkazish" },
        { name: t.nom, href: `/yetkazish/${t.slug}` },
      ]}
      kicker={t.nom}
      h1={`${t.ga} bepul yetkazamiz`}
      lead={
        <p>
          Texnika, mebel va skuterlarni {t.nom}dagi uyingizgacha olib boramiz va o&apos;rnatib
          beramiz — bepul. To&apos;lovni {M} oygacha bo&apos;lib to&apos;laysiz, rasmiylashtirish uchun pasport va plastik karta kifoya.
        </p>
      }
      formLead={`${t.nom}dan ariza qoldiring — mahsulotni telefonda tanlab, yetkazish kunini kelishamiz.`}
    >
      <Blok id="xizmat" title="Xizmatlar">
        <XizmatlarRoyxati />
      </Blok>
      <Blok id="filiallar" title={shu.length ? `${t.filial}dagi ${shu.length > 1 ? "filiallar" : "filial"}` : "Filiallar"}>
        {shu.length ? null : <p>Mahsulotni filialda ko&apos;rib tanlash mumkin:</p>}
        <ul className="space-y-3">
          {(shu.length ? shu : branches).map((b) => (
            <li key={b.id}>
              <Link href={`/filiallar/${b.id}/`} className="font-semibold text-purple underline-offset-4 hover:underline">
                {b.city} — {b.landmark}
              </Link>
              <span className="block text-base">
                {b.address}, ish vaqti {b.hours} ·{" "}
                <a href={mapsUrl(b)} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">
                  xaritada
                </a>
              </span>
            </li>
          ))}
        </ul>
      </Blok>
      <Blok id="muddat" title="Qachon olasiz">
        <Muddatlar codes={shu.length ? shu.map((b) => b.id) : undefined} />
      </Blok>
      <Blok id="katalog" title="Nimalar bor">
        <p>
          Do&apos;konlarimizdagi mahsulotlar —{" "}
          <Link href="/katalog/" className="font-semibold text-purple underline-offset-4 hover:underline">
            katalogda
          </Link>
          : <Link href="/texnika/" className="text-purple underline-offset-4 hover:underline">texnika</Link>,{" "}
          <Link href="/mebel/" className="text-purple underline-offset-4 hover:underline">mebel</Link>,{" "}
          <Link href="/tilla/" className="text-purple underline-offset-4 hover:underline">tilla</Link>,{" "}
          <Link href="/skuter/" className="text-purple underline-offset-4 hover:underline">skuterlar</Link>.
        </p>
      </Blok>
    </Sahifa>
  );
}
