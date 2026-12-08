/**
 * Do'konda olingan qisqa video (dizayn tadqiqoti #15): 4–6 s, ovozsiz, ko'ringanda o'ynaydi, chiqsa to'xtaydi,
 * pauza tugmasi bilan. Telefonga alohida tik fayl (`tik`). Bir klip ≤ 600 KB. Mantiq lib/media.ts da.
 *
 * Kontent DO'KONDAN bo'lishi shart (AI yoki stok video emas) — fayllar berilmaguncha komponent ishlatilmaydi.
 * Videolar ro'yxati: public/api/tovar-media.json (mahsulot sahifasi) yoki shu komponentni chaqirgan joy.
 */
export function QisqaVideo({ src, tik, poster, alt }: { src: string; tik?: string; poster: string; alt: string }) {
  return (
    <figure className="qv" data-qisqa-video="">
      <video data-src={src} data-src-tik={tik} poster={poster} muted loop playsInline preload="none" aria-label={alt} />
      <button type="button" className="qv-pauza" data-video-pauza="" aria-pressed="false" aria-label="Videoni to'xtatish yoki davom ettirish">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
          <path className="qv-i-pauza" d="M7 5h4v14H7zM13 5h4v14h-4z" />
          <path className="qv-i-play" d="M8 5v14l11-7z" />
        </svg>
      </button>
    </figure>
  );
}
