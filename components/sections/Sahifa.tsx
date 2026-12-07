import Link from "next/link";
import type { Metadata } from "next";
import { absolute, ldJson } from "@/lib/seo";
import { site } from "@/data/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ActionBar } from "@/components/layout/ActionBar";
import { LeadForm } from "@/components/sections/LeadForm";

/**
 * Oddiy ma'lumot sahifasi qobig'i: /xizmatlar/, /toy/, /uzuk-olchami/, /trade-in/, /yetkazish/… (07.12.2026).
 * Sarlavha, «Qayerdaman» yo'li (BreadcrumbList bilan), matn va pastda ariza formasi.
 */

export type Yol = { name: string; href: string }[];

export function sahifaMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: absolute(path) },
    robots: { index: true, follow: true },
    openGraph: { title, description, type: "website", locale: "uz_UZ", siteName: site.name, url: absolute(path) },
  };
}

export function Sahifa({
  yol,
  kicker,
  h1,
  lead,
  children,
  formLead,
  page,
  wide = false,
  ld,
}: {
  /** Bosh sahifadan keyingi qadamlar; oxirgisi — shu sahifa. */
  yol: Yol;
  kicker: string;
  h1: string;
  lead: React.ReactNode;
  children: React.ReactNode;
  formLead?: string;
  page: string;
  wide?: boolean;
  /** Qo'shimcha JSON-LD (FAQPage va h.k.). */
  ld?: unknown[];
}) {
  const crumbs = [{ name: "Bosh sahifa", href: "/" }, ...yol];
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absolute(c.href) })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([breadcrumbLd, ...(ld ?? [])]) }} />
      <Header />
      <main id="asosiy" tabIndex={-1}>
        <div className={`mx-auto px-5 pb-16 pt-32 sm:px-8 sm:pt-40 ${wide ? "max-w-7xl" : "max-w-4xl"}`}>
          <nav aria-label="Yo'l" className="text-sm text-ink-3">
            {crumbs.map((c, i) =>
              i < crumbs.length - 1 ? (
                <span key={c.href}>
                  <Link href={c.href} className="tap hover:text-purple">
                    {c.name}
                  </Link>
                  <span className="px-2" aria-hidden="true">
                    /
                  </span>
                </span>
              ) : (
                <span key={c.href} className="text-ink-2" aria-current="page">
                  {c.name}
                </span>
              ),
            )}
          </nav>
          <p className="kicker mt-6">{kicker}</p>
          <h1 className="display mt-3 break-words text-3xl leading-[1.05] min-[400px]:text-4xl sm:text-5xl">{h1}</h1>
          <div className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">{lead}</div>
          <div className="sahifa-ich mt-10">{children}</div>
        </div>
        <LeadForm page={page} lead={formLead} />
      </main>
      <Footer />
      <ActionBar />
    </>
  );
}

/** Sarlavhali blok (h2 + matn). */
export function Blok({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className="mt-14 first:mt-0">
      <h2 id={id ? `${id}-h` : undefined} className="text-2xl font-bold leading-tight text-ink sm:text-3xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-lg leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}
