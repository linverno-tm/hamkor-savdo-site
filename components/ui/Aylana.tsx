/**
 * 360° aylantirish (dizayn tadqiqoti #14) — 36 ta oldindan render qilingan (yoki do'konda aylanuvchi stolda
 * suratga olingan) kadr. Mantiq lib/media.ts da (vanilla, kirillcha nusxada ham ishlaydi). JS'siz va saqlash
 * rejimida — birinchi kadr.
 *
 * Kadrlar: public/360/<nom>/00.webp … 35.webp (tools/kadrlar-webp.mjs).
 */
export function Aylana({ dir, alt, n = 36, size = 480, label = "360° — surib aylantiring" }: { dir: string; alt: string; n?: number; size?: number; label?: string }) {
  return (
    <div
      className="aylana"
      data-aylana={dir}
      data-n={n}
      tabIndex={0}
      role="slider"
      aria-label={`${alt}: 360° aylantirish`}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={0}
    >
      <img src={`${dir}/00.webp`} width={size} height={size} alt={alt} loading="lazy" decoding="async" draggable={false} />
      <span className="aylana-yorliq" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12a9 4 0 0 0 18 0M21 12a9 4 0 0 0-18 0M17 9l4 3-4 3" />
        </svg>
        {label.split(" — ")[0]}
        {label.includes(" — ") ? <span className="aylana-qosh"> — {label.split(" — ").slice(1).join(" — ")}</span> : null}
      </span>
      <span className="aylana-yuk" aria-hidden="true" />
    </div>
  );
}
