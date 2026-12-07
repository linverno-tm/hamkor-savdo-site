import Link from "next/link";
import type { Metadata } from "next";
import { absolute } from "@/lib/seo";
import { site } from "@/data/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ActionBar } from "@/components/layout/ActionBar";
import { Vitrina3D } from "@/components/sections/Vitrina3D";
import { LeadForm } from "@/components/sections/LeadForm";
import { CrmKatalog } from "@/components/sections/CrmKatalog";

export const metadata: Metadata = {
  title: "Katalog — HAMKOR SAVDO",
  description: `Do'konlarimizda hozir bor texnika, mebel, tilla va skuterlar — ${site.facts.installmentMonthsMax} oygacha muddatli to'lov, pasport va karta bilan. Andijon, Asaka, Shahrixon filiallari. Ro'yxat har kuni yangilanadi.`,
  alternates: { canonical: absolute("/katalog") },
  // Mahsulotlar CRM'dan (CrmKatalog, /api/katalog.php) — sahifa endi bo'sh emas.
  robots: { index: true, follow: true },
};

export default function CatalogPage() {
  return (
    <>
      <Header />
      <main id="asosiy" tabIndex={-1}>
        <section className="mx-auto max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pt-40">
          <nav aria-label="Yo'l" className="text-sm text-ink-3">
            <Link href="/" className="tap hover:text-purple">
              Bosh sahifa
            </Link>
            <span className="px-2" aria-hidden="true">
              /
            </span>
            <span className="text-ink-2">Katalog</span>
          </nav>
          <p className="kicker mt-6">Katalog</p>
          <h1 className="display mt-3 break-words text-3xl leading-[1.05] min-[400px]:text-4xl sm:text-5xl">Mahsulotlar</h1>

          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">
            Do&apos;konlarimizda bor mahsulotlar. Aniq narx va mavjudligini qo&apos;ng&apos;iroq qilib bilib oling — {site.facts.installmentMonthsMax} oygacha muddatli to&apos;lov, pasport va plastik karta bilan.
          </p>
          <CrmKatalog />
          <noscript>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
              Katalogni ko&apos;rish uchun brauzerda JavaScript yoqilgan bo&apos;lsin. Kerakli mahsulot haqida so&apos;rash uchun
              ariza qoldiring yoki qo&apos;ng&apos;iroq qiling.
            </p>
          </noscript>
        </section>
        {/* Katalog hali bo'sh bo'lsa ham sahifa quruq qolmasin: real 3D vitrina
            (hamma yo'nalishlar). "Narxini so'rash" pastdagi formaga yozadi. */}
        <Vitrina3D />
        <LeadForm />
      </main>
      <Footer />
      <ActionBar />
    </>
  );
}
