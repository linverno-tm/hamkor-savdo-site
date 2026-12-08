"use client";

import { useEffect, useState } from "react";
import { TurRasm } from "@/components/ui/TurRasm";

/**
 * Mahsulot sahifasidagi katta rasm (app/mahsulot/shablon). Qiymatlarni server
 * (public/api/mahsulot.php) shablon belgilarining o'rniga qo'yadi — build vaqtida
 * rasm bor-yo'qligi noma'lum. Rasmi yo'q tovar (katalog-rasmsiz.svg) brauzerda
 * turiga mos chizmaga almashadi (components/ui/TurRasm.tsx); JavaScript'siz —
 * neytral belgi qoladi.
 */
export function TovarRasmSahifa({ img, name, cat }: { img: string; name: string; cat: string }) {
  const [chizma, setChizma] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- server o'rnatgan qiymatni bir marta tekshiradi
    if (img.endsWith("/katalog-rasmsiz.svg")) setChizma(true);
  }, [img]);
  if (chizma) return <TurRasm className="tr-play h-full" name={name} category={cat} />;
  return <img src={img} width={640} height={480} alt={name} decoding="async" fetchPriority="high" />;
}
