import { site } from "@/data/site";
import { branches } from "@/data/branches";
import { topics } from "@/data/topics";
import { tumanlar } from "@/data/tumanlar";
import { absolute } from "@/lib/seo";

/**
 * /llms.txt — sayt haqida qisqa, faktli matn (AI qidiruv tizimlari uchun; llmstxt.org formati).
 * Faqat saytda tasdiqlangan ma'lumot: filiallar, muddat, hujjatlar, bepul yetkazish hududi.
 * Narx, ustama foizi yo'q (egasining qarori, 07.12.2026).
 */
export const dynamic = "force-static";

export function GET() {
  const M = site.facts.installmentMonthsMax;
  const lines = [
    `# ${site.name}`,
    "",
    `> Andijon viloyatidagi do'konlar tarmog'i: maishiy texnika, mebel, tilla taqinchoqlar va skuterlar. ${M} oygacha muddatli to'lov (nasiya), rasmiylashtirish uchun pasport va plastik karta. ${site.freeDeliveryArea}da yetkazish va o'rnatish bepul. Narxlar saytda ko'rsatilmaydi — telefon yoki ariza orqali aytiladi.`,
    "",
    `Telefon: ${site.phoneDisplay}. Telegram: https://t.me/${site.telegram}. Instagram: ${site.instagramUrl}`,
    "",
    "## Filiallar",
    "",
    ...branches.map((b) => `- [${b.city} — ${b.landmark}](${absolute(`/filiallar/${b.id}`)}): ${b.address}. Ish vaqti ${b.hours}.${b.phoneDisplay ? ` Tel: ${b.phoneDisplay}.` : ""}`),
    "",
    "## Yo'nalishlar",
    "",
    ...topics.map((t) => `- [${t.uz.h1}](${absolute(t.path)}): ${t.uz.description}`),
    `- [Katalog](${absolute("/katalog")}): do'konlarda hozir bor mahsulotlar, kuniga bir marta yangilanadi. Narxsiz.`,
    "",
    "## Xizmatlar",
    "",
    `- [Yetkazish va o'rnatish](${absolute("/xizmatlar")})`,
    `- [Tumanlarga yetkazish](${absolute("/yetkazish")}): ${tumanlar.map((t) => t.nom).join(", ")}`,
    `- [To'yga: uzuk, kelin seti, sep](${absolute("/toy")})`,
    `- [Uzuk o'lchamini aniqlash](${absolute("/uzuk-olchami")})`,
    `- [Eskisini topshirish (trade-in)](${absolute("/trade-in")})`,
    "",
    "## Optional",
    "",
    `- [Ruscha versiya](${absolute("/ru")})`,
    `- [Maxfiylik siyosati](${absolute("/maxfiylik")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
