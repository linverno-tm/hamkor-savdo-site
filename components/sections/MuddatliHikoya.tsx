import { site } from "@/data/site";

/**
 * Muddatli to'lov — 4 qadam skroll hikoyasi (dizayn tadqiqoti #9, Vaonis Atlas uslubi). Narxsiz.
 * Chap ustun qotib turadi (position: sticky) va joriy qadamni ko'rsatadi, o'ngda qadamlar almashadi.
 * Joriy qadam — lib/media.ts (`[data-hikoya]`, IntersectionObserver); JS'siz — hamma qadam oddiy ro'yxat.
 */
export function MuddatliHikoya() {
  const oy = site.facts.installmentMonthsMax;
  const QADAM = [
    { t: "Pasport va karta", d: "Pasport va plastik kartangiz bo'lsa yetarli. Kafil va ish joyidan ma'lumotnoma kerak emas." },
    { t: "Tovarni tanlaysiz", d: "Do'konda yoki telefon orqali. Narx va oylik to'lovni operator yoki sotuvchi aytadi." },
    { t: "Shartnoma", d: `Filialda joyida rasmiylashtiramiz. Muddat — ${oy} oygacha, o'zingiz tanlaysiz.` },
    { t: "Uyingizga", d: `Shu kuni olib ketasiz yoki ${site.freeDeliveryArea}da bepul yetkazib, o'rnatib beramiz.` },
  ];
  return (
    <section aria-labelledby="hik-title" className="uy-sec hik" data-hikoya="" data-joriy="0">
      <div className="u-wrap hik-grid">
        <div className="hik-chap">
          <p className="kicker">4 qadam</p>
          <h2 id="hik-title" className="u-h2">
            Muddatli to&apos;lov qanday rasmiylashtiriladi
          </h2>
          <p className="hik-raqam" aria-hidden="true">
            {QADAM.map((_, i) => (
              <span key={i} data-r={i}>
                {String(i + 1).padStart(2, "0")}
              </span>
            ))}
            <small>/ 04</small>
          </p>
        </div>
        <ol className="hik-ong">
          {QADAM.map((q, i) => (
            <li key={q.t} data-qadam={i}>
              <span className="hik-n" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{q.t}</h3>
              <p>{q.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
