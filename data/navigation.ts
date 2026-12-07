/**
 * Asosiy menyu — alohida sahifalarga.
 *
 * Google qidiruv natijasidagi sayt ostidagi bo'limlarni (sitelinks) faqat
 * haqiqiy sahifalardan tuzadi va ularni menyudagi havolalardan tanlaydi.
 * Shuning uchun "Katalog" ochiluvchi ro'yxat bo'lsa ham, ichidagi havolalar
 * sahifa HTML'ida doim turadi (faqat ko'rinishi yashiringan).
 */

export interface NavItem {
  href: string;
  label: string;
}

/** "Katalog" ichidagi yo'nalishlar. */
export const catalogNav: NavItem[] = [
  { href: "/texnika", label: "Maishiy texnika" },
  { href: "/tilla", label: "Tilla" },
  { href: "/mebel", label: "Mebel" },
  { href: "/skuter", label: "Skuterlar" },
];

/** Katalogdan keyingi bandlar. */
export const mainNav: NavItem[] = [
  { href: "/muddatli-tolov", label: "Muddatli to'lov" },
  { href: "/filiallar", label: "Filiallar" },
  { href: "/#biz-haqimizda", label: "Biz haqimizda" },
  { href: "/aloqa", label: "Aloqa" },
];

/** Footer'dagi qo'shimcha sahifalar (07.12.2026): to'y, xizmatlar, yetkazish. */
export const extraNav: NavItem[] = [
  { href: "/katalog", label: "Hamma mahsulotlar" },
  { href: "/toy", label: "To'yga: uzuk, kelin seti, sep" },
  { href: "/uzuk-olchami", label: "Uzuk o'lchami" },
  { href: "/xizmatlar", label: "Yetkazish va o'rnatish" },
  { href: "/yetkazish", label: "Tumanlarga yetkazish" },
  { href: "/trade-in", label: "Eskisini topshirish" },
];

/** Tekis ro'yxat — footer va boshqa joylar uchun. */
export const navigation: NavItem[] = [...catalogNav, ...mainNav];
