/**
 * «Hamkor tarixi» yil-yil (vanta.supply tadqiqoti #5). FAQAT HAQIQIY SANALAR — egasi aytganidan keyin yoziladi
 * (o'ylab topilgan yil yoki hisoblagich yo'q). Ro'yxat bo'sh — bo'lim bosh sahifada chiqmaydi.
 * Masalan: { yil: "20XX", matn: "Shahrixonda birinchi do'kon (Ozodbek savdo markazi)", manba: "egasi, 08.12.2026" }
 */
export interface TarixQadam {
  yil: string;
  matn: string;
  /** Kim tasdiqlagan / qayerdan (ichki eslatma, saytda chiqmaydi). */
  manba: string;
}

export const TARIX: TarixQadam[] = [];
