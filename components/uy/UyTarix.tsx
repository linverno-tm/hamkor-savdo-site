import { TARIX } from "@/data/tarix";

/**
 * «Hamkor tarixi» — yil-yil, skroll bilan (vanta.supply tadqiqoti #5). Muddatli to'lov hikoyasi bilan bitta tizim:
 * chapda joriy yil qotib turadi, o'ngda voqealar (lib/media.ts > [data-hikoya]). Kuchli animatsiya yo'q — sahifada
 * kuchli harakat ikkitadan oshmasin. Sanalar data/tarix.ts da; bo'sh bo'lsa bo'lim chiqmaydi.
 */
export function UyTarix() {
  if (TARIX.length === 0) return null;
  return (
    <section aria-labelledby="tarix-title" className="uy-sec hik" data-hikoya="" data-joriy="0">
      <div className="u-wrap hik-grid">
        <div className="hik-chap">
          <h2 id="tarix-title" className="u-h2">
            Hamkor tarixi
          </h2>
          <p className="hik-raqam" aria-hidden="true">
            {TARIX.map((t, i) => (
              <span key={t.yil} data-r={i}>
                {t.yil}
              </span>
            ))}
          </p>
        </div>
        <ol className="hik-ong">
          {TARIX.map((t, i) => (
            <li key={t.yil} data-qadam={i}>
              <span className="hik-n">{t.yil}</span>
              <p>{t.matn}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
