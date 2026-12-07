"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { branches } from "@/data/branches";
import { site } from "@/data/site";
import { telefonInput } from "@/lib/telefon";
import { useLeadSubmit } from "@/lib/lead";
import { ym } from "@/lib/metrika";

/**
 * Tovar bo'yicha ariza oynasi (07.12.2026): «Oylik to'lovni bilish», «Do'konda ko'rish uchun band
 * qilish», «Eskisini topshirish (trade-in)».
 *
 * Narx va oylik summa saytda YO'Q (egasining qarori): mijoz muddatni tanlaydi, ariza mavjud yo'l bilan
 * (/api/lead.php -> panel, Telegram, CRM webhook) `turi`, `tovar_id`, `muddat` maydonlari bilan ketadi,
 * operator aniq oylikni qo'ng'iroqda aytadi. JavaScriptsiz bu oyna yo'q — kartochkadagi tugma pastdagi
 * oddiy formaga olib boradi (href="#ariza").
 *
 * Bir sahifada bir nechta ro'yxat bo'lishi mumkin (to'y sahifasi) — oyna bitta bo'lsin: birinchi
 * o'rnatilgani hodisani tinglaydi.
 */

export type SorovTuri = "oylik" | "band" | "trade-in";

export type SorovTovar = { id: number | string; name: string; branches?: string[]; category?: string };

type Detail = { turi: SorovTuri; tovar?: SorovTovar };

const EVENT = "hs:sorov";

/** Kartochkadagi tugma chaqiradi. Oyna sahifada bo'lmasa — false (havola o'z ishini qiladi). */
export function sorovOch(turi: SorovTuri, tovar?: SorovTovar): boolean {
  if (typeof window === "undefined" || !egasi) return false;
  window.dispatchEvent(new CustomEvent<Detail>(EVENT, { detail: { turi, tovar } }));
  return true;
}

let egasi: symbol | null = null;

const SARLAVHA: Record<SorovTuri, string> = {
  oylik: "Oylik to'lovni bilish",
  band: "Do'konda ko'rish uchun band qilish",
  "trade-in": "Eskisini topshirish",
};

const IZOH: Record<SorovTuri, string> = {
  oylik: "Muddatni tanlang — operator narx va har oylik to'lovni qo'ng'iroqda aniq aytadi.",
  band: "Tovarni tanlagan filialingizda tayyorlab qo'yamiz. Operator kelish vaqtini kelishish uchun qo'ng'iroq qiladi.",
  "trade-in": "Eski telefon yoki tillangiz haqida yozing — operator baholab, yangisiga qancha o'tishini aytadi.",
};

/** 3, 6, 9, 12 … — sozlamadagi eng uzun muddatgacha. */
function muddatlar(max: number): number[] {
  const out: number[] = [];
  for (let m = 3; m <= max; m += 3) out.push(m);
  if (!out.includes(max)) out.push(max);
  return out;
}

export function TovarSorovOyna() {
  const ref = useRef<HTMLDialogElement>(null);
  const [d, setD] = useState<Detail | null>(null);
  const [kalit, setKalit] = useState(0);
  // Sahifada faqat birinchi o'rnatilgan oyna chiziladi (qolganlari — null): takroriy id bo'lmasin.
  const [faol, setFaol] = useState(false);

  useEffect(() => {
    if (egasi) return;
    const men = Symbol("oyna");
    egasi = men;
    queueMicrotask(() => setFaol(true));
    const on = (e: Event) => {
      const det = (e as CustomEvent<Detail>).detail;
      setD(det);
      setKalit((k) => k + 1);
      ref.current?.showModal();
      ym("reachGoal", `sorov_${det.turi}`);
    };
    window.addEventListener(EVENT, on);
    return () => {
      window.removeEventListener(EVENT, on);
      if (egasi === men) egasi = null;
    };
  }, []);

  const yop = () => ref.current?.close();
  if (!faol) return null;

  return (
    <dialog
      ref={ref}
      className="sorov"
      aria-labelledby="sorov-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) yop();
      }}
    >
      <SorovIchi key={kalit} d={d} yop={yop} />
    </dialog>
  );
}

/** Oyna ichi — har ochilganda yangidan (key): oldingi «yuborildi» holati qolmasin. */
function SorovIchi({ d, yop }: { d: Detail | null; yop: () => void }) {
  const [muddat, setMuddat] = useState<number>(site.facts.installmentMonthsMax);
  const { status, onSubmit } = useLeadSubmit();
  const t = d?.turi ?? "oylik";
  const tv = d?.tovar;
  const filiallar = tv?.branches?.length ? branches.filter((b) => tv.branches!.includes(b.id)) : branches;
  const yuborildi = status.kind === "ok";

  return (
      <div className="sorov-card">
        <button type="button" className="sorov-x tap" onClick={yop} aria-label="Yopish">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <p className="kicker">{tv ? `Tovar kodi ${tv.id}` : "Ariza"}</p>
        <h2 id="sorov-title" className="mt-2 text-2xl font-bold leading-tight text-ink">
          {SARLAVHA[t]}
        </h2>
        {tv ? <p className="mt-2 font-semibold text-ink-2">{tv.name}</p> : null}

        {yuborildi ? (
          <div className="mt-6">
            <p className="rounded-xl bg-purple-50 px-5 py-4 font-semibold text-purple">
              Arizangiz qabul qilindi. Filial ish vaqtida operator qo&apos;ng&apos;iroq qiladi.
            </p>
            <button type="button" className="btn btn-outline mt-5" onClick={yop}>
              Yopish
            </button>
          </div>
        ) : (
          <form action="/api/lead.php" method="post" onSubmit={onSubmit} className="mt-4">
            <p className="text-sm leading-relaxed text-ink-3">{IZOH[t]}</p>
            <div aria-hidden="true" className="pointer-events-none absolute left-[-9999px] top-0 h-0 w-0 overflow-hidden">
              <label>
                Saytingiz
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <input type="hidden" name="turi" value={t} />
            <input type="hidden" name="tovar_id" value={tv ? String(tv.id) : ""} />
            <input type="hidden" name="tovar" value={tv?.name ?? ""} />
            <input type="hidden" name="page" value={typeof window === "undefined" ? "" : window.location.pathname} />
            <input type="hidden" name="src" defaultValue="" />

            {t === "oylik" ? (
              <fieldset className="mt-5">
                <legend className="text-sm font-semibold text-ink">Necha oyga?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {muddatlar(site.facts.installmentMonthsMax).map((m) => (
                    <label key={m} className={`sorov-chip tap ${muddat === m ? "is-on" : ""}`}>
                      <input
                        type="radio"
                        name="muddat"
                        value={m}
                        checked={muddat === m}
                        onChange={() => setMuddat(m)}
                        className="sr-only"
                      />
                      {m} oy
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {t === "band" ? (
              <label className="mt-5 block">
                <span className="block text-sm font-semibold text-ink">Qaysi filialda ko&apos;rasiz?</span>
                <select name="branch" className="field pick mt-2" defaultValue={filiallar[0]?.id ?? ""}>
                  {filiallar.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.city} — {b.landmark} ({b.hours})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <input type="hidden" name="branch" value={tv?.branches?.length === 1 ? tv.branches[0] : ""} />
            )}

            {t === "trade-in" ? (
              <label className="mt-5 block">
                <span className="block text-sm font-semibold text-ink">Eskisi nima?</span>
                <textarea
                  name="note"
                  rows={3}
                  maxLength={500}
                  required
                  className="field field-area ym-disable-keys mt-2"
                  placeholder="Masalan: Samsung A52, 2 yil ishlatilgan / 585 uzuk, 3 g"
                />
              </label>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="block text-sm font-semibold text-ink">
                  Ismingiz <span className="text-purple">*</span>
                </span>
                <input name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" className="field ym-disable-keys mt-2" />
              </label>
              <label className="block">
                <span className="block text-sm font-semibold text-ink">
                  Telefon <span className="text-purple">*</span>
                </span>
                <input
                  name="phone"
                  type="tel"
                  required
                  inputMode="tel"
                  maxLength={24}
                  autoComplete="tel"
                  pattern="[+]?[0-9\(\)\-\s]{9,24}"
                  title="Telefon raqamini kiriting, masalan: +998 90 123 45 67"
                  onInput={telefonInput}
                  className="field ym-disable-keys mt-2"
                  placeholder="+998 90 123 45 67"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="submit" disabled={status.kind === "sending"} className="btn btn-primary disabled:opacity-60">
                {status.kind === "sending" ? "Yuborilmoqda…" : "Yuborish"}
              </button>
              <a href={`tel:${site.phone}`} className="btn btn-outline">
                Qo&apos;ng&apos;iroq qilish
              </a>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-3">
              Raqamingiz faqat siz bilan bog&apos;lanish uchun ishlatiladi.{" "}
              <Link href="/maxfiylik" className="font-semibold text-purple underline-offset-2 hover:underline">
                Maxfiylik siyosati
              </Link>
            </p>
            {status.kind === "error" ? (
              <p className="mt-4 rounded-xl border border-purple-100 bg-ground-2 px-4 py-3 text-sm text-ink-2" aria-live="polite">
                {status.message}
              </p>
            ) : null}
          </form>
        )}
      </div>
  );
}
