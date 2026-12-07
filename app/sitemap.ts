import type { MetadataRoute } from "next";
import { branches } from "@/data/branches";
import { absolute } from "@/lib/seo";
import { topics } from "@/data/topics";
import { tumanlar } from "@/data/tumanlar";

/** Required by `output: "export"` so this is emitted as a plain file. */
export const dynamic = "force-static";

/**
 * Har bir yozuvga o'zbek-kirill (`/uz-kr/...`) hamkasbini hreflang sifatida
 * qo'shadi. Kirill nusxa `tools/uz-kr-build.mjs` orqali `next build`dan
 * KEYIN paydo bo'ladi — Next o'zi bu haqda bilmaydi, shuning uchun yo'l shu
 * yerda qo'lda takrorlanadi.
 */
function withUzKr(path: string, ruPath?: string) {
  return {
    languages: {
      uz: absolute(path),
      "uz-Cyrl": absolute(`/uz-kr${path}`),
      ...(ruPath ? { ru: absolute(ruPath) } : {}),
      // Til aniqlanmasa lotin nusxa — sahifalardagi hreflang bilan bir xil.
      "x-default": absolute(path),
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/"), changeFrequency: "monthly", priority: 1, alternates: withUzKr("/", "/ru") },
    { url: absolute("/ru"), changeFrequency: "monthly", priority: 0.9, alternates: withUzKr("/", "/ru") },
    /* Yo'nalish sahifalari — "texnika muddatli to'lovga", "рассрочка мебель"
       kabi so'rovlar uchun asosiy sahifalar; bosh sahifadan keyin eng muhimi. */
    ...topics.flatMap((t) => [
      { url: absolute(t.path), changeFrequency: "monthly" as const, priority: 0.9, alternates: withUzKr(t.path, t.ruPath) },
      { url: absolute(t.ruPath), changeFrequency: "monthly" as const, priority: 0.8, alternates: withUzKr(t.path, t.ruPath) },
    ]),
    {
      url: absolute("/aloqa"),
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: withUzKr("/aloqa"),
    },
    {
      url: absolute("/filiallar"),
      changeFrequency: "monthly",
      priority: 0.9,
      alternates: withUzKr("/filiallar"),
    },
    ...branches.map((b) => ({
      url: absolute(`/filiallar/${b.id}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: withUzKr(`/filiallar/${b.id}`),
    })),
    /* Katalog endi CRM'dan (kuniga bir marta) — har doim. Mahsulot sahifalari alohida xaritada:
       /sitemap-mahsulot.xml (api/mahsulot-sitemap.php, robots.ts). */
    {
      url: absolute("/katalog"),
      changeFrequency: "daily",
      priority: 0.8,
      alternates: withUzKr("/katalog"),
    },
    /* Xizmat sahifalari (07.12.2026). */
    ...["/xizmatlar", "/toy", "/uzuk-olchami", "/trade-in", "/yetkazish"].map((p) => ({
      url: absolute(p),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: withUzKr(p),
    })),
    ...tumanlar.map((t) => ({
      url: absolute(`/yetkazish/${t.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: withUzKr(`/yetkazish/${t.slug}`),
    })),
    /* Maxfiylik sahifasi kam o'zgaradi va qidiruv uchun muhim emas, lekin
       formadagi havola unga ishora qiladi — indeksda bo'lgani ma'qul. */
    {
      url: absolute("/maxfiylik"),
      changeFrequency: "yearly",
      priority: 0.2,
      alternates: withUzKr("/maxfiylik"),
    },
  ];
}
