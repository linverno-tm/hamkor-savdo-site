import Link from "next/link";
import { site } from "@/data/site";
import { content } from "@/lib/content";

/**
 * «Muddatli to'lov kimga beriladi» (07.12.2026; idea.uz, Alif Shop yordam sahifalari kabi) — /muddatli-tolov/.
 *
 * Faqat tasdiqlangan faktlar: hujjatlar (pasport + plastik karta, kafilsiz), muddat (sozlamadan),
 * oylik to'lov narx va muddatga qarab operator aytadi. Ustama foizi, kechiksa nima bo'lishi va
 * muddatidan oldin to'lash — egasi content.json > texts ga yozmaguncha CHIQMAYDI.
 */
export function MuddatliKimga() {
  const M = site.facts.installmentMonthsMax;
  const t = content.texts;
  const qator: { q: string; a: React.ReactNode }[] = [
    {
      q: "Kimga beriladi",
      a: "Pasporti va plastik kartasi bor mijozga. Kafil, ish joyidan ma'lumotnoma kerak emas.",
    },
    {
      q: "Necha oyga",
      a: `${M} oygacha. Muddatni o'zingiz tanlaysiz.`,
    },
    {
      q: "Oylik to'lov qancha",
      a: (
        <>
          Mahsulot narxi va tanlangan muddatga qarab hisoblanadi. Saytda summa yozilmaydi — katalogdagi «Oylik to&apos;lovni
          bilish» tugmasini bosing yoki qo&apos;ng&apos;iroq qiling, operator aniq aytadi.{" "}
          <Link href="/katalog/" className="font-semibold text-purple underline-offset-4 hover:underline">
            Katalog
          </Link>
        </>
      ),
    },
    {
      q: "Qayerda rasmiylashtiriladi",
      a: "Filialda, joyida. Mahsulotni shu kuni olib ketasiz yoki yetkazib beramiz.",
    },
  ];
  if (t.installmentMarkup?.trim()) qator.push({ q: "Ustama", a: t.installmentMarkup });
  if (t.installmentLate?.trim()) qator.push({ q: "To'lov kechiksa", a: t.installmentLate });
  if (t.installmentEarly?.trim()) qator.push({ q: "Muddatidan oldin to'lash", a: t.installmentEarly });

  return (
    <section aria-labelledby="kimga-h" className="uy-sec">
      <div className="u-wrap">
        <p className="kicker">Shartlar</p>
        <h2 id="kimga-h" className="display mt-3 text-3xl sm:text-4xl">
          Muddatli to&apos;lov kimga beriladi
        </h2>
        <dl className="tv-shartlar mt-8">
          {qator.map((x) => (
            <div key={x.q}>
              <dt>{x.q}</dt>
              <dd>{x.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
