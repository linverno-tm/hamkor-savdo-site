import Link from "next/link";
import { Aylana } from "@/components/ui/Aylana";

/**
 * Tilla bo'limi boshida «zargarlik vitrinasi» (dizayn tadqiqoti #8, #14): qorong'i fon, barmoq yoki kursor ortidan
 * yuradigan yorug'lik doirasi (lib/media.ts > [data-yoruglik], CSS radial-gradient) va ikkita 360° aylanish —
 * Blender Cycles'da oldindan render qilingan (WebGL kerak emas, kuchsiz telefonda ham silliq).
 * Modellar namuna — do'kondagi buyumlar boshqacha; o'z tovarimizni suratga olsak, shu joyga qo'yiladi.
 */
const T = {
  uz: {
    k: "Zargarlik vitrinasi",
    h: "Oltin 360° da",
    lead: "Surib aylantiring — oltin har tomondan qanday yaltirashini ko'ring.",
    note: "3D namuna (Blender'da render qilingan). Do'kondagi buyumlar, vazni va probasi — katalogda.",
    katalog: "Tilla katalogi",
    olcham: "Uzuk o'lchamini aniqlash",
    uzuk: "Toshli uzuk",
    zanjir: "Zanjir",
    yorliq: "360° — surib aylantiring",
  },
  ru: {
    k: "Ювелирная витрина",
    h: "Золото на 360°",
    lead: "Поверните пальцем или мышью — посмотрите, как золото блестит со всех сторон.",
    note: "3D-пример (рендер в Blender). Изделия в магазине, их вес и пробу смотрите в каталоге.",
    katalog: "Каталог золота",
    olcham: "Как узнать размер кольца",
    uzuk: "Кольцо с камнем",
    zanjir: "Цепочка",
    yorliq: "360° — поверните",
  },
};

export function TillaVitrina({ lang = "uz" }: { lang?: "uz" | "ru" }) {
  const t = T[lang];
  return (
    <section aria-labelledby="tv360-h" className="tvz on-purple text-white" data-yoruglik="">
      <span className="tvz-nur" aria-hidden="true" />
      <div className="wrap relative">
        <p className="kicker">{t.k}</p>
        <h2 id="tv360-h" className="display mt-3 text-3xl sm:text-5xl">
          {t.h}
        </h2>
        <p className="mt-3 max-w-xl text-lg text-on-purple-2">{t.lead}</p>
        <div className="tvz-grid">
          <figure>
            <Aylana dir="/360/uzuk" alt={t.uzuk} label={t.yorliq} />
            <figcaption>{t.uzuk}</figcaption>
          </figure>
          <figure>
            <Aylana dir="/360/zanjir" alt={t.zanjir} label={t.yorliq} />
            <figcaption>{t.zanjir}</figcaption>
          </figure>
        </div>
        <p className="tvz-note">{t.note}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href="/katalog/?t=tilla" className="btn btn-yellow">
            {t.katalog}
          </a>
          {lang === "uz" ? (
            <Link href="/uzuk-olchami" className="btn tvz-btn">
              {t.olcham}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
