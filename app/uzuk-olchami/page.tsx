import Link from "next/link";
import { Sahifa, Blok, sahifaMeta } from "@/components/sections/Sahifa";

/**
 * Uzuk o'lchami qo'llanmasi (07.12.2026). O'zbekistonda (MDH tizimi) uzuk o'lchami — uzuk ichki
 * diametri, millimetrda: 17-o'lcham = 17 mm. Barmoq aylanasi = π × diametr. Jadval shu formuladan
 * hisoblanadi, qo'lda yozilgan raqam yo'q.
 */

export const metadata = sahifaMeta(
  "/uzuk-olchami",
  "Uzuk o'lchamini qanday aniqlash mumkin — jadval (mm) | HAMKOR SAVDO",
  "Uyda uzuk o'lchamini ip va chizg'ich bilan yoki bor uzuk bo'yicha aniqlang. Ichki diametr va barmoq aylanasi jadvali (15–23 o'lcham).",
);

const OLCHAMLAR = Array.from({ length: 17 }, (_, i) => 15 + i * 0.5);
const f1 = (n: number) => n.toFixed(1).replace(".", ",");
const fo = (n: number) => (Number.isInteger(n) ? String(n) : f1(n));

export default function Page() {
  const faq = [
    {
      q: "Uzuk o'lchami nimani bildiradi?",
      a: "Uzukning ichki diametrini millimetrda. Masalan, 17-o'lchamli uzukning ichi 17 mm.",
    },
    {
      q: "Ikki o'lcham orasida chiqsa-chi?",
      a: "Kattarog'ini oling. Barmoq kechqurun va issiqda biroz kattalashadi, bo'g'im ham uzuk o'tishiga xalaqit beradi.",
    },
  ];
  return (
    <Sahifa
      page="/uzuk-olchami"
      yol={[
        { name: "Tilla", href: "/tilla" },
        { name: "Uzuk o'lchami", href: "/uzuk-olchami" },
      ]}
      kicker="Tilla"
      h1="Uzuk o'lchamini aniqlash"
      lead={<p>O&apos;lcham — uzukning ichki diametri, millimetrda. Uyda ikki usul bilan aniqlasa bo&apos;ladi.</p>}
      formLead="O'lchamni aniqlay olmadingizmi? Filialga keling — uzuklarni taqib ko'rib tanlaysiz. Ariza qoldirsangiz, qaysi filialga qachon kelishni kelishamiz."
      ld={[
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
        },
      ]}
    >
      <Blok id="bor-uzuk" title="1-usul: bor uzuk bo'yicha">
        <ol className="list-decimal space-y-2 pl-6">
          <li>Sizga to&apos;g&apos;ri keladigan uzukni oling (o&apos;sha barmoqqa taqiladigan).</li>
          <li>Chizg&apos;ich bilan ichki diametrini o&apos;lchang — chetidan chetiga, eng keng joyidan.</li>
          <li>Millimetrdagi son — o&apos;lcham. 17,3 mm chiqsa, 17,5 ni oling.</li>
        </ol>
      </Blok>
      <Blok id="ip" title="2-usul: ip va chizg'ich">
        <ol className="list-decimal space-y-2 pl-6">
          <li>Barmog&apos;ingizga ip yoki qog&apos;oz tasma o&apos;rang — siqmasdan, lekin bo&apos;sh ham qoldirmang.</li>
          <li>Kesishgan joyni ruchka bilan belgilang va ipni chizg&apos;ichda o&apos;lchang. Bu — barmoq aylanasi.</li>
          <li>Jadvalning «Aylana» ustunidan eng yaqin sonni toping — chapdagi son o&apos;lcham.</li>
        </ol>
        <p>Kechqurun o&apos;lchang: ertalab barmoq ingichkaroq bo&apos;ladi. Bo&apos;g&apos;imi yo&apos;g&apos;on barmoqda uzuk bo&apos;g&apos;imdan o&apos;tishi kerak.</p>
      </Blok>
      <Blok id="jadval" title="O'lchamlar jadvali">
        <div className="overflow-x-auto">
          <table className="tv-jadval">
            <thead>
              <tr>
                <th scope="col">O&apos;lcham</th>
                <th scope="col">Ichki diametr, mm</th>
                <th scope="col">Aylana, mm</th>
              </tr>
            </thead>
            <tbody>
              {OLCHAMLAR.map((o) => (
                <tr key={o}>
                  <th scope="row">{fo(o)}</th>
                  <td>{f1(o)}</td>
                  <td>{f1(Math.PI * o)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-base">Aylana = 3,14 × diametr. Ayollar uzugi ko&apos;pincha 16–18, erkaklarniki 19–22 o&apos;lcham bo&apos;ladi.</p>
      </Blok>
      <Blok id="savollar" title="Savollar">
        {faq.map((x) => (
          <div key={x.q}>
            <p className="font-semibold text-ink">{x.q}</p>
            <p>{x.a}</p>
          </div>
        ))}
        <p>
          Uzuklar —{" "}
          <Link href="/katalog/?t=tilla&k=Uzuk" className="font-semibold text-purple underline-offset-4 hover:underline">
            katalogda
          </Link>
          , nikoh uzuklari va kelin seti — <Link href="/toy/" className="font-semibold text-purple underline-offset-4 hover:underline">to&apos;y sahifasida</Link>.
        </p>
      </Blok>
    </Sahifa>
  );
}
