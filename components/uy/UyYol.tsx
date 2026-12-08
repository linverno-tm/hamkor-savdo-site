import Link from "next/link";
import { site } from "@/data/site";
import { Yukl } from "@/components/ui/Yukl";

/**
 * "Do'kondan uyingizgacha" — muddatli to'lov hikoyasi, so'z emas, rasm bilan.
 *
 * 1) Yo'l: do'kon → hujjat → uy. Kompyuterda yo'l gorizontal, telefonda
 *    tik. Ustida katta 3D yuk mashinasi (egasi 08.12: bitta, tepada) — kichik
 *    SVG mashina olib tashlandi.
 * 2) Taqvim: mahsulot "bugun" uyda (yongan uy), to'lov esa oylarga bo'lingan —
 *    ekranga kirganda derazalar birin-ketin yonadi (lib/motion.ts > data-m).
 *    Summa yoki foiz ko'rsatilmaydi: oylik to'lov mahsulot va muddatga bog'liq
 *    (egasi: kalkulyator qo'yilmaydi).
 *
 * `id="muddatli-tolov"` — filial sahifalari `/#muddatli-tolov` ga havola beradi.
 */
export function UyYol() {
  const oy = site.facts.installmentMonthsMax;
  const months = Array.from({ length: oy }, (_, i) => i + 1);

  return (
    <section id="muddatli-tolov" aria-labelledby="yol-title" className="uy-sec uy">
      <div className="u-wrap">
        <h2 id="yol-title" className="u-h2">
          Do&apos;kondan uyingizgacha — uch qadam
        </h2>

        {/* Sahna va qadamlar ekranda "to'xtab" turadi, mijoz aylantirgan sari hikoya 1 → 2 → 3
            yuradi, oxirida sahifa davom etadi (egasi 08.12: "avval mijoz animatsiyani to'liq ko'rsin").
            Faqat JS bo'lganda (lib/motion.ts > yol qo'yadigan .yol-pinned); bo'lmasa — oddiy oqim. */}
        <div className="yol-pin">
          <div className="yol-stick">
            {/* Katta yuk mashinasi — kechki yo'lda HAMKOR SAVDO belgisi bilan (egasi 08.12).
                3D: tools/hero3d/yuk.js (sahifa bo'shaganda, blok yaqinlashganda). Undan oldin,
                kuchsiz qurilmada va harakat kamaytirilganda — shu chizma. Bezak: matn yuqorida. */}
            <div className="yuk" data-yuk3d="" aria-hidden="true">
              <svg className="yuk-poster" viewBox="0 0 960 420" preserveAspectRatio="xMidYMid slice">
                <rect width="960" height="420" fill="#1c0f2e" />
                <path d="M0 250h60v-70h50v70h40v-110h70v110h50v-60h60v60h90v-90h60v90h70v-130h80v130h60v-80h60v80h70v-50h90v50h50" fill="#2b1842" />
                <rect y="300" width="960" height="120" fill="#2a1d3a" />
                <rect y="306" width="960" height="4" fill="#ffffff" opacity=".6" />
                <path d="M40 372h90M220 372h90M400 372h90M580 372h90M760 372h90" stroke="#dfd01f" strokeWidth="5" />
                <ellipse cx="470" cy="330" rx="300" ry="16" fill="#000" opacity=".45" />
                <g transform="translate(200 110)">
                  <rect x="0" y="0" width="360" height="190" rx="6" fill="#f6f3fa" />
                  <rect x="0" y="168" width="360" height="22" fill="#5a3089" />
                  <rect x="0" y="162" width="360" height="6" fill="#dfd01f" />
                  <svg x="26" y="40" width="250" height="68" viewBox="0 0 1064 289" fill="#5a3089">
                    <use href="#hs-logo-mark" />
                    <use href="#hs-logo-word" />
                  </svg>
                  <path d="M364 48h96q14 0 22 12l38 62v80H364Z" fill="#5a3089" />
                  <path d="M392 64h66q8 0 12 7l28 47h-106Z" fill="#140a22" />
                  <rect x="508" y="150" width="14" height="20" rx="3" fill="#fff6c8" />
                  <rect x="0" y="200" width="520" height="12" fill="#1b1622" />
                  <g fill="#141118">
                    <circle cx="80" cy="218" r="34" />
                    <circle cx="430" cy="218" r="34" />
                  </g>
                  <g fill="#c9c4d4">
                    <circle cx="80" cy="218" r="18" />
                    <circle cx="430" cy="218" r="18" />
                  </g>
                </g>
              </svg>
              <span className="yuk-yukl">3D yuklanmoqda</span>
              {/* Mashina qaysi qadamda — sahnaning o'zida (pastdagi uch qadam bilan birga yonadi). */}
              <ol className="yuk-q">
                <li><b>1</b><span>Tanlaysiz</span></li>
                <li><b>2</b><span>Pasport va karta</span></li>
                <li><b>3</b><span>Uyingizga olib boramiz</span></li>
              </ol>
            </div>

            <div className="yol" data-m="">
            {/* Yo'l — bezak (yuk mashinasi yuqorida, 3D). */}
            <div className="yol-road" aria-hidden="true">
            </div>
              <ol className="yol-list">
              <li className="yol-step">
                <div className="yol-pic yol-pic--foto yk">
                  <Yukl />
                  <img
                    src="/filiallar/shahrixon-ozodbek/zal-7-480.webp"
                    width={480}
                    height={360}
                    alt="HAMKOR SAVDO Shahrixon filiali savdo zali"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <p className="yol-n" aria-hidden="true">1</p>
                <h3 className="yol-t">Tanlaysiz</h3>
                <p className="yol-d">Do&apos;konda yoki telefon orqali</p>
              </li>

              <li className="yol-step">
                <div className="yol-pic yol-pic--hujjat" aria-hidden="true">
                  <svg viewBox="0 0 160 120">
                    <rect className="h-pass" x="18" y="14" width="74" height="96" rx="8" />
                    <circle className="h-gerb" cx="55" cy="50" r="15" />
                    <path className="h-txt" d="M36 82h38M42 92h26" />
                    <rect className="h-card" x="68" y="52" width="80" height="52" rx="8" />
                    <rect className="h-chip" x="80" y="66" width="16" height="12" rx="2" />
                    <path className="h-num" d="M80 92h56" />
                  </svg>
                </div>
                <p className="yol-n" aria-hidden="true">2</p>
                <h3 className="yol-t">Pasport va karta</h3>
                <p className="yol-d">Kafil va ma&apos;lumotnoma kerak emas</p>
              </li>

              <li className="yol-step">
                <div className="yol-pic yol-pic--uy" aria-hidden="true">
                  <svg viewBox="0 0 160 120">
                    <path className="u-uy" d="M30 112V52L80 16l50 36v60Z" />
                    <rect className="u-deraza" x="66" y="58" width="28" height="26" rx="2" />
                    <path className="u-ramka" d="M80 58v26M66 71h28" />
                  </svg>
                </div>
                <p className="yol-n" aria-hidden="true">3</p>
                <h3 className="yol-t">Uyingizga olib boramiz</h3>
                <p className="yol-d">
                  {site.freeDeliveryArea}da yetkazish va o&apos;rnatish bepul
                </p>
              </li>

              </ol>
            </div>
          </div>
          <div className="yol-pin-sp" aria-hidden="true" />
        </div>

        <div className="tqv" data-m="">
          <div className="tqv-head">
            <p className="tqv-big">
              <span className="tqv-bugun">Bugun</span> mahsulot uyda.
            </p>
            <p className="tqv-sub">To&apos;lov esa {oy} oyga bo&apos;linadi.</p>
          </div>
          <ol className="tqv-row" aria-label={`To'lov ${oy} oygacha bo'linadi`}>
            <li className="tqv-uy">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M4 37V16L20 4l16 12v21Z" />
                <rect x="15" y="20" width="10" height="10" rx="1" />
              </svg>
              <span>Bugun</span>
            </li>
            {months.map((m) => (
              <li key={m} className="tqv-oy" style={{ ["--i" as string]: m }}>
                <span className="tqv-win" aria-hidden="true" />
                <span>{m}-oy</span>
              </li>
            ))}
          </ol>
          <Link href="/muddatli-tolov" className="u-link">
            Muddatli to&apos;lov shartlari
          </Link>
        </div>
      </div>
    </section>
  );
}
