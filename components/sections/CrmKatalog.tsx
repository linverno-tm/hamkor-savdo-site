"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { groupDigits } from "@/lib/format";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { Yukl } from "@/components/ui/Yukl";

/**
 * Katalog — Hamkor CRM'dagi haqiqiy mahsulotlar (egasi 07.12.2026).
 *
 * Sayt statik (out/), mahsulotlar esa doim o'zgaradi: ro'yxat brauzerda
 * /api/katalog.php dan olinadi. U CRM'ga bormaydi — serverdagi keshdan
 * (public/admin/_lib/katalog-crm.php) javob beradi, shuning uchun tez.
 * Faqat do'konda hozir qoldig'i bor tovarlar: qoldiq tugasa CRM saytga xabar
 * beradi, ochiq turgan sahifa esa har 60 soniyada ro'yxatni jimgina qayta
 * oladi (sahifa ko'rinib turgan paytda) — tugagan tovar ekranda qolmaydi.
 *
 * Har kartochkada asosiy savol javobi — "oyiga qancha?" (12 oylik to'lov,
 * CRM'ning o'z formulasi bilan hisoblangan). "Ariza qoldirish" pastdagi ariza
 * formasiga mahsulot nomini yozib o'tadi (data-ask, lib/motion.ts) — ariza
 * mavjud yo'l bilan CRM'ga lid bo'lib tushadi.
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
  price: number;
  monthly: number | null;
  image: string | null;
  places: string[];
};

type Page = {
  items: Item[];
  total: number;
  page: number;
  pages: number;
  counts: Partial<Record<KatalogCat, number>>;
  months: number;
  updated_at: string | null;
};

const CATS: { id: KatalogCat; label: string }[] = [
  { id: "texnika", label: "Texnika" },
  { id: "mebel", label: "Mebel" },
  { id: "tilla", label: "Tilla" },
  { id: "skuter", label: "Skuter" },
];
const LABEL = Object.fromEntries(CATS.map((c) => [c.id, c.label])) as Record<KatalogCat, string>;

const som = (n: number) => `${groupDigits(n)} so'm`;

const noSub = () => () => {};

/** Ochiq sahifa ro'yxatni shuncha vaqtda bir qayta oladi. */
const JONLI_MS = 60_000;

/** Har JONLI_MS da (faqat sahifa ko'rinib turganda) `fn`. */
function useJonli(fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    const h = setInterval(() => {
      if (document.visibilityState === "visible") ref.current();
    }, JONLI_MS);
    return () => clearInterval(h);
  }, []);
}

async function load(t: string, q: string, p: number, n: number, signal?: AbortSignal): Promise<Page> {
  const u = `/api/katalog.php?t=${encodeURIComponent(t)}&q=${encodeURIComponent(q)}&p=${p}&n=${n}`;
  const r = await fetch(u, { signal, headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()) as Page;
}

function KatalogCard({ p, months }: { p: Item; months: number }) {
  const ask = `${p.name} — ${som(p.price)}${p.monthly ? `, oyiga ${som(p.monthly)}dan` : ""} (katalog #${p.id})`;
  return (
    <li className="card card-hover flex flex-col overflow-hidden">
      {p.image ? (
        <span className="yk block bg-white">
          <Yukl />
          <img
            src={p.image}
            width={640}
            height={480}
            alt={p.name}
            loading="lazy"
            decoding="async"
            className="block aspect-[4/3] w-full object-contain p-3"
          />
        </span>
      ) : (
        <PhotoPlaceholder className="aspect-[4/3]" caption={LABEL[p.category]} />
      )}
      <div className="flex flex-1 flex-col p-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-3">
          {LABEL[p.category]}
          {p.brand ? ` · ${p.brand}` : ""}
        </span>
        <h3 className="mt-1 line-clamp-3 font-semibold leading-snug text-ink">{p.name}</h3>
        {p.places.length ? (
          <p className="mt-2 text-sm text-ink-3">
            <span className="text-emerald-700">●</span> Mavjud: {p.places.join(", ")}
          </p>
        ) : null}
        <div className="mt-auto pt-4">
          {p.monthly ? (
            <p className="leading-tight">
              <span className="text-sm text-ink-2">oyiga</span>{" "}
              <span className="numeral text-2xl text-purple">{groupDigits(p.monthly)}</span>{" "}
              <span className="text-sm text-ink-2">so&apos;mdan</span>
              <span className="block text-xs text-ink-3">{months} oyga muddatli to&apos;lov</span>
            </p>
          ) : null}
          <p className={p.monthly ? "mt-2 text-sm text-ink-2" : "numeral text-2xl text-purple"}>
            {p.monthly ? <>Narxi: {som(p.price)}</> : som(p.price)}
          </p>
        </div>
        <a href="#ariza" data-ask={ask} className="btn btn-yellow mt-4 w-full">
          Ariza qoldirish
        </a>
      </div>
    </li>
  );
}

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
    return { t: (CATS.some((c) => c.id === t0) ? t0 : "") as KatalogCat | "", q: (sp.get("q") ?? "").slice(0, 80) };
  }, [search]);
  const [tSel, setT] = useState<KatalogCat | "" | null>(null);
  const [qSel, setQ] = useState<string | null>(null);
  const [qLiveSel, setQLive] = useState<string | null>(null);
  const ready = search !== null;
  const t = tSel ?? url.t;
  const q = qSel ?? url.q.trim();
  const qLive = qLiveSel ?? url.q;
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
    load(t, q, 1, PER, ac.signal)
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
    const s = sp.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}${window.location.hash}`);
    return () => ac.abort();
  }, [t, q, ready]);

  const more = () => {
    if (!data || state !== "ok") return;
    setState("more");
    load(t, q, data.page + 1, PER)
      .then((d) => {
        setData(d);
        setItems((cur) => [...cur, ...d.items.filter((i) => !cur.some((c) => c.id === i.id))]);
        setState("ok");
      })
      .catch(() => setState("ok"));
  };

  // Jonli: ochilgan sahifalarni (1..page) jimgina qayta olish — tugagan tovar yo'qoladi, yangisi qo'shiladi.
  useJonli(() => {
    if (!data || state !== "ok") return;
    const upto = data.page;
    Promise.all(Array.from({ length: upto }, (_, i) => load(t, q, i + 1, PER)))
      .then((ps) => {
        const last = ps[ps.length - 1];
        const seen = new Set<number>();
        setItems(ps.flatMap((p) => p.items).filter((i) => (seen.has(i.id) ? false : (seen.add(i.id), true))));
        setData({ ...last, page: Math.min(upto, Math.max(1, last.pages)) });
      })
      .catch(() => {});
  });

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

      <p className="mt-4 text-sm text-ink-3" aria-live="polite">
        {state === "load"
          ? "Yuklanmoqda…"
          : state === "err"
            ? "Katalogni yuklab bo'lmadi. Sahifani yangilang yoki ariza qoldiring."
            : data
              ? `${data.total} ta mahsulot${q ? ` — «${q}» bo'yicha` : ""}. Narxlar do'kondagi narx, oylik to'lov ${data.months} oyga.`
              : ""}
      </p>

      {state !== "err" && items.length > 0 ? (
        <ul className={`mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 ${state === "load" ? "opacity-60" : ""}`}>
          {items.map((p) => (
            <KatalogCard key={p.id} p={p} months={data?.months ?? 12} />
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
    </div>
  );
}

/** Yo'nalish sahifasidagi qisqa ro'yxat: shu yo'nalishdan bir nechta mahsulot. */
export function CrmTanlov({ cat, title, n = 8 }: { cat: KatalogCat; title: string; n?: number }) {
  const [data, setData] = useState<Page | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    load(cat, "", 1, n, ac.signal)
      .then(setData)
      .catch(() => setData(null));
    return () => ac.abort();
  }, [cat, n]);
  useJonli(() => {
    load(cat, "", 1, n)
      .then(setData)
      .catch(() => {});
  });

  if (!data || data.items.length === 0) return null;
  return (
    <section aria-labelledby={`tanlov-${cat}`} className="bg-ground-2 py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="kicker">Katalogdan</p>
        <h2 id={`tanlov-${cat}`} className="display mt-3 text-3xl sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-2">
          Hozir do&apos;konlarimizda bor — narxi va {data.months} oylik to&apos;lovi bilan.
        </p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((p) => (
            <KatalogCard key={p.id} p={p} months={data.months} />
          ))}
        </ul>
        <div className="mt-8">
          <a href={`/katalog/?t=${cat}`} className="btn btn-primary">
            Hammasini ko&apos;rish ({data.total})
          </a>
        </div>
      </div>
    </section>
  );
}
