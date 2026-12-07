"use client";

import { useState } from "react";
import { SorovTugma } from "@/components/sections/Xizmat";

/**
 * Mahsulot sahifasining (app/mahsulot/shablon -> api/mahsulot.php) interaktiv bo'laklari.
 *
 * Sahifa shablondan to'ldiriladi: props'dagi qiymatlar build vaqtida HSX…XSH belgilari, serverda esa
 * haqiqiy qiymatlar (HTML'da ham, React ma'lumotida ham bir xil almashtiriladi). Shuning uchun bu yerda
 * render props'ga qarab SHARTLI o'zgarmasin — aks holda shablon HTML'i bilan gidratatsiya mos kelmaydi.
 * Ko'rinish/yashirinish — server qo'ygan klass bilan (`hidden`).
 */

export function TovarTugmalar({
  id,
  name,
  codes,
  tel,
  bandCls,
}: {
  id: string;
  name: string;
  /** «asaka-umid,andijon-amir-temur» */
  codes: string;
  tel: string;
  bandCls: string;
}) {
  const tovar = { id, name, branches: codes.split(",").filter(Boolean) };
  return (
    <div className="mt-6 flex flex-col gap-3">
      <SorovTugma turi="oylik" tovar={tovar} className="btn btn-yellow">
        Oylik to&apos;lovni bilish
      </SorovTugma>
      <div className={`flex flex-wrap gap-3 ${bandCls}`}>
        <SorovTugma turi="band" tovar={tovar} className="btn btn-outline flex-1">
          Do&apos;konda ko&apos;rish uchun band qilish
        </SorovTugma>
      </div>
      <div className="flex flex-wrap gap-3">
        <a href={`tel:${tel}`} className="btn btn-outline flex-1">
          Qo&apos;ng&apos;iroq qilish
        </a>
        <a href={`/api/tg.php?t=${id}`} target="_blank" rel="noopener nofollow" className="btn btn-outline flex-1">
          Telegram&apos;da so&apos;rash
        </a>
      </div>
      <p className="text-sm text-ink-3">Telegram&apos;da tovar kodi ({id}) bilan yoziladi — operator narx va oylik to&apos;lovni aytadi.</p>
    </div>
  );
}

/**
 * Zalda olingan qisqa video sharh (20–40 s). Video Telegram kanalidagi post yoki boshqa havola;
 * sahifa ochilganda hech narsa yuklanmaydi — faqat bosilganda (Telegram posti — shu yerda, boshqasi — yangi oynada).
 */
export function VideoSharh({ url, cls }: { url: string; cls: string }) {
  const [ochiq, setOchiq] = useState(false);
  const tg = /^https:\/\/t\.me\/[A-Za-z0-9_]+\/\d+$/.test(url);
  return (
    <div className={`mt-8 ${cls}`}>
      <h2 className="text-xl font-bold text-ink">Do&apos;kondan video</h2>
      {ochiq && tg ? (
        <iframe
          src={`${url}?embed=1`}
          title="Video sharh"
          loading="lazy"
          className="mt-3 w-full max-w-md rounded-xl border border-line bg-white"
          style={{ height: 560 }}
        />
      ) : (
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className="btn btn-outline mt-3"
          onClick={(e) => {
            if (tg) {
              e.preventDefault();
              setOchiq(true);
            }
          }}
        >
          Videoni ko&apos;rish
        </a>
      )}
    </div>
  );
}
