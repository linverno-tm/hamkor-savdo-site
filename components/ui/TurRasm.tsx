import type { ReactNode } from "react";
import { tovarTuri, TUR_NOMI, type Tur } from "@/lib/tovar-turi";

/**
 * Rasmi yo'q tovar kartasi uchun turiga mos chizma (egasi 08.12: "texnika nomiga mos
 * nimadir animatsiya"). Logotip o'rnida: kir yuvish mashinasi, muzlatgich, uzuk...
 *
 * Har chizmada bitta "jonli" qism bor — karta ustiga sichqoncha kelganda yoki
 * klaviatura bilan tanlanganda o'ynaydi (app/globals.css > .tr): baraban aylanadi,
 * muzlatgich eshigi ochiladi, choynakdan bug' chiqadi, uzuk yaltiraydi.
 * Harakat kamaytirilgan bo'lsa — faqat chizma. 3D emas: katalogda 2500+ karta bor,
 * har birida 3D sahna telefonni qotiradi; chizma ~1 KB va darhol chiqadi.
 *
 * viewBox 160×120; chiziq — oq (currentColor), urg'u — sariq (.y / .yl), tana — .b.
 */

const G: Record<Tur, ReactNode> = {
  kir: (
    <>
      <rect className="b" x="48" y="16" width="64" height="88" rx="7" />
      <path d="M48 32h64" />
      <rect className="y" x="56" y="22" width="22" height="4" rx="2" />
      <circle cx="101" cy="24" r="3.5" />
      <circle cx="80" cy="67" r="24" />
      <g className="a-spin">
        <circle cx="80" cy="67" r="16" strokeOpacity=".45" />
        <circle className="y" cx="72" cy="61" r="4" />
        <circle cx="88" cy="71" r="4.5" />
        <circle className="y" cx="79" cy="77" r="2.5" />
      </g>
    </>
  ),
  muzlatgich: (
    <>
      <rect className="b" x="56" y="8" width="48" height="98" rx="7" />
      <rect className="y" x="59" y="44" width="42" height="58" rx="3" opacity=".85" />
      <g className="a-door">
        <rect className="p" x="56" y="40" width="48" height="66" rx="5" />
        <path d="M96 52v18" />
      </g>
      <path d="M56 40h48M96 18v14" />
      <path className="a-twinkle" d="M120 20v12M114 26h12M116 22l8 8M124 22l-8 8" strokeWidth="2" />
    </>
  ),
  konditsioner: (
    <>
      <rect className="b" x="22" y="26" width="116" height="36" rx="11" />
      <path d="M34 52h92" />
      <circle className="y" cx="122" cy="37" r="3" />
      <g className="a-air" strokeWidth="2.5">
        <path d="M46 70q9 10 0 22" />
        <path d="M80 70q9 10 0 22" />
        <path d="M114 70q9 10 0 22" />
      </g>
    </>
  ),
  televizor: (
    <>
      <rect className="b" x="22" y="16" width="116" height="72" rx="5" />
      <g className="a-glow">
        <rect className="y" x="28" y="22" width="104" height="60" rx="2" opacity=".25" />
        <path d="M30 76l26-24 18 14 22-26 34 36" strokeWidth="2.5" />
        <circle className="y" cx="112" cy="36" r="6" />
      </g>
      <path d="M68 88l-4 14M92 88l4 14M54 103h52" />
    </>
  ),
  telefon: (
    <>
      <rect className="b" x="58" y="10" width="44" height="94" rx="9" />
      <path d="M74 18h12" />
      <g strokeWidth="2">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={66 + c * 11} y={30 + r * 13} width="7" height="7" rx="2" />),
        )}
      </g>
      <circle cx="80" cy="94" r="3" />
      <g className="a-pop">
        <rect className="y" x="86" y="14" width="34" height="16" rx="8" />
        <path d="M93 22h20" stroke="#2f1848" strokeWidth="2.5" />
      </g>
    </>
  ),
  kolonka: (
    <>
      <rect className="b" x="58" y="16" width="44" height="88" rx="11" />
      <circle cx="80" cy="40" r="8" />
      <circle cx="80" cy="74" r="16" />
      <circle className="y a-beat" cx="80" cy="74" r="6" />
      <g className="a-wave" strokeWidth="2.5">
        <path d="M112 54q9 16 0 32" />
        <path d="M122 46q15 24 0 48" />
        <path d="M48 54q-9 16 0 32" />
        <path d="M38 46q-15 24 0 48" />
      </g>
    </>
  ),
  noutbuk: (
    <>
      <rect className="b" x="38" y="20" width="84" height="56" rx="5" />
      <path d="M24 82h112l-8 12H32Z" className="b" />
      <g strokeWidth="2.5" strokeOpacity=".7">
        <path d="M50 36h44M50 46h30M50 56h38" />
      </g>
      <rect className="y a-blink" x="92" y="52" width="4" height="10" stroke="none" />
    </>
  ),
  changyutgich: (
    <>
      <rect className="b" x="82" y="58" width="50" height="38" rx="16" />
      <circle cx="96" cy="98" r="5" />
      <circle cx="120" cy="98" r="5" />
      <circle className="y" cx="118" cy="72" r="5" />
      <path d="M84 72C58 70 60 40 46 40L34 92" />
      <rect className="b" x="20" y="92" width="32" height="7" rx="3.5" />
      <g className="a-suck">
        <circle className="y" cx="62" cy="100" r="2.5" />
        <circle className="y" cx="72" cy="96" r="2" />
        <circle className="y" cx="66" cy="104" r="1.8" />
      </g>
    </>
  ),
  dazmol: (
    <>
      <path className="b" d="M30 90h92q4-18-14-26l-36-12q-28-4-42 38Z" />
      <path d="M62 52q2-16 20-16h22q8 0 8 8v18" />
      <circle className="y" cx="84" cy="72" r="6" />
      <g className="a-steam" strokeWidth="2.5">
        <path d="M44 42q-5-6 0-12t0-12" />
        <path d="M56 38q-5-6 0-12t0-12" />
        <path d="M32 46q-5-6 0-12t0-12" />
      </g>
    </>
  ),
  plita: (
    <>
      <rect className="b" x="38" y="44" width="84" height="62" rx="6" />
      <path d="M38 56h84" />
      <g strokeWidth="2.5">
        <circle cx="50" cy="50" r="2" />
        <circle cx="62" cy="50" r="2" />
        <circle cx="98" cy="50" r="2" />
        <circle cx="110" cy="50" r="2" />
      </g>
      <rect x="50" y="66" width="60" height="30" rx="3" />
      <path d="M48 42h28M86 42h28" />
      <g className="a-flame">
        <path className="y" d="M62 40c-8-6-2-16 0-22 3 6 9 15 0 22Z" stroke="none" />
        <path className="y" d="M100 40c-8-6-2-16 0-22 3 6 9 15 0 22Z" stroke="none" />
      </g>
    </>
  ),
  pech: (
    <>
      <rect className="b" x="26" y="28" width="108" height="64" rx="7" />
      <rect x="34" y="36" width="70" height="48" rx="4" />
      <rect className="y a-glow" x="37" y="39" width="64" height="42" rx="2" opacity=".35" stroke="none" />
      <path d="M52 70h34" />
      <path d="M58 70q11-16 22 0" />
      <path d="M112 38v44" />
      <g strokeWidth="2.5">
        <circle cx="122" cy="46" r="3.5" />
        <circle cx="122" cy="60" r="3.5" />
        <path d="M117 74h10" />
      </g>
    </>
  ),
  isitgich: (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} className="b" x={36 + i * 15} y="36" width="11" height="58" rx="5.5" />
      ))}
      <path d="M36 98h4M116 98h4" />
      <circle className="y" cx="126" cy="44" r="4" />
      <g className="a-steam yl" strokeWidth="2.5">
        <path d="M54 30q-5-6 0-11t0-11" />
        <path d="M80 30q-5-6 0-11t0-11" />
        <path d="M106 30q-5-6 0-11t0-11" />
      </g>
    </>
  ),
  suv: (
    <>
      <rect className="b" x="56" y="12" width="48" height="84" rx="22" />
      <path d="M70 96v10M90 96v10" />
      <circle cx="80" cy="40" r="10" />
      <path className="a-needle yl" d="M80 40l6-6" strokeWidth="2.5" />
      <path className="y a-drop" d="M80 62c-6 8-6 14 0 14s6-6 0-14Z" stroke="none" />
    </>
  ),
  vytyajka: (
    <>
      <rect className="b" x="68" y="8" width="24" height="30" />
      <path className="b" d="M34 68 68 38h24l34 30Z" />
      <path d="M50 68h60" strokeOpacity=".6" />
      <rect className="b" x="60" y="92" width="40" height="14" rx="3" />
      <g className="a-steam" strokeWidth="2.5">
        <path d="M70 88q-5-6 0-10t0-8" />
        <path d="M80 88q-5-6 0-10t0-8" />
        <path d="M90 88q-5-6 0-10t0-8" />
      </g>
    </>
  ),
  choynak: (
    <>
      <path className="b" d="M48 100h64l-7-48q-25-12-50 0Z" />
      <path d="M58 48q22-8 44 0" />
      <circle className="y" cx="80" cy="42" r="4" />
      <path d="M55 64 34 50l5-5" />
      <path d="M106 58q18 4 12 28l-7 4" />
      <path d="M44 104h72" />
      <g className="a-steam" strokeWidth="2.5">
        <path d="M34 40q-5-6 0-11t0-11" />
        <path d="M44 36q-5-6 0-11t0-11" />
      </g>
    </>
  ),
  blender: (
    <>
      <path className="b" d="M56 22h48l-7 52H63Z" />
      <rect x="54" y="14" width="52" height="9" rx="3" />
      <rect className="b" x="52" y="76" width="56" height="28" rx="7" />
      <circle className="y" cx="80" cy="90" r="5" />
      <g className="a-spin">
        <path d="M66 64h28M80 56v16" strokeWidth="3.5" />
      </g>
    </>
  ),
  fen: (
    <>
      <circle className="b" cx="66" cy="46" r="24" />
      <circle cx="66" cy="46" r="10" />
      <rect className="b" x="86" y="36" width="34" height="20" rx="4" />
      <path className="b" d="M58 68l-7 34q0 4 4 4h10l7-38" />
      <rect className="y" x="60" y="80" width="6" height="10" rx="2" stroke="none" />
      <g className="a-air" strokeWidth="2.5">
        <path d="M126 40h20" />
        <path d="M126 46h26" />
        <path d="M126 52h18" />
      </g>
    </>
  ),
  idish: (
    <>
      <path className="b" d="M38 56h84v34q0 14-14 14H52q-14 0-14-14Z" />
      <path d="M30 60h8M122 60h8" />
      <path className="b" d="M44 56q36-22 72 0Z" />
      <circle className="y" cx="80" cy="40" r="4" />
      <rect className="y" x="70" y="76" width="20" height="8" rx="3" stroke="none" />
      <g className="a-steam" strokeWidth="2.5">
        <path d="M64 30q-5-6 0-10t0-10" />
        <path d="M96 30q-5-6 0-10t0-10" />
      </g>
    </>
  ),
  ventilyator: (
    <>
      <circle className="b" cx="80" cy="48" r="34" />
      <g className="a-spin">
        <path className="y" d="M80 48c-4-14 2-26 12-26 4 10-2 20-12 26Z" stroke="none" />
        <path className="y" d="M80 48c14-4 26 2 26 12-10 4-20-2-26-12Z" stroke="none" />
        <path className="y" d="M80 48c4 14-2 26-12 26-4-10 2-20 12-26Z" stroke="none" />
        <path className="y" d="M80 48c-14 4-26-2-26-12 10-4 20 2 26 12Z" stroke="none" />
      </g>
      <circle cx="80" cy="48" r="5" />
      <path d="M80 82v18M62 104h36" />
    </>
  ),
  texnika: (
    <>
      <rect className="b" x="62" y="38" width="36" height="40" rx="7" />
      <path d="M72 26v12M88 26v12" />
      <path d="M80 78q0 18-22 22t-26-6" />
      <path className="y a-beat" d="M83 44 72 60h9l-4 12 12-17h-9Z" stroke="none" />
    </>
  ),
  divan: (
    <>
      <path className="b" d="M30 66V50q0-12 12-12h76q12 0 12 12v16" />
      <rect className="b" x="24" y="62" width="112" height="24" rx="7" />
      <rect className="b" x="16" y="54" width="18" height="38" rx="7" />
      <rect className="b" x="126" y="54" width="18" height="38" rx="7" />
      <path d="M80 42v22M28 92v8M132 92v8" />
      <rect className="y a-bounce" x="40" y="48" width="24" height="16" rx="6" stroke="none" />
    </>
  ),
  krovat: (
    <>
      <rect className="b" x="20" y="30" width="20" height="70" rx="5" />
      <rect className="b" x="36" y="58" width="104" height="22" rx="6" />
      <path d="M140 52v48M36 80v20" />
      <rect className="y" x="44" y="46" width="28" height="13" rx="6" stroke="none" />
      <path d="M78 58h60" strokeOpacity=".5" />
      <g className="a-z yl" strokeWidth="2.5">
        <path d="M86 32h8l-8 9h8" />
        <path d="M100 18h10l-10 11h10" />
      </g>
    </>
  ),
  shkaf: (
    <>
      <rect className="b" x="42" y="10" width="76" height="92" rx="5" />
      <g className="yl" strokeWidth="2.5">
        <path d="M50 24h24M56 24v6M68 24v6" />
        <path d="M52 30l-2 26h12l-1-26M66 30l-2 22h12l-1-22" />
      </g>
      <g className="a-door">
        <rect className="p" x="42" y="10" width="38" height="92" rx="5" />
        <path d="M73 50v12" />
      </g>
      <path d="M87 50v12M48 102v6M112 102v6" />
    </>
  ),
  oshxona: (
    <>
      <rect className="b" x="26" y="14" width="108" height="28" rx="4" />
      <path d="M62 14v28M98 14v28" />
      <rect className="b" x="22" y="60" width="116" height="42" rx="4" />
      <rect x="18" y="54" width="124" height="7" rx="3" />
      <path d="M58 62v40M98 62v40M50 76v8M66 76v8M106 76v8" />
      <path d="M104 54V44h12v4" />
      <path className="y a-drop" d="M116 50c-3 4-3 7 0 7s3-3 0-7Z" stroke="none" />
    </>
  ),
  stol: (
    <>
      <rect className="b" x="20" y="54" width="120" height="9" rx="3" />
      <path d="M32 63v40M128 63v40M48 63l-6 18M112 63l6 18" />
      <rect className="b" x="72" y="38" width="16" height="16" rx="3" />
      <g className="a-sway">
        <path className="y" d="M80 38c-12-4-14-16-8-22 6 4 10 12 8 22Z" stroke="none" />
        <path className="y" d="M80 38c10-6 18-6 22-2-4 6-12 6-22 2Z" stroke="none" opacity=".7" />
      </g>
    </>
  ),
  stul: (
    <>
      <rect className="b" x="48" y="16" width="64" height="50" rx="12" />
      <rect className="b" x="40" y="62" width="80" height="20" rx="7" />
      <rect className="b" x="30" y="46" width="16" height="42" rx="7" />
      <rect className="b" x="114" y="46" width="16" height="42" rx="7" />
      <path d="M46 88v14M114 88v14" />
      <rect className="y a-bounce" x="58" y="54" width="44" height="10" rx="5" stroke="none" />
    </>
  ),
  gilam: (
    <>
      <g className="a-sway">
        <rect className="b" x="32" y="18" width="96" height="80" rx="3" />
        <rect x="42" y="28" width="76" height="60" rx="2" strokeOpacity=".6" />
        <path className="y" d="M80 38l14 20-14 20-14-20Z" stroke="none" />
        <path d="M80 46l8 12-8 12-8-12Z" />
        <path d="M36 98v8M48 98v8M60 98v8M72 98v8M84 98v8M96 98v8M108 98v8M120 98v8" strokeWidth="2" />
      </g>
    </>
  ),
  mebel: (
    <>
      <path className="b" d="M58 44h44l-9-26H67Z" />
      <path d="M80 44v52M62 102h36" />
      <path className="y a-glow" d="M60 46h40l14 40H46Z" stroke="none" opacity=".3" />
    </>
  ),
  velosiped: (
    <>
      {/* Orqa g'ildirak chapda, old g'ildirak va rul o'ngda — o'ngga ketyapti (tezlik chiziqlari ortida). */}
      {[42, 118].map((cx) => (
        <g key={cx} className="a-spin">
          <circle cx={cx} cy="80" r="22" />
          <path d={`M${cx - 22} 80h44M${cx} 58v44M${cx - 15} 65l30 30M${cx + 15} 65l-30 30`} strokeWidth="1.5" strokeOpacity=".45" />
          <circle cx={cx} cy="80" r="2.5" />
        </g>
      ))}
      {/* Rama: orqa vilka, egar trubasi, yuqori va pastki truba, old vilka. */}
      <path d="M42 80 66 48 76 82ZM66 48l40-2M76 82l33-30M106 44l12 36" />
      {/* Egar. */}
      <path d="M66 48l-3-10" />
      <path d="M53 37q9-4 20 0" strokeWidth="5" />
      {/* Rul: ustun, oldinga egilgan dasta. */}
      <path d="M106 44l-2-11" />
      <path d="M97 33h10q6 0 7 6" />
      {/* Yulduzcha va pedal. */}
      <circle className="yl" cx="76" cy="82" r="6" strokeWidth="2.5" />
      <path d="M76 82l7 10" strokeWidth="2.5" />
      <rect className="y" x="79" y="91" width="9" height="4" rx="1.5" stroke="none" />
      <g className="a-speed yl" strokeWidth="2.5">
        <path d="M4 68h12M0 78h12M6 88h10" />
      </g>
    </>
  ),
  skuter: (
    <>
      {[40, 122].map((cx) => (
        <g key={cx} className="a-spin">
          <circle cx={cx} cy="88" r="13" />
          <path d={`M${cx - 13} 88h26M${cx} 75v26`} strokeWidth="1.5" strokeOpacity=".5" />
        </g>
      ))}
      <path className="b" d="M40 88l16-8h52l14 8" />
      <path d="M122 88 108 28M96 28h20" />
      <circle className="y" cx="112" cy="40" r="3.5" stroke="none" />
      <g className="a-speed yl" strokeWidth="2.5">
        <path d="M6 74h14M2 84h12M8 94h10" />
      </g>
    </>
  ),
  uzuk: (
    <>
      <ellipse className="yl" cx="80" cy="72" rx="30" ry="26" strokeWidth="7" />
      <path className="b" d="M80 28l13 11-13 13-13-13Z" />
      <path d="M67 39h26" strokeWidth="2" />
      <Uchqun x={116} y={34} />
      <Uchqun x={46} y={42} k={1} />
      <Uchqun x={118} y={92} k={2} s={0.6} />
    </>
  ),
  sirga: (
    <>
      {[58, 102].map((x) => (
        <g key={x}>
          <path d={`M${x} 22q-10 0-10 10t10 8`} />
          <path className="yl" d={`M${x} 40v8`} strokeWidth="3" />
          <path className="yl b" d={`M${x} 48c-14 14-14 34 0 40 14-6 14-26 0-40Z`} strokeWidth="4" />
          <circle cx={x} cy="72" r="4" />
        </g>
      ))}
      <Uchqun x={126} y={30} />
      <Uchqun x={30} y={84} k={1} s={0.7} />
    </>
  ),
  bilaguzuk: (
    <>
      <ellipse className="yl" cx="80" cy="64" rx="48" ry="24" strokeWidth="8" />
      <ellipse cx="80" cy="64" rx="38" ry="15" strokeOpacity=".3" />
      {[-30, -10, 10, 30].map((dx) => (
        <circle key={dx} cx={80 + dx} cy={88 - Math.abs(dx) / 5} r="3" />
      ))}
      <Uchqun x={128} y={30} />
      <Uchqun x={36} y={98} k={1} s={0.7} />
    </>
  ),
  zanjir: (
    <>
      <g className="yl" strokeWidth="3.5">
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (0.1 + (i / 8) * 0.8);
          return (
            <ellipse
              key={i}
              cx={80 - Math.cos(a) * 52}
              cy={18 + Math.sin(a) * 46}
              rx="7"
              ry="4.5"
              transform={`rotate(${(a * 180) / Math.PI - 90} ${80 - Math.cos(a) * 52} ${18 + Math.sin(a) * 46})`}
            />
          );
        })}
      </g>
      <path className="b" d="M80 72l12 14-12 18-12-18Z" />
      <Uchqun x={120} y={96} />
      <Uchqun x={36} y={96} k={1} s={0.6} />
    </>
  ),
};

/** To'rt uchli yulduzcha — tilla yaltirashi. */
function Uchqun({ x, y, k = 0, s = 1 }: { x: number; y: number; k?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className={`y a-twinkle k${k}`} d="M0-10 2.5-2.5 10 0 2.5 2.5 0 10-2.5 2.5-10 0-2.5-2.5Z" stroke="none" />
    </g>
  );
}

export function TurRasm({
  name,
  category,
  className,
  nomsiz,
}: {
  name: string;
  category: string;
  className?: string;
  /** Tur nomi kartaning o'z yorlig'ida bo'lsa, chizma ostida takrorlanmaydi. */
  nomsiz?: boolean;
}) {
  const tur = tovarTuri(name, category);
  return (
    <span
      className={`tr on-purple relative flex w-full flex-col items-center justify-center gap-1 overflow-hidden bg-purple px-5 text-center ${className ?? ""}`}
    >
      <svg
        viewBox="0 0 160 120"
        className="tr-svg"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {G[tur]}
      </svg>
      {nomsiz ? null : <span className="text-sm leading-snug text-on-purple-2">{TUR_NOMI[tur]}</span>}
      {/* Haqiqiy surat emasligi (egasi 08.12): CRM'da rasm tasdiqlansa karta o'zi haqiqiy rasmni ko'rsatadi. */}
      <span className="tr-namuna">Namuna · surati tez orada</span>
    </span>
  );
}
