import Link from "next/link";
import { site } from "@/data/site";

/**
 * Bosh sahifadagi bitta «qahramon» sahna (dizayn tadqiqoti #17): kir yuvish mashinasining eshigi skroll bilan
 * ochiladi. 36 kadr 3D vitrinadagi namuna modeldan Blender'da render qilingan (tools/hero3d/blender/kadr.py) —
 * kompyuterga 960 px, telefonga 540 px. Sticky <canvas>, mantiq lib/media.ts (vanilla). Saqlash rejimi va
 * JS'siz — bitta kadr. Faqat tasdiqlangan faktlar (bepul yetkazish va o'rnatish, muddat).
 */
export function KirSahna() {
  const oy = site.facts.installmentMonthsMax;
  return (
    <section aria-labelledby="ks-title" className="ks" data-kadr-skroll="" data-kadr="/kadr/kir" data-kadr-m="/kadr/kir-m" data-n="36" data-qadamlar="3">
      <div className="ks-sticky">
        <div className="u-wrap ks-grid">
          <div className="ks-matn">
            <p className="kicker">Kir yuvish mashinasi</p>
            <h2 id="ks-title" className="ks-h2">
              Eshigini oching — <span>bugun uyingizda</span>
            </h2>
            <ol className="ks-qadam">
              <li data-n="0">Do&apos;konda yoki telefon orqali tanlaysiz</li>
              <li data-n="1">{site.freeDeliveryArea}da bepul yetkazamiz va o&apos;rnatamiz</li>
              <li data-n="2">To&apos;lovni {oy} oygacha bo&apos;lib to&apos;laysiz</li>
            </ol>
            <Link href="/texnika" className="btn btn-yellow">
              Texnika bo&apos;limi
            </Link>
          </div>
          <div className="ks-kadr">
            <img className="ks-poster" src="/kadr/kir/00.webp" width={960} height={720} alt="Kir yuvish mashinasi (3D namuna)" loading="lazy" decoding="async" />
            <canvas className="ks-canvas" width={960} height={720} aria-hidden="true" />
            <small className="ks-izoh">3D namuna model</small>
          </div>
        </div>
      </div>
    </section>
  );
}
