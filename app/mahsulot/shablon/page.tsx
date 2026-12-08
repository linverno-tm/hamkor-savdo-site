import Link from "next/link";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import { site } from "@/data/site";
import { muddatliBelgi } from "@/data/xizmatlar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ActionBar } from "@/components/layout/ActionBar";
import { LeadForm } from "@/components/sections/LeadForm";
import { CrmTanlov, type KatalogCat } from "@/components/sections/CrmKatalog";
import { TovarSorovOyna } from "@/components/sections/TovarSorov";
import { Muddatlar, XizmatlarRoyxati } from "@/components/sections/Xizmat";
import { TovarTugmalar, VideoSharh } from "@/components/sections/TovarSahifa";
import { Aylana } from "@/components/ui/Aylana";
import { QisqaVideo } from "@/components/ui/QisqaVideo";

/**
 * MAHSULOT SAHIFASI SHABLONI (07.12.2026). To'g'ridan-to'g'ri ochilmaydi (.htaccess -> 404, robots.txt).
 *
 * Katalog CRM'dan kuniga bir marta keladi, sayt esa statik — har tovarga build vaqtida sahifa yasab
 * bo'lmaydi. Shuning uchun Next shu bitta shablonni yasaydi, serverdagi public/api/mahsulot.php esa
 * /mahsulot/{id}/ so'ralganda HSX…XSH belgilarini katalog keshidagi qiymatlar bilan almashtiradi
 * (natija tovar bo'yicha keshlanadi — CRM'ga so'rov yo'q). Product va BreadcrumbList JSON-LD ni ham
 * o'sha PHP qo'yadi (Offer/narx YO'Q — egasining qarori).
 *
 * Qoidalar (mahsulot.php > hs_mp_qiymat): belgilar faqat harf-raqam; qiymatlardan " \ < > & $ olib
 * tashlanadi — ular HTML'da ham, React ma'lumoti (RSC) ichidagi satrda ham xavfsiz. Ko'rinish/yashirish
 * faqat klass belgisi bilan (render shartlarga bog'liq bo'lmasin — gidratatsiya).
 */

const T = (k: string) => `HSX${k}XSH`;

export const metadata: Metadata = {
  title: { absolute: T("TITLE") },
  description: T("DESC"),
  alternates: { canonical: `${SITE_URL}/mahsulot/${T("ID")}/` },
  other: { robots: T("ROBOTS") },
  openGraph: {
    title: T("TITLE"),
    description: T("DESC"),
    type: "website",
    locale: "uz_UZ",
    siteName: site.name,
    url: `${SITE_URL}/mahsulot/${T("ID")}/`,
    images: [{ url: `${SITE_URL}${T("IMG")}` }],
  },
};

export default function Page() {
  return (
    <>
      <Header />
      <main id="asosiy" tabIndex={-1}>
        <article className="mx-auto max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pt-40">
          <nav aria-label="Yo'l" className="text-sm text-ink-3">
            <Link href="/" className="tap hover:text-purple">
              Bosh sahifa
            </Link>
            <span className="px-2" aria-hidden="true">
              /
            </span>
            <a href="/katalog/" className="tap hover:text-purple">
              Katalog
            </a>
            <span className="px-2" aria-hidden="true">
              /
            </span>
            <a href={`/katalog/?t=${T("CAT")}`} className="tap hover:text-purple">
              {T("CATL")}
            </a>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            {/* Galereya bitta qatorda (#11): foto, ikkinchi foto, 360°, video — kutubxonasiz scroll-snap.
                Qo'shimchalar public/api/tovar-media.json dan; yo'q bo'lsa faqat asosiy foto. Kartochkadan bu
                rasmga «uchib o'tish» — View Transitions (#5, app/globals.css). */}
            <div className="tv-galereya">
              <div className="tv-slaydlar">
                <div id="g-foto" className="tv-slayd tv-rasm tv-rasm--namunali">
                  <img
                    src={T("IMG")}
                    width={640}
                    height={480}
                    alt={T("NOM")}
                    decoding="async"
                    fetchPriority="high"
                    style={{ viewTransitionName: `tv-${T("ID")}` }}
                  />
                  {/* Haqiqiy surat bo'lmasa — turkum namunasi ekanligi (mahsulot.php > HSXNAMUNACXSH). */}
                  <span className={`kt-namuna ${T("NAMUNAC")}`}>Namuna · surati tez orada</span>
                </div>
                <div id="g-foto2" className={`tv-slayd tv-rasm ${T("FOTO2C")}`}>
                  <img src={T("FOTO2")} width={640} height={480} alt={T("NOM")} loading="lazy" decoding="async" />
                </div>
                <div id="g-360" className={`tv-slayd ${T("AYLC")}`}>
                  <Aylana dir={T("AYL")} alt={T("NOM")} />
                </div>
                <div id="g-video" className={`tv-slayd ${T("MP4C")}`}>
                  <QisqaVideo src={T("MP4")} tik={T("MP4T")} poster={T("POSTER")} alt={T("NOM")} />
                </div>
              </div>
              <nav className={`tv-eskiz ${T("GALC")}`} aria-label="Galereya">
                <a href="#g-foto">Foto</a>
                <a href="#g-foto2" className={T("FOTO2C")}>
                  Foto 2
                </a>
                <a href="#g-360" className={T("AYLC")}>
                  360°
                </a>
                <a href="#g-video" className={T("MP4C")}>
                  Video
                </a>
              </nav>
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-ink-3">
                {`${T("CATL")}${T("BRAND")}`}
              </p>
              <h1 className="mt-2 text-3xl font-bold leading-tight text-ink sm:text-4xl">{T("NOM")}</h1>
              <p className="mt-2 text-sm text-ink-3">{`Tovar kodi: ${T("ID")}`}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className={`tv-belgi ${T("IMEIC")}`}>IMEI ro&apos;yxatdan o&apos;tgan</span>
              </div>
              <p className="tv-muddat mt-3">{muddatliBelgi}</p>

              <dl className="tv-xos mt-6">
                <div>
                  <dt>Filialda bor</dt>
                  <dd>
                    {`${T("JOY")} `}
                    <span className="text-ink-3">{`(${T("SANA")} holatiga)`}</span>
                  </dd>
                </div>
                <div className={T("VAZNC")}>
                  <dt>Turi</dt>
                  <dd>{T("TUR")}</dd>
                </div>
                <div className={T("VAZNC")}>
                  <dt>Vazni</dt>
                  <dd>{T("VAZN")}</dd>
                </div>
                <div>
                  <dt>Narxi</dt>
                  <dd>qo&apos;ng&apos;iroqda yoki ariza bilan aytamiz</dd>
                </div>
              </dl>

              <TovarTugmalar id={T("ID")} name={T("NOM")} codes={T("BR")} tel={T("TEL")} bandCls={T("BANDC")} />
              <VideoSharh url={T("VID")} cls={T("VIDC")} />
            </div>
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="tv-xizmat-h">
              <h2 id="tv-xizmat-h" className="text-2xl font-bold text-ink">
                Xizmatlar
              </h2>
              <div className="mt-4">
                <XizmatlarRoyxati cat={T("CAT")} />
              </div>
            </section>
            <section aria-labelledby="tv-olish-h">
              <h2 id="tv-olish-h" className="text-2xl font-bold text-ink">
                Qachon olasiz
              </h2>
              <div className="mt-4">
                <Muddatlar codes={T("BR")} />
              </div>
              <p className="mt-4 text-base text-ink-2">
                {site.facts.installmentMonthsMax} oygacha muddatli to&apos;lov —{" "}
                <a href="/muddatli-tolov/" className="font-semibold text-purple underline-offset-4 hover:underline">
                  shartlari
                </a>
                .
              </p>
            </section>
          </div>
        </article>
        <CrmTanlov cat={T("CAT") as KatalogCat} id="tv-oxshash" title="Shu bo'limdan" n={4} vt={false} />
        <LeadForm page={`/mahsulot/${T("ID")}/`} />
        <TovarSorovOyna />
      </main>
      <Footer />
      <ActionBar />
    </>
  );
}
