/**
 * Bosh sahifaning raqamli yon navigatsiyasi 01–04 (dizayn tadqiqoti #10; Nothing, Lightweight). Faqat keng
 * ekranda. Joriy bo'lim — lib/media.ts (`[data-bolim-nav]`, IntersectionObserver). Oddiy havolalar — JS'siz ham.
 */
const BOLIMLAR = [
  { id: "muddatli-tolov", nom: "To'lov" },
  { id: "yonalishlar", nom: "Yo'nalishlar" },
  { id: "filiallar", nom: "Filiallar" },
  { id: "biz-haqimizda", nom: "Ishonch" },
];

export function UyBolimlar() {
  return (
    <nav className="ubol" aria-label="Bosh sahifa bo'limlari" data-bolim-nav="">
      <ol>
        {BOLIMLAR.map((b, i) => (
          <li key={b.id}>
            <a href={`#${b.id}`} data-bolim={b.id}>
              <span className="ubol-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="ubol-t">{b.nom}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
