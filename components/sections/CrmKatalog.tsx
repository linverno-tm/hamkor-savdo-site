"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { branches } from "@/data/branches";
import { site } from "@/data/site";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { Yukl } from "@/components/ui/Yukl";
import { muddatliBelgi } from "@/data/xizmatlar";
import { TovarSorovOyna, sorovOch } from "@/components/sections/TovarSorov";

/**
 * Katalog — Hamkor CRM'dagi haqiqiy mahsulotlar (egasi 07.12.2026).
 *
 * Sayt statik (out/): ro'yxat brauzerda /api/katalog.php dan olinadi. U CRM'ga
 * bormaydi — serverdagi keshdan (public/admin/_lib/katalog-crm.php; CRM'dan
 * kuniga bir marta, tunda) javob beradi, shuning uchun tez.
 *
 * NARX KO'RSATILMAYDI (egasi: «aniq qoldiqni va narxni bilish uchun qo'ng'iroq
 * qilishsin»): kartochkada rasm, nom, turkum va filial. Asosiy tugma — «Narxini
 * bilish»: pastdagi ariza formasiga mahsulot nomini yozib o'tadi (data-ask,
 * lib/motion.ts) va ariza mavjud yo'l bilan CRM'ga lid bo'lib tushadi. Yonida —
 * filialga qo'ng'iroq (tel:).
 *
 * 07.12.2026 (raqobatchilar tadqiqoti, narxsiz g'oyalar): kartochkada muddatli to'lov belgisi (summasiz),
 * «Oylik to'lovni bilish» oynasi (muddat bilan ariza, TovarSorov.tsx), tilla va mebel uchun «band qilish»,
 * Telegram'da tovar kodi bilan so'rash (/api/tg.php), telefonlarda IMEI belgisi, mahsulot sahifasiga havola
 * (/mahsulot/{id}/ — api/mahsulot.php). Katalogda filial, tilla turi va vazni bo'yicha filtr.
 *
 * Ikki ko'rinish:
 *   - to'liq (/katalog): yo'nalish tugmalari, qidiruv, "Yana ko'rsatish";
 *   - qisqa (yo'nalish sahifalari): bitta yo'nalishdan bir nechta mahsulot va
 *     katalogga havola. Mahsulot bo'lmasa bo'lim umuman chiqmaydi.
 */

export type KatalogCat = "texnika" | "mebel" | "tilla" | "skuter";

type Item = {
  id: number;
  name: string;
  brand: string | null;
  category: KatalogCat;
  image: string | null;
  places: string[];
  branches: string[];
  /** Do'kondagi ikkinchi foto (public/api/tovar-media.json) — sichqoncha borganda / telefonda surib (#6). */
  image2?: string | null;
  /** Haqiqiy rasm yo'q bo'lsa — turkum namuna rasmi (public/api/turkumlar.json, katalog-crm.php > hs_kc_turkum). */
  turkum?: { id: string; rasm: string } | null;
};

type Page = {
  items: Item[];
  total: number;
  page: number;
  pages: number;
  counts: Partial<Record<KatalogCat, number>>;
  updated_at: string | null;
};

const CATS: { id: KatalogCat; label: string }[] = [
  { id: "texnika", label: "Texnika" },
  { id: "mebel", label: "Mebel" },
  { id: "tilla", label: "Tilla" },
  { id: "skuter", label: "Skuter" },
];
const LABEL = Object.fromEntries(CATS.map((c) => [c.id, c.label])) as Record<KatalogCat, string>;

const noSub = () => () => {};

/** Qo'ng'iroq raqami: mahsulot turgan birinchi filialning o'z raqami, bo'lmasa umumiy raqam. */
function phoneFor(codes: readonly string[]): string {
  for (const c of codes) {
    const b = branches.find((x) => x.id === c);
    if (b?.phone) return b.phone;
  }
  return site.phone;
}

type Filtr = { f?: string; k?: string; g?: string };

const SHAHARLAR = [
  { id: "andijon", label: "Andijon" },
  { id: "asaka", label: "Asaka" },
  { id: "shahrixon", label: "Shahrixon" },
];
/** CRM tilla nomining boshi (sayt-katalog.ts > TILLA_TURI). */
const TILLA_TURLARI = ["Uzuk", "Sirg'a", "Zanjir", "Bilaguzuk", "Kulon", "Marjon", "To'plam", "Bolalar sirg'asi"];
/** katalog-crm.php > hs_kc_vazn_bands bilan bir xil. */
const VAZNLAR = [
  { id: "0-2", label: "2 g gacha" },
  { id: "2-4", label: "2–4 g" },
  { id: "4-7", label: "4–7 g" },
  { id: "7-", label: "7 g dan" },
];

/** Telefon (smartfon) — kartochkada IMEI belgisi uchun. */
export const isTelefon = (p: { name: string; category: string }) =>
  p.category === "texnika" && /smartfon|smartphone|telefon|iphone|redmi|poco|galaxy [asmz]\d|honor \d|tecno|infinix|realme/i.test(p.name);

/** «2026-12-07 03:12:00» -> «07.12». */
export const holatSana = (u: string | null) => {
  const m = u?.match(/^\d{4}-(\d{2})-(\d{2})/);
  return m ? `${m[2]}.${m[1]}` : null;
};

async function load(t: string, q: string, p: number, n: number, signal?: AbortSignal, fl: Filtr = {}): Promise<Page> {
  const extra = (["f", "k", "g"] as const).map((k) => (fl[k] ? `&${k}=${encodeURIComponent(fl[k]!)}` : "")).join("");
  const u = `/api/katalog.php?t=${encodeURIComponent(t)}&q=${encodeURIComponent(q)}&p=${p}&n=${n}${extra}`;
  const r = await fetch(u, { signal, headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()) as Page;
}

/** «Uzuk · Caravan · 2,99 g» -> turi va grammi (CRM tilla nomi, sayt-katalog.ts > tillaNomi). */
function tillaQator(name: string) {
  const parts = name.split(" · ");
  const g = parts.find((x) => / g$/.test(x));
  return { turi: parts[0], gramm: g ?? null };
}

function KatalogCard({ p, vt = true }: { p: Item; vt?: boolean }) {
  const tilla = p.category === "tilla" ? tillaQator(p.name) : null;
  const ask = `Oylik to'lovini bilmoqchiman: ${p.name}${p.places.length ? ` (${p.places.join(", ")})` : ""} — katalog #${p.id}`;
  const url = `/mahsulot/${p.id}/`;
  const tovar = { id: p.id, name: p.name, branches: p.branches, category: p.category };
  const bandMumkin = p.category === "tilla" || p.category === "mebel";
  return (
    <li className={`card card-hover flex flex-col overflow-hidden ${tilla ? "kt-tilla" : ""}`}>
      <a href={url} className="block" tabIndex={-1} aria-hidden="true">
        {p.image ? (
          <span className={`yk kt-rasm block ${p.image2 ? "kt-ikki" : ""}`}>
            <Yukl />
            {/* View Transitions (#5): shu rasm mahsulot sahifasidagi katta rasmga «uchib o'tadi». */}
            <img
              src={p.image}
              width={640}
              height={480}
              alt=""
              loading="lazy"
              decoding="async"
              className="block aspect-[4/3] w-full object-contain p-3"
              style={vt ? { viewTransitionName: `tv-${p.id}` } : undefined}
            />
            {p.image2 ? (
              <img src={p.image2} width={640} height={480} alt="" loading="lazy" decoding="async" className="kt-foto2 block aspect-[4/3] w-full object-cover" />
            ) : null}
          </span>
        ) : p.turkum ? (
          /* CRM'da rasm tasdiqlanguncha — turkum namunasi (3D modeldan render yoki chiziqli ikonka). Haqiqiy surat
             emasligi yozib qo'yiladi; rasm tasdiqlansa yuqoridagi shoxcha avtomatik ishlaydi. */
          <span className="kt-turkum" data-turkum={p.turkum.id}>
            <img src={p.turkum.rasm} width={320} height={320} alt="" loading="lazy" decoding="async" />
            <span className="kt-namuna">Namuna · surati tez orada</span>
          </span>
        ) : (
          <PhotoPlaceholder className="aspect-[4/3]" caption={LABEL[p.category]} />
        )}
      </a>
      <div className="flex flex-1 flex-col p-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-3">
          {LABEL[p.category]}
          {p.brand ? ` · ${p.brand}` : ""}
        </span>
        <h3 className="mt-1 line-clamp-3 font-semibold leading-snug text-ink">
          <a href={url} className="hover:text-purple">
            {p.name}
          </a>
        </h3>
        {isTelefon(p) ? <span className="tv-belgi mt-2">IMEI ro&apos;yxatdan o&apos;tgan</span> : null}
        {/* Tilla — «zargarlik vitrinasi» qatorlari (#8). Proba va o'lcham CRM'da yo'q (docs/crm-uchun-goyalar.md). */}
        {tilla ? (
          <dl className="kt-qator mt-2">
            <div>
              <dt>Turi</dt>
              <dd>{tilla.turi}</dd>
            </div>
            {tilla.gramm ? (
              <div>
                <dt>Vazni</dt>
                <dd>{tilla.gramm}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        <p className="tv-muddat mt-2">{muddatliBelgi}</p>
        {p.places.length ? <p className="mt-1 text-sm text-ink-3">Filialda bor: {p.places.join(", ")}</p> : null}
        <div className="mt-auto pt-4">
          <a
            href="#ariza"
            data-ask={ask}
            onClick={(e) => {
              if (sorovOch("oylik", tovar)) e.preventDefault();
            }}
            className="btn btn-yellow w-full whitespace-nowrap px-3"
          >
            Oylik to&apos;lovni bilish
          </a>
          <div className="mt-2 flex gap-2">
            <a href={`tel:${phoneFor(p.branches)}`} className="btn btn-outline tv-kichik flex-1 px-2" aria-label={`Qo'ng'iroq qilish: ${p.name}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
              <span aria-hidden="true">Qo&apos;ng&apos;iroq</span>
            </a>
            <a
              href={`/api/tg.php?t=${p.id}`}
              target="_blank"
              rel="noopener nofollow"
              className="btn btn-outline tv-kichik flex-1 px-2"
              aria-label={`Telegram'da so'rash, tovar kodi ${p.id}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <path d="M21.4 4.2 2.9 11.3c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.5c.3-1.3-.5-1.8-1.3-1.5ZM9.3 14l8.6-5.4c.4-.3.8-.1.5.2l-7.1 6.4-.3 3.1L9.3 14Z" />
              </svg>
              <span aria-hidden="true">Telegram</span>
            </a>
          </div>
        </div>
        {bandMumkin ? (
          <button
            type="button"
            className="tap mt-3 self-start text-left text-sm font-semibold text-purple underline-offset-4 hover:underline"
            onClick={() => sorovOch("band", tovar)}
          >
            Do&apos;konda ko&apos;rish uchun band qilish
          </button>
        ) : null}
      </div>
    </li>
  );
}

const chipSm = (on: boolean) =>
  `tap rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
    on ? "border-purple bg-purple text-white" : "border-purple-100 text-purple hover:border-purple"
  }`;

const chip = (on: boolean) =>
  `tap rounded-full border-2 px-4 py-2 text-base font-semibold transition-colors ${
    on ? "border-purple bg-purple text-white" : "border-purple-100 text-purple hover:border-purple"
  }`;

/** To'liq katalog (/katalog). */
export function CrmKatalog() {
  // Manzildagi tanlov (?t=tilla&q=uzuk) — havolani ulashsa, o'sha ro'yxat ochiladi. Serverda (statik HTML) — null:
  // gidratatsiyadan keyin brauzer qiymati olinadi. Foydalanuvchi tanlasa — uning tanlovi.
  const search = useSyncExternalStore(noSub, () => window.location.search, () => null);
  const url = useMemo(() => {
    const sp = new URLSearchParams(search ?? "");
    const t0 = sp.get("t") ?? "";
    return {
      t: (CATS.some((c) => c.id === t0) ? t0 : "") as KatalogCat | "",
      q: (sp.get("q") ?? "").slice(0, 80),
      f: SHAHARLAR.some((x) => x.id === sp.get("f")) ? sp.get("f")! : "",
      k: TILLA_TURLARI.includes(sp.get("k") ?? "") ? sp.get("k")! : "",
      g: VAZNLAR.some((x) => x.id === sp.get("g")) ? sp.get("g")! : "",
    };
  }, [search]);
  const [fSel, setF] = useState<string | null>(null);
  const [kSel, setK] = useState<string | null>(null);
  const [gSel, setG] = useState<string | null>(null);
  const [tSel, setT] = useState<KatalogCat | "" | null>(null);
  const [qSel, setQ] = useState<string | null>(null);
  const [qLiveSel, setQLive] = useState<string | null>(null);
  const ready = search !== null;
  const t = tSel ?? url.t;
  const q = qSel ?? url.q.trim();
  const qLive = qLiveSel ?? url.q;
  const f = fSel ?? url.f;
  // Tilla turi va vazni faqat «Tilla» tanlanganda.
  const k = t === "tilla" ? kSel ?? url.k : "";
  const g = t === "tilla" ? gSel ?? url.g : "";
  const [data, setData] = useState<Page | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [state, setState] = useState<"load" | "ok" | "err" | "more">("load");
  const PER = 24;

  // Qidiruv: yozib bo'lgach 300 ms.
  useEffect(() => {
    if (qLiveSel === null) return;
    const h = setTimeout(() => setQ(qLiveSel.trim()), 300);
    return () => clearTimeout(h);
  }, [qLiveSel]);

  useEffect(() => {
    if (!ready) return;
    const ac = new AbortController();
    queueMicrotask(() => setState("load"));
    load(t, q, 1, PER, ac.signal, { f, k, g })
      .then((d) => {
        setData(d);
        setItems(d.items);
        setState("ok");
      })
      .catch((e: unknown) => {
        if ((e as Error).name !== "AbortError") setState("err");
      });
    const sp = new URLSearchParams();
    if (t) sp.set("t", t);
    if (q) sp.set("q", q);
    if (f) sp.set("f", f);
    if (k) sp.set("k", k);
    if (g) sp.set("g", g);
    const s = sp.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}${window.location.hash}`);
    return () => ac.abort();
  }, [t, q, f, k, g, ready]);

  const more = () => {
    if (!data || state !== "ok") return;
    setState("more");
    load(t, q, data.page + 1, PER, undefined, { f, k, g })
      .then((d) => {
        setData(d);
        setItems((cur) => [...cur, ...d.items.filter((i) => !cur.some((c) => c.id === i.id))]);
        setState("ok");
      })
      .catch(() => setState("ok"));
  };

  const all = data ? CATS.reduce((a, c) => a + (data.counts[c.id] ?? 0), 0) : 0;
  const empty = state === "ok" && data !== null && data.updated_at === null;

  if (empty) {
    return (
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
        Katalog tayyorlanmoqda. Kerakli mahsulot haqida so&apos;rash uchun ariza qoldiring yoki qo&apos;ng&apos;iroq
        qiling.
      </p>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Yo'nalishlar" className="flex flex-wrap gap-2">
          <button type="button" className={chip(t === "")} aria-pressed={t === ""} onClick={() => setT("")}>
            Hammasi{data ? ` (${all})` : ""}
          </button>
          {CATS.map((c) => (
            <button key={c.id} type="button" className={chip(t === c.id)} aria-pressed={t === c.id} onClick={() => setT(c.id)}>
              {c.label}
              {data ? ` (${data.counts[c.id] ?? 0})` : ""}
            </button>
          ))}
        </nav>
        <label className="block w-full lg:max-w-sm">
          <span className="sr-only">Mahsulot qidirish</span>
          <input
            type="search"
            className="field w-full"
            placeholder="Qidirish: muzlatgich, uzuk, divan…"
            value={qLive}
            maxLength={80}
            enterKeyHint="search"
            onChange={(e) => setQLive(e.target.value)}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-ink-2">Filial:</span>
        <button type="button" className={chipSm(f === "")} aria-pressed={f === ""} onClick={() => setF("")}>
          Hammasi
        </button>
        {SHAHARLAR.map((x) => (
          <button key={x.id} type="button" className={chipSm(f === x.id)} aria-pressed={f === x.id} onClick={() => setF(f === x.id ? "" : x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      {t === "tilla" ? (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-semibold text-ink-2">Turi:</span>
            {TILLA_TURLARI.map((x) => (
              <button key={x} type="button" className={chipSm(k === x)} aria-pressed={k === x} onClick={() => setK(k === x ? "" : x)}>
                {x}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-semibold text-ink-2">Vazni:</span>
            {VAZNLAR.map((x) => (
              <button key={x.id} type="button" className={chipSm(g === x.id)} aria-pressed={g === x.id} onClick={() => setG(g === x.id ? "" : x.id)}>
                {x.label}
              </button>
            ))}
          </div>
        </>
      ) : null}

      <p className="mt-4 text-sm text-ink-3" aria-live="polite">
        {state === "load"
          ? "Yuklanmoqda…"
          : state === "err"
            ? "Katalogni yuklab bo'lmadi. Sahifani yangilang yoki ariza qoldiring."
            : data
              ? `${data.total} ta mahsulot${q ? ` — «${q}» bo'yicha` : ""}${holatSana(data.updated_at) ? `, ${holatSana(data.updated_at)} holatiga` : ""}. Narx va oylik to'lovni qo'ng'iroq qilib yoki ariza qoldirib biling.`
              : ""}
      </p>

      {state !== "err" && items.length > 0 ? (
        <ul className={`mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 ${state === "load" ? "opacity-60" : ""}`}>
          {items.map((p) => (
            <KatalogCard key={p.id} p={p} />
          ))}
        </ul>
      ) : null}

      {state === "ok" && data && data.total === 0 ? (
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
          Hech narsa topilmadi. Boshqacha yozib ko&apos;ring yoki ariza qoldiring — topib beramiz.
        </p>
      ) : null}

      {data && data.page < data.pages && state !== "err" ? (
        <div className="mt-8 flex justify-center">
          <button type="button" className="btn btn-outline" onClick={more} disabled={state !== "ok"}>
            {state === "more" ? "Yuklanmoqda…" : `Yana ko'rsatish (${data.total - items.length} ta qoldi)`}
          </button>
        </div>
      ) : null}
      <TovarSorovOyna />
    </div>
  );
}

/** Yo'nalish sahifasidagi qisqa ro'yxat: shu yo'nalishdan bir nechta mahsulot. */
export function CrmTanlov({
  cat,
  title,
  n = 8,
  q = "",
  lead,
  id,
  vt = true,
}: {
  cat: KatalogCat;
  title: string;
  n?: number;
  /** Qidiruv so'zi (to'y sahifasi: «uzuk»). */
  q?: string;
  lead?: string;
  id?: string;
  /** View Transitions nomi: mahsulot sahifasidagi «o'xshash» ro'yxatda o'chiriladi (nom sahifada yagona bo'lsin). */
  vt?: boolean;
}) {
  const [data, setData] = useState<Page | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    load(cat, q, 1, n, ac.signal)
      .then(setData)
      .catch(() => setData(null));
    return () => ac.abort();
  }, [cat, n, q]);
  const hid = id ?? `tanlov-${cat}`;

  if (!data || data.items.length === 0) return null;
  return (
    <section aria-labelledby={hid} className="bg-ground-2 py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="kicker">Katalogdan</p>
        <h2 id={hid} className="display mt-3 text-3xl sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-2">
          {lead ?? (
            <>
              Do&apos;konlarimizda bor mahsulotlar. Narxini va {site.facts.installmentMonthsMax} oygacha muddatli to&apos;lov shartini
              qo&apos;ng&apos;iroq qilib bilib oling.
            </>
          )}
        </p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((p) => (
            <KatalogCard key={p.id} p={p} vt={vt} />
          ))}
        </ul>
        <div className="mt-8">
          <a href={`/katalog/?t=${cat}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className="btn btn-primary">
            Hammasini ko&apos;rish ({data.total})
          </a>
        </div>
        <TovarSorovOyna />
      </div>
    </section>
  );
}
