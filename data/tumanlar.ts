/**
 * Andijon viloyati tumanlari va shaharlari — /yetkazish/{slug}/ sahifalari uchun (07.12.2026).
 * Bepul yetkazish hududi butun viloyat (content.json > freeDeliveryArea). Masofa va «eng yaqin filial»
 * yozilmaydi — tekshirilmagan raqam bo'lardi; filial shu shaharning o'zida bo'lsa, `filial` belgisi bor.
 */
export interface Tuman {
  slug: string;
  /** «Asaka tumani» */
  nom: string;
  /** Jo'nalish kelishigi: «Asakaga» */
  ga: string;
  /** Filial shu yerda bo'lsa — content.json dagi shahar nomi. */
  filial?: string;
}

export const tumanlar: Tuman[] = [
  { slug: "andijon-shahri", nom: "Andijon shahri", ga: "Andijon shahriga", filial: "Andijon" },
  { slug: "andijon-tumani", nom: "Andijon tumani", ga: "Andijon tumaniga" },
  { slug: "asaka", nom: "Asaka tumani", ga: "Asakaga", filial: "Asaka" },
  { slug: "shahrixon", nom: "Shahrixon tumani", ga: "Shahrixonga", filial: "Shahrixon" },
  { slug: "xonobod", nom: "Xonobod shahri", ga: "Xonobodga" },
  { slug: "baliqchi", nom: "Baliqchi tumani", ga: "Baliqchiga" },
  { slug: "boston", nom: "Bo'ston tumani", ga: "Bo'stonga" },
  { slug: "buloqboshi", nom: "Buloqboshi tumani", ga: "Buloqboshiga" },
  { slug: "izboskan", nom: "Izboskan tumani", ga: "Izboskanga" },
  { slug: "jalaquduq", nom: "Jalaquduq tumani", ga: "Jalaquduqqa" },
  { slug: "xojaobod", nom: "Xo'jaobod tumani", ga: "Xo'jaobodga" },
  { slug: "qorgontepa", nom: "Qo'rg'ontepa tumani", ga: "Qo'rg'ontepaga" },
  { slug: "marhamat", nom: "Marhamat tumani", ga: "Marhamatga" },
  { slug: "oltinkol", nom: "Oltinko'l tumani", ga: "Oltinko'lga" },
  { slug: "paxtaobod", nom: "Paxtaobod tumani", ga: "Paxtaobodga" },
  { slug: "ulugnor", nom: "Ulug'nor tumani", ga: "Ulug'norga" },
];
