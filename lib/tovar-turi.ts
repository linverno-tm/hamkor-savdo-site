/**
 * Tovar turi — katalogdagi nomdan (1C nomi: kirill, lotin, qisqartmalar aralash).
 *
 * Rasmi yo'q tovar kartasida logotip o'rniga turiga mos chizma chiqadi
 * (components/ui/TurRasm.tsx). Qoidalar katalogdagi 2542 nomdan eng ko'p
 * uchraydigan so'zlar bo'yicha yozilgan (08.12.2026). Tartib muhim: aniqrog'i
 * birinchi ("стол стулли" — stol, "bilaguzuk" — uzuk emas).
 */

export type Tur =
  | "kir" | "muzlatgich" | "konditsioner" | "televizor" | "telefon" | "kolonka" | "noutbuk"
  | "changyutgich" | "dazmol" | "plita" | "pech" | "isitgich" | "suv" | "vytyajka" | "choynak"
  | "blender" | "fen" | "idish" | "ventilyator" | "texnika"
  | "divan" | "krovat" | "shkaf" | "oshxona" | "stol" | "stul" | "gilam" | "mebel"
  | "velosiped" | "skuter"
  | "uzuk" | "sirga" | "bilaguzuk" | "zanjir";

export const TUR_NOMI: Record<Tur, string> = {
  kir: "Kir yuvish mashinasi",
  muzlatgich: "Muzlatgich",
  konditsioner: "Konditsioner",
  televizor: "Televizor",
  telefon: "Smartfon",
  kolonka: "Kolonka va quloqchin",
  noutbuk: "Noutbuk",
  changyutgich: "Changyutgich",
  dazmol: "Dazmol",
  plita: "Gaz plita",
  pech: "Duxovka va mikroto'lqinli pech",
  isitgich: "Isitgich",
  suv: "Suv isitgich",
  vytyajka: "Vytyajka",
  choynak: "Choynak va termos",
  blender: "Blender va go'sht maydalagich",
  fen: "Fen",
  idish: "Multivarka va oshxona idishi",
  ventilyator: "Ventilyator",
  texnika: "Maishiy texnika",
  divan: "Divan",
  krovat: "Krovat",
  shkaf: "Shkaf va javon",
  oshxona: "Oshxona mebeli",
  stol: "Stol",
  stul: "Stul va kreslo",
  gilam: "Gilam",
  mebel: "Mebel",
  velosiped: "Velosiped",
  skuter: "Skuter",
  uzuk: "Uzuk",
  sirga: "Sirg'a",
  bilaguzuk: "Bilaguzuk",
  zanjir: "Zanjir",
};

type Qoida = [Tur, RegExp];

/* So'z boshi/oxiri: JavaScript'ning \b faqat lotin harfini taniydi, kirillchada ishlamaydi.
   Shuning uchun `w` naqshdagi "<" ni "so'z boshi", ">" ni "so'z oxiri" ga aylantiradi. */
const B = String.raw`(?<![\p{L}\p{N}])`;
const E = String.raw`(?![\p{L}\p{N}])`;
// Teg bilan chaqiriladi (w`...`): naqsh xom satr — \d, \. kabi belgilar yo'qolmaydi.
const w = (s: TemplateStringsArray) => new RegExp(s.raw[0].replace(/</g, B).replace(/>/g, E), "u");

const TEXNIKA: Qoida[] = [
  ["kir", w`<ст м/|<ст\.? ?маш|посудамо|пасудамо|стир|полуавтомат|сушилк|<xpb|kir ?yuv|stiral|<авт|<avto|\d ?кг>`],
  ["muzlatgich", w`xolod|совутгич|sovutgich|холод|морозил|<мороз|<moroz|бирюса|muzlat|xolodil|holodil|freezer|витрин`],
  ["konditsioner", w`<kon>|кондиц|<конд>|kondits|<split>`],
  ["vytyajka", w`витяж|вытя|vityaj|vytyaj`],
  ["changyutgich", w`пылсос|пылесос|pilesos|changyut|vacuum`],
  ["dazmol", w`дазмол|dazmol|утюг|paravoy|парогенер|отпаривател`],
  ["blender", w`соков|иксер|chopper|чоппер|тестомеш|тестомиш|блендер|блендр|миксер|мясоруб|соковыж|<сок>|<sok>|комбайн|mikser|blender|myasorub|kombayn`],
  ["idish", w`parovar|пароварк|мультивар|multivar|козон|qozon|казан|кастрюл|сковород|<манти|<idish|<посуд`],
  ["choynak", w`чайник|choynak|chaynik|термос|termos|самовар|samovar`],
  ["suv", w`аристон|ariston|водонагр|suv ?isit|kuller|куллер|кулер|kotel|котел|котёл`],
  ["isitgich", w`обогр|pechka|pushka|quyosh|pikay|isitg|радиатор|kamin|камин|тепловентил|конвектор`],
  ["ventilyator", w`vintel|вентел|увлажн|очистител|вентилят|ventilyat|<fan>`],
  ["plita", w`плит|plita|вароч|поверх|<газ|<gaz>|решетк|<панел`],
  ["pech", w`<мик-п|аэрогрил|aerogril|духов|duxov|<dux>|<дух>|микропеч|микровол|печь|<печ>|tandir|тандир|тостер|toster`],
  ["televizor", w`телевиз|televiz|<tv>|<тв>|webos|android tv`],
  ["noutbuk", w`принтер|printer|клавиатур|<мыш|<миш>|<km>|ноутбук|noutbuk|laptop|note ?book|<ssd>|<ddr|macbook|vivobook|ideapad`],
  ["kolonka", w`air ?pods|калонк|колонк|kolonk|airpods|наушник|quloqchin|<jbl>|speaker|buds`],
  ["telefon", w`samsung s\d|\dsim>|смарфон|смартфон|smartfon|телефон|<тел>|iphone|redmi|honor|galaxy|samsung a\d|<poco>|tecno|infinix|realme|<vivo>|<oppo>|<esim>|<sim>`],
  ["fen", w`<fen>|<фен>|выпрямит|плойк|стайлер|триммер|trimmer|бритв`],
];

const MEBEL: Qoida[] = [
  ["oshxona", w`ошхона|oshxona|кухон|кухня|мойка`],
  ["stol", w`стол|stol|парта|parta`],
  ["divan", w`диван|divan|юмшок|yumshoq|<юм>|<юм\.|уголок|трансформер|честр`],
  ["krovat", w`кроват|krovat|урин|o'rin|<orin|манеж|ярус|<сп>|<сп\.|спальн`],
  ["gilam", w`<сури|<suri|палас|<gilam|<гилам|ковер|ковёр`],
  ["shkaf", w`шкаф|shkaf|жавон|javon|купе|гардероб|пенал|комод|камод|тумба|трюмо|прихож|вешалк|veshalka|пойабзал|поябзал|появзал|пояфзал|обувь|сандик|сондик|горка|полка|стойка`],
  ["stul", w`стул|stul|кресло|kreslo|chair|табурет|скамейк|качел|качалк`],
];

const TILLA: Qoida[] = [
  ["bilaguzuk", w`bilaguzuk|билагузук|браслет`],
  ["sirga", w`sirg|сирга|серьг`],
  ["zanjir", w`zanjir|занжир|цеп|marjon|kulon|кулон`],
  ["uzuk", w`uzuk|узук|кольц`],
];

const SKUTER: Qoida[] = [["velosiped", w`велосип|<вело|velosip|<bmx>|бмх|горн`]];

const QOIDALAR: Record<string, [Qoida[], Tur]> = {
  texnika: [TEXNIKA, "texnika"],
  mebel: [MEBEL, "mebel"],
  tilla: [TILLA, "uzuk"],
  skuter: [SKUTER, "skuter"],
};

export function tovarTuri(name: string, category: string): Tur {
  const [qoidalar, standart] = QOIDALAR[category] ?? QOIDALAR.texnika;
  const n = name.toLowerCase().replace(/ё/g, "е");
  for (const [tur, re] of qoidalar) if (re.test(n)) return tur;
  return standart;
}
