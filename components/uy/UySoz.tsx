import { site } from "@/data/site";
import { cityList } from "@/data/branches";

/**
 * Ekran kengligidagi «HAMKOR» so'z-maskasi (dizayn tadqiqoti #1, CANCAN uslubi): harflar ichida filialdagi
 * haqiqiy savdo zali surati, skroll bilan sekin siljiydi (CSS `background-clip: text` +
 * `animation-timeline: view()`; qo'llamaydigan brauzerda — qotgan surat). Kutubxona yo'q, JS yo'q.
 *
 * So'z CSS `content: attr(data-soz)` orqali chiziladi: kirillcha nusxa (tools/uz-kr-build.mjs) matn tugunlarini
 * o'giradi — logotipdagi lotin «HAMKOR» saqlanib qoladi. Ekran o'quvchi uchun pastdagi qator yetarli.
 */
export function UySoz() {
  return (
    <section aria-labelledby="soz-title" className="usoz">
      <p className="usoz-soz" data-soz="HAMKOR" aria-hidden="true" />
      <div className="u-wrap usoz-pas">
        <h2 id="soz-title" className="usoz-h">
          {site.facts.branchCount} ta filial — {cityList()}
        </h2>
        <p className="usoz-izoh">Harflar ichida — Shahrixon filiali (Ozodbek savdo markazi) savdo zali.</p>
      </div>
    </section>
  );
}
