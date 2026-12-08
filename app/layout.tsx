import type { Metadata } from "next";
import { Outfit, Bebas_Neue, Onest, Oswald } from "next/font/google";
import { site } from "@/data/site";
import { SITE_URL, absolute } from "@/lib/seo";
import { Reveal } from "@/components/ui/Reveal";
import { LogoDefs } from "@/components/ui/Logo";
import { MetrikaPageview } from "@/components/ui/MetrikaPageview";
import { LangSync } from "@/components/ui/LangSync";
import { YM_ID } from "@/lib/metrika";
import { MOTION_SCRIPT } from "@/lib/motion";
import { MEDIA_SCRIPT } from "@/lib/media";
import { AB_SCRIPT } from "@/lib/ab";
import "./globals.css";

/**
 * Corporate fonts are TT Commons and Bebas Neue Pro (both commercial).
 * Outfit stands in for TT Commons — same geometric sans role — and Bebas Neue
 * is the free release of the display face. One variable axis plus one static
 * weight keeps the font payload around 30 KB on a cold load.
 */
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/* Outfit va Bebas Neue'da kirill harfi yo'q: /ru/ va kirillcha nusxada brauzer tasodifiy
   tizim shriftini olardi, sarlavhalarning siqiq harf oralig'i bilan harflar yopishib qolardi
   (26.10 skrinshot). Shu ikkisi faqat kirill belgilari uchun (unicode-range) ulanadi —
   lotincha harflar ularni chetlab Outfit/Bebas'ga o'tadi, oldindan yuklash (preload) ham yo'q.
   Zaxira shrift (adjustFontFallback) o'chiq: u Arial va kirillni qamraydi — globals.css da
   bular birinchi turadi, zaxira bo'lsa lotin harflari ham Arial'da chiqardi. */
const onest = Onest({
  variable: "--font-onest",
  subsets: ["cyrillic", "cyrillic-ext"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["cyrillic", "cyrillic-ext"],
  weight: "600",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const description =
  `Maishiy texnika, mebel va tilla ${site.facts.installmentMonthsMax} oygacha muddatli to'lovga — pasport va plastik karta kifoya. Shahrixon, Asaka va Andijonda ${site.facts.branchCount} ta filial, ${site.facts.productCount.replace("+", " dan ortiq")} mahsulot, ${site.freeDeliveryArea}da bepul yetkazib berish va o'rnatish.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  /* Ilgari "Oilangizga ishonchli hamkor" edi — chiroyli, lekin odam Google'ga
     bunday yozmaydi. Endi sarlavhada nima sotilishi, qanday shartda va qayerda. */
  title: `HAMKOR SAVDO — maishiy texnika, mebel va tilla muddatli to'lovga | Andijon viloyati`,
  description,
  // `keywords` meta tegini qidiruv tizimlari 2009-yildan beri e'tiborga
  // olmaydi (Google buni ochiq e'lon qilgan) — shuning uchun olib tashlandi.
  /* `languages` (hreflang) bu yerda emas: uni har bir sahifaga
     `tools/uz-kr-build.mjs` qo'yadi. Sabab — sahifa o'z `alternates`
     obyektini belgilasa, bu yerdagi til ro'yxati u uchun butunlay
     yo'qolardi, natijada hreflang faqat bosh sahifada qolgan edi. */
  alternates: {
    canonical: absolute("/"),
  },
  openGraph: {
    title: `HAMKOR SAVDO — maishiy texnika, mebel va tilla muddatli to'lovga`,
    description,
    locale: "uz_UZ",
    type: "website",
    siteName: site.name,
  },
};

export const viewport = {
  themeColor: "#5a3089",
};

/**
 * Til aniqlash — Kirill (uz-kr) sahifa React'siz, sof HTML bo'lgani uchun
 * (tools/uz-kr-build.mjs, hydration mos kelmasligining oldini olish uchun
 * React skriptlarini olib tashlaydi) bu alohida, juda kichik, Next'ga
 * bog'liq bo'lmagan skript — shuning uchun `data-keep` bilan belgilangan va
 * shu skript ikkala variantda ham saqlanib qoladi.
 *
 * Qoida: ruscha qurilma -> Kirill, boshqa hamma narsa (jumladan ingliz) ->
 * standart Lotin. Odam qaysi variantni ko'rib tursa, shuni "tanlov" sifatida
 * eslab qoladi — keyingi safar ochilganda avtomatik almashtirmaydi, hatto
 * ruscha brauzerda ham (ataylab Lotinni tanlagan bo'lishi mumkin).
 */
const LANG_DETECT_SCRIPT = `(function(){try{
if (location.pathname.indexOf('/ru/') === 0 || location.pathname === '/ru') return;
var onCyr = location.pathname.indexOf('/uz-kr') === 0;
var saved = localStorage.getItem('hs_lang');
if (!saved && !onCyr && /^ru\\b/i.test(navigator.language || '')) {
  localStorage.setItem('hs_lang', 'uz-kr');
  window.__hsRedirecting = true;
  sessionStorage.setItem('hs_ref', document.referrer);
  location.replace('/uz-kr' + location.pathname + location.search + location.hash);
  return;
}
localStorage.setItem('hs_lang', onCyr ? 'uz-kr' : 'uz');
}catch(e){}})();`;

/**
 * Yandex Metrika. Oddiy <script> (Next <Script> emas) va `data-keep` —
 * kirill nusxada React skriptlari olib tashlanadi, bu esa qolishi kerak.
 *
 * - Faqat haqiqiy domenda ishlaydi: localhost'dagi sinovlar statistikani
 *   buzmasin. `?_ym_debug=1` bilan istalgan joyda yoqib tekshirish mumkin.
 * - Kirillga avtomatik yo'naltirilganda asl manba (Instagram, Google)
 *   sessionStorage orqali uzatiladi, aks holda hammasi "o'z saytidan" bo'lib
 *   ko'rinadi.
 * - Maqsadlar: `phone_click` (har qanday tel: havola), `telegram_click`
 *   (t.me havolalari), `lead_sent` (JS'siz
 *   forma /rahmat/ ga tushadi; JS bilan yuborilsa LeadForm o'zi yuboradi).
 */
const METRIKA_SCRIPT = `(function(){
if (window.__hsRedirecting) return;
var h = location.hostname;
if (h !== 'hamkorsavdo.uz' && h !== 'www.hamkorsavdo.uz' && location.search.indexOf('_ym_debug') < 0) return;
var ref = document.referrer;
try { var s = sessionStorage.getItem('hs_ref'); if (s !== null) { ref = s; sessionStorage.removeItem('hs_ref'); } } catch(e){}
/* Navbat (ym) darhol — init, maqsadlar va ym_cid so'rovi navbatga yig'iladi va hech biri
   yo'qolmaydi; og'ir tag.js esa sahifa to'liq ochilgandan 2,5 s keyin (brauzer bo'shaganda)
   yoki birinchi teginish/surish/tugmada — qaysi biri oldin bo'lsa — yuklanadi. Telefonda u
   asosiy oqimni 1–4 s band qiladi (Lighthouse 26.10: Metrika bilan 61–66, usiz 76–77);
   egasi 26.10: "1-variantni qilsin". */
(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();
for (var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}
var done=false,evs=['pointerdown','touchstart','keydown','scroll','wheel'];
var put=function(){if(done)return;done=true;evs.forEach(function(n){m.removeEventListener(n,put,true);});
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a);};
evs.forEach(function(n){m.addEventListener(n,put,{capture:true,passive:true,once:true});});
var later=function(){setTimeout(function(){(m.requestIdleCallback||function(f){f();})(put,{timeout:2000});},2500);};
if(e.readyState==='complete')later();else m.addEventListener('load',later);})
(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=${YM_ID}','ym');
/* Vebvizor o'chiq (egasi 26.10: telefonda sahifani band qiladi). Statistika, maqsadlar,
   xarita va ariza bilan bog'lash (ym_cid) ishlayveradi. */
ym(${YM_ID}, 'init', {ssr:true, webvisor:false, clickmap:true, referrer:ref, url:location.href, accurateTrackBounce:true, trackLinks:true});
ym(${YM_ID}, 'getClientID', function(id){ window.__hsYmCid = id; });
if (window.__hsAb) ym(${YM_ID}, 'params', {ab: window.__hsAb});
document.addEventListener('click', function(ev){
  var a = ev.target && ev.target.closest && ev.target.closest('a[href]');
  if (!a) return;
  var href = a.getAttribute('href') || '';
  if (href.indexOf('tel:') === 0) ym(${YM_ID}, 'reachGoal', 'phone_click');
  else if (/^https:\\/\\/t\\.me\\//.test(href)) ym(${YM_ID}, 'reachGoal', 'telegram_click');
}, true);
if (location.pathname.indexOf('/rahmat') >= 0) ym(${YM_ID}, 'reachGoal', 'lead_sent');
})();`;

/**
 * Mijoz saytga qayerdan kelgani — birinchi kirishda bir marta aniqlanadi
 * (utm_source ustun), sessiya davomida eslab qolinadi va ariza yuborilganda
 * formaning `src` maydoniga yoziladi. Admin panel "qaysi manba ariza
 * keltiradi" hisobotini shundan tuzadi.
 */
/**
 * Tungi rejim — sahifa chizilishidan OLDIN, "oq miltillash" bo'lmasin.
 * Saqlangan tanlov (ThemeToggle) bo'lsa — o'sha, yo'qsa qurilma sozlamasi.
 * Tanlov yo'q paytda qurilma rejimi o'zgarsa (masalan kechqurun avtomatik),
 * sayt ham ergashadi.
 */
const THEME_SCRIPT = `(function(){try{
var k='hs-theme',d=document.documentElement,m=window.matchMedia('(prefers-color-scheme: dark)');
var s=null;try{s=localStorage.getItem(k)}catch(e){}
d.dataset.theme=(s==='dark'||s==='light')?s:(m.matches?'dark':'light');
var f=function(e){var v=null;try{v=localStorage.getItem(k)}catch(x){}if(!v)d.dataset.theme=e.matches?'dark':'light'};
if(m.addEventListener)m.addEventListener('change',f);else if(m.addListener)m.addListener(f);
/* Saqlash rejimi (08.12, dizayn tadqiqoti #3): trafik tejash, 2G/3G yoki kamaytirilgan harakat —
   <html data-lite="tarmoq|harakat">. Video, kadrlar va 3D o'rniga bitta statik rasm (CSS va
   lib/motion.ts shu belgiga qaraydi). Kirillcha nusxada ham ishlaydi (data-keep). */
var c=navigator.connection||{},kuch=null;try{kuch=localStorage.getItem('hs-lite')}catch(e){}
/* localStorage hs-lite: '0' — saqlash rejimini o'chirish (sinov yoki tez internet 3G deb baholansa), '1' — majburan. */
if(kuch==='1')d.setAttribute('data-lite','tarmoq');
else if(kuch==='0'){}
else if(c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||''))d.setAttribute('data-lite','tarmoq');
else if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)d.setAttribute('data-lite','harakat');
/* Sahifalar orasidagi View Transition (app/globals.css, #5): brauzer o'tishni bekor qilsa (sahifa allaqachon
   ko'rsatilgan, nom takrorlangan) — konsolga ushlanmagan xato chiqmasin. */
var vt=function(e){var v=e.viewTransition;if(!v)return;var n=function(){};
  if(v.ready)v.ready.catch(n);if(v.finished)v.finished.catch(n);if(v.updateCallbackDone)v.updateCallbackDone.catch(n);};
addEventListener('pagereveal',vt);addEventListener('pageswap',vt);
}catch(e){}})();`;

const SOURCE_SCRIPT = `(function(){try{
var src = sessionStorage.getItem('hs_src');
if (!src) {
  var q = /[?&]utm_source=([^&#]+)/.exec(location.search);
  if (q) { try { src = decodeURIComponent(q[1]); } catch(e) { src = q[1]; } }
  else {
    var r = sessionStorage.getItem('hs_ref'); if (r === null) r = document.referrer;
    var host = ''; try { host = new URL(r).hostname.replace(/^www\\./, ''); } catch(e) {}
    if (!host || host === location.hostname.replace(/^www\\./, '')) src = 'togridan';
    else if (/instagram\\.com$/.test(host)) src = 'instagram';
    else if (/(^|\\.)t\\.me$|telegram/.test(host)) src = 'telegram';
    else if (/(^|\\.)google\\./.test(host)) src = 'google';
    else if (/(^|\\.)yandex\\./.test(host) || /(^|\\.)ya\\.ru$/.test(host)) src = 'yandex';
    else if (/facebook\\.com$/.test(host)) src = 'facebook';
    else src = host;
  }
  sessionStorage.setItem('hs_src', String(src).toLowerCase().slice(0, 60));
  /* Batafsil: reklama belgilari (utm, gclid/yclid/fbclid), qaysi sahifadan
     kelgani va saytda birinchi ochilgan sahifa. Telegram'dagi ariza xabarida
     "Instagram · reklama: kuzgi_aksiya · kirgan sahifa: /filiallar/asaka/"
     ko'rinishida chiqadi. Faqat sessiyaning birinchi sahifasida yoziladi. */
  var p = new URLSearchParams(location.search), info = [];
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){ var v = p.get(k); if (v) info.push(k.slice(4) + '=' + v); });
  ['gclid','yclid','fbclid'].forEach(function(k){ if (p.get(k)) info.push('click=' + k); });
  var rr = sessionStorage.getItem('hs_ref'); if (rr === null) rr = document.referrer;
  try { var ru = new URL(rr); if (ru.hostname.replace(/^www\\./, '') !== location.hostname.replace(/^www\\./, '')) info.push('ref=' + ru.hostname.replace(/^www\\./, '') + ru.pathname.slice(0, 40)); } catch(e) {}
  info.push('land=' + location.pathname.slice(0, 60));
  sessionStorage.setItem('hs_src_info', info.join(';').slice(0, 300));
}
function hidden(form, name, value){
  var el = form.querySelector('input[name="' + name + '"]');
  if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = name; form.appendChild(el); }
  el.value = value;
}
document.addEventListener('submit', function(ev){
  var form = ev.target;
  if (!form || !form.querySelector || !form.querySelector('input[name="src"]')) return;
  hidden(form, 'src', sessionStorage.getItem('hs_src') || '');
  /* A/B sinov guruhi boshida — admin panel Statistika'da guruhlar bo'yicha sanaydi (lib/ab.ts). */
  hidden(form, 'src_info', (window.__hsAbTag ? 'ab=' + window.__hsAbTag + ';' : '') + (sessionStorage.getItem('hs_src_info') || ''));
  /* Metrika'dagi aynan shu mehmon: ariza uning ClientID si bilan saqlanadi —
     Metrika'da (Vebvizor) shu odam saytda nima qilganini topish mumkin. */
  hidden(form, 'ym_cid', window.__hsYmCid || '');
}, true);
}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-theme'ni <head> skripti hidratsiyadan oldin qo'yadi — React buni xato demasin.
    // data-scroll-behavior: sahifadan sahifaga o'tganda Next silliq aylantirishni
    // vaqtincha o'chirib, yangi sahifani eng tepadan ochadi (Next 16 da o'zi qilmaydi).
    <html lang="uz" data-scroll-behavior="smooth" className={`${outfit.variable} ${bebas.variable} ${onest.variable} ${oswald.variable}`} suppressHydrationWarning>
      <head>
        <script data-keep dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script data-keep dangerouslySetInnerHTML={{ __html: AB_SCRIPT }} />
        <script data-keep dangerouslySetInnerHTML={{ __html: LANG_DETECT_SCRIPT }} />
        <script data-keep dangerouslySetInnerHTML={{ __html: SOURCE_SCRIPT }} />
        <script data-keep dangerouslySetInnerHTML={{ __html: METRIKA_SCRIPT }} />
        <script data-keep dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
        <script data-keep dangerouslySetInnerHTML={{ __html: MEDIA_SCRIPT }} />
      </head>
      <body>
        <noscript>
          <div>
            <img
              src={`https://mc.yandex.ru/watch/${YM_ID}`}
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          </div>
        </noscript>
        {/* Reveal animations never gate content: the document ships fully
            visible and <Reveal> opts individual blocks into motion at runtime,
            so no-JS and older browsers simply read the page as-is. */}
        <LogoDefs />
        <Reveal />
        <MetrikaPageview />
        <LangSync />
        {children}
      </body>
    </html>
  );
}
