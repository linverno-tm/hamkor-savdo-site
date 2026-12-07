"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { branches } from "@/data/branches";
import { site } from "@/data/site";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { Yukl } from "@/components/ui/Yukl";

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

async function load(t: string, q: string, p: number, n: number, signal?: AbortSignal): Promise<Page> {
  const u = `/api/katalog.php?t=${encodeURIComponent(t)}&q=${encodeURIComponent(q)}&p=${p}&n=${n}`;
  const r = await fetch(u, { signal, headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()) as Page;
}

function KatalogCard({ p }: { p: Item }) {
  const ask = `Narxini bilmoqchiman: ${p.name}${p.places.length ? ` (${p.places.join(", ")})` : ""} — katalog #${p.id}`;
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
        {p.places.length ? <p className="mt-2 text-sm text-ink-3">Filial: {p.places.join(", ")}</p> : null}
        <div className="mt-auto flex gap-2 pt-4">
          <a href="#ariza" data-ask={ask} className="btn btn-yellow min-w-0 flex-1 whitespace-nowrap px-3">
            Narxini bilish
          </a>
          <a href={`tel:${phoneFor(p.branches)}`} className="btn btn-outline shrink-0 px-4" aria-label={`Qo'ng'iroq qilish: ${p.name}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
            </svg>
          </a>
        </div>
        <p className="mt-2 text-xs leading-snug text-ink-3">Aniq narx va mavjudligini qo&apos;ng&apos;iroq qilib bilib oling</p>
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
              ? `${data.total} ta mahsulot${q ? ` — «${q}» bo'yicha` : ""}. Narx va aniq mavjudligini qo'ng'iroq qilib yoki ariza qoldirib biling.`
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

  if (!data || data.items.length === 0) return null;
  return (
    <section aria-labelledby={`tanlov-${cat}`} className="bg-ground-2 py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="kicker">Katalogdan</p>
        <h2 id={`tanlov-${cat}`} className="display mt-3 text-3xl sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-2">
          Do&apos;konlarimizda bor mahsulotlar. Narxini va {site.facts.installmentMonthsMax} oygacha muddatli to&apos;lov shartini
          qo&apos;ng&apos;iroq qilib bilib oling.
        </p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((p) => (
            <KatalogCard key={p.id} p={p} />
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
