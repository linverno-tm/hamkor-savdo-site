/**
 * Saytning harakat tizimi — kutubxonasiz, React'siz.
 *
 * Nega React emas: kirillcha nusxa (tools/uz-kr-build.mjs) React
 * skriptlarini olib tashlaydi, faqat `data-keep` skriptlar qoladi. Shu
 * skript ikkala nusxada ham bir xil ishlaydi.
 *
 * Nima qiladi:
 *  - `[data-m]` — ekranga kirganda `.m-in` oladi; harakatning o'zi CSS da
 *    (app/home.css). `[data-m-stagger]` bolalari navbat bilan chiqadi
 *    (tartib CSS da, nth-child — DOM'ga tegilmaydi, React bilan to'qnashmaydi).
 *  - `[data-count]` — ko'rinishga kirganda raqam sanaladi; server matni
 *    oxirgi qiymatning o'zi, ya'ni JS bo'lmasa ham to'g'ri.
 *  - `[data-site-header]` — sahifa siljigach `data-scrolled`.
 *  - `.action-bar` (telefondagi pastki qator) — bosh qismdan o'tgach
 *    chiqadi, ariza formasi ko'rinib turganda yashirinadi.
 *  - `[data-ask]` ("Shuni so'rash") — bosilganda ariza formasidagi
 *    "Nima qiziqtiradi?" maydoniga taklif nomi yoziladi, ism maydoni tanlanadi.
 *  - `[data-open-hours]` — filialning "hozir ochiq/yopiq" belgisi, har daqiqa
 *    (harakat sozlamasidan qat'i nazar).
 *  - `[data-spot]` — sichqoncha bilan: kursor o'rni `--mx`/`--my` ga
 *    yoziladi (sahnadagi yorug'lik). Barmoq bilan ishlatilmaydi.
 *
 * Xavfsizlik: yashirish `.m-js` sinfiga bog'langan va u faqat shu skript
 * ishlaganda qo'yiladi. Kamaytirilgan harakat sozlamasida qo'yilmaydi.
 * Biror sabab bilan kuzatuvchi ishlamasa, 4 soniyadan keyin hammasi
 * baribir ko'rinadi.
 */
import { H3D_SRC } from "@/lib/vitrina";

export const MOTION_SCRIPT = `(function(){try{
var d=document,de=d.documentElement;
/* Forma: aria-invalid ekrandagi :user-invalid holati bilan bir vaqtda — ekran
   o'quvchi xatoni odam maydondan chiqqandagina eshitadi (app/home-sections.css). */
var inv=function(e){var t=e.target;if(!t||!t.matches||!t.matches('.field,.hero-field'))return;
  try{if(t.matches(':user-invalid'))t.setAttribute('aria-invalid','true');else t.removeAttribute('aria-invalid');}catch(x){}};
d.addEventListener('blur',inv,true);
d.addEventListener('input',function(e){if(e.target&&e.target.getAttribute&&e.target.getAttribute('aria-invalid'))inv(e);},true);
d.addEventListener('invalid',inv,true);
/* Suratlar almashinuvini to'xtatish / davom ettirish (components/sections/About.tsx). */
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cycle-pause]');if(!b)return;
  var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');
  b.setAttribute('aria-label',on?"Suratlar almashinuvini davom ettirish":"Suratlar almashinuvini to'xtatish");});
/* «Uyingizda ko'ring» (AR, dizayn tadqiqoti #13): iPhone — Quick Look (<a rel="ar"> .usdz), Android —
   Scene Viewer (intent:// havola, fayl to'liq manzil bilan). Kutubxonasiz; boshqa qurilmada tugma yashirin. */
(function(){var a=d.createElement('a');
  if(a.relList&&a.relList.supports&&a.relList.supports('ar'))de.setAttribute('data-ar','ios');
  else if(/Android/i.test(navigator.userAgent||''))de.setAttribute('data-ar','android');})();
d.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-ar-glb]');if(!a||de.getAttribute('data-ar')!=='android')return;
  e.preventDefault();
  var f=location.origin+a.getAttribute('data-ar-glb');
  var q='file='+encodeURIComponent(f)+'&mode=ar_preferred&title='+encodeURIComponent(a.getAttribute('data-ar-title')||'')+(a.hasAttribute('data-ar-devor')?'&enable_vertical_placement=true':'');
  location.href='intent://arvr.google.com/scene-viewer/1.2?'+q+'#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url='+encodeURIComponent(location.href)+';end;';
});
/* "Shuni so'rash" — harakat sozlamasidan qat'i nazar doim ishlaydi. */
d.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-ask]');if(!a)return;
  var note=d.getElementById('lead-note');if(!note)return;
  note.value=a.getAttribute('data-ask');
  var f=note.closest('form');if(f){f.classList.remove('is-asked');void f.offsetWidth;f.classList.add('is-asked');}
  setTimeout(function(){var n=d.getElementById('lead-name');if(n)n.focus({preventScroll:true});},700);
});
/* 3D (tools/hero3d/hamkor3d.js — bosh qism sahnasi va 3D vitrina): sahifa to'liq
   ochilib, brauzer bo'shaganda bir marta yuklanadi — skroll paytida emas (egasi 26.10:
   "scroll payti qotishlar"). Bosh qism bezagi trafik tejash, kuchsiz qurilma yoki
   kamaytirilgan harakatda o'chiq (window.__h3dHero=false); vitrina WebGL bo'lsa ishlaydi,
   bo'lmasa rasmlar qoladi. */
function h3d(){
  if(!d.querySelector('[data-hero3d],[data-3d],[data-yuk3d]'))return;
  try{var g=d.createElement('canvas');if(!(g.getContext('webgl2')||g.getContext('webgl')))return;}catch(e){return;}
  var mem=navigator.deviceMemory||4,cores=navigator.hardwareConcurrency||4;
  /* data-lite — app/layout.tsx (trafik tejash, 2G/3G, kamaytirilgan harakat). */
  var lite=de.getAttribute('data-lite')==='tarmoq';
  if(lite&&!d.querySelector('[data-3d]'))return;
  window.__h3dHero=!(de.hasAttribute('data-lite')||mem<3||cores<4);
  /* Yuk mashinasi (UyYol): 3D shu qurilmada yuklanadigan bo'lsa — chizma ustida «3D yuklanmoqda»
     belgisi (3D tayyor bo'lganda .is-3d uni yashiradi; yuklanmasa 25 s da o'zi ketadi). */
  var wait=window.__h3dHero?d.querySelectorAll('[data-yuk3d]'):[];
  var unwait=function(){for(var i=0;i<wait.length;i++)wait[i].classList.remove('yuk-wait');};
  for(var i=0;i<wait.length;i++)wait[i].classList.add('yuk-wait');
  if(wait.length)setTimeout(unwait,25000);
  var gone=false,go=function(){if(gone)return;gone=true;var s=d.createElement('script');s.type='module';s.src='${H3D_SRC}';s.onerror=unwait;d.head.appendChild(s);};
  /* Telefon va saqlash rejimi (dizayn tadqiqoti #2, 08.12): 3D vitrina o'zi yuklanmaydi — poster va
     «3D'da aylantirish» tugmasi turadi, yadro (~150 KB) va model faqat bosilganda keladi. Bosh qism
     sahnasi va yuk mashinasi (__h3dHero) bo'lsa — yadro odatdagidek yuklanadi, vitrina baribir bosilganda. */
  var tap=de.hasAttribute('data-lite')||(window.matchMedia&&matchMedia('(pointer: coarse)').matches)||innerWidth<768;
  window.__h3dTap=tap;
  if(tap){
    de.setAttribute('data-3d-tap','');
    d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-3d-och]');if(!b)return;
      var r=b.closest('[data-3d]');if(!r)return;r.setAttribute('data-3d-ol','');b.setAttribute('aria-busy','true');
      if(window.__h3dMount)window.__h3dMount(r);else go();});
    if(!window.__h3dHero||!d.querySelector('[data-hero3d],[data-yuk3d]'))return;
  }
  /* load'dan 3 s keyin: statik sahifada load ~0,3 s da keladi, 165 KB yadro darhol so'ralsa
     PSI uni LCP zanjiriga qo'shadi (28.10: matn LCP 2,9–3,5 s, «render delay» 2,5 s). */
  var idle=function(){setTimeout(function(){(window.requestIdleCallback||function(f){setTimeout(f,600);})(go,{timeout:2500});},3000);};
  if(d.readyState==='complete')idle();else addEventListener('load',idle);
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',h3d);else h3d();
/* "Do'kondan uyingizgacha" (components/uy/UyYol.tsx): yuk mashinasi hikoyasi va uch qadam birga.
   Hikoya skrollga bog'liq EMAS (egasi 08.12: "tez scroll qilganda jarayonni sezish imkonsiz") —
   sahna yarmidan ko'pi ekranda turgan paytda o'z vaqtida o'ynaydi, ko'rinmasa to'xtaydi:
   1 — tanlaysiz (3 s), 2 — pasport va karta (3 s), 3 — mashina uyga yetadi (4 s),
   yakuniy holat 3 s, keyin boshidan (sahna bir lahza qorayadi). p (0..1) — hikoya nuqtasi:
   window.__yolP (3D: tools/hero3d/yuk.js), --yol-p (qadamlar orasidagi chiziq); __yolReset —
   qaytadan boshlanganini 3D ga bildiradi. Harakat kamaytirilgan bo'lsa — yakuniy holat, harakatsiz.
   JS bo'lmasa — oddiy uch qadam. */
function yol(){
  var sec=d.getElementById('muddatli-tolov');if(!sec)return;
  var st=sec.querySelector('.yuk');if(!st)return;
  var li=sec.querySelectorAll('.yol-step,.yuk-q li'),last='';
  var put=function(p){window.__yolP=p;
    var q=p<0.34?1:p<0.62?2:3,end=p>=0.999,k=q+(end?'e':'')+Math.round(p*200);if(k===last)return;last=k;
    sec.style.setProperty('--yol-p',p.toFixed(3));sec.setAttribute('data-qadam',String(q));
    for(var i=0;i<li.length;i++){var n=i%3+1;li[i].classList.toggle('is-now',n===q&&!end);li[i].classList.toggle('is-done',n<q||end);}};
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){put(1);return;}
  /* [vaqt (s), p] tayanch nuqtalari; oraliqda chiziqli. */
  var K=[[0,0],[3,0.33],[3.01,0.34],[6,0.61],[6.01,0.62],[10,1],[13,1]],T=13,t=0,run=false,vis=false,prev=0;
  var at=function(x){for(var i=1;i<K.length;i++){if(x<=K[i][0]){var a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}}return 1;};
  var tick=function(now){if(!run)return;var dt=Math.min(0.1,(now-prev)/1000);prev=now;t+=dt;
    if(t>=T){t=0;window.__yolReset=(window.__yolReset||0)+1;st.classList.add('yuk-qayta');setTimeout(function(){st.classList.remove('yuk-qayta');},450);}
    put(at(t));requestAnimationFrame(tick);};
  var go=function(){if(run||!vis||d.hidden)return;run=true;prev=performance.now();requestAnimationFrame(tick);};
  put(0);
  if(!('IntersectionObserver' in window)){vis=true;go();return;}
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)go();else run=false;},{threshold:0.5}).observe(st);
  d.addEventListener('visibilitychange',function(){if(d.hidden)run=false;else go();});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',yol);else yol();
/* Sayt ichida boshqa sahifaga o'tilmoqda — keyingi <main> yumshoq kirsin
   (app/globals.css > page-in). Ilk yuklanishda yo'q: LCP buzilmasin. */
d.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');
  if(a&&a.origin===location.origin&&a.pathname!==location.pathname)de.setAttribute('data-nav','');
},true);
/* Turgan sahifaning o'ziga olib boruvchi havola (bosh sahifada logotip) —
   sahifa eng tepasiga aylanadi (egasi 23.10). Next'ning Link'i bunda
   joyidan qimirlamasdi. Capture bosqichida — React ko'rmasdan oldin. */
function noSlash(p){return p.length>1&&p.charAt(p.length-1)==='/'?p.slice(0,-1):p;}
d.addEventListener('click',function(e){
  if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||a.target==='_blank'||a.hash||a.origin!==location.origin||noSlash(a.pathname)!==noSlash(location.pathname))return;
  e.preventDefault();e.stopPropagation();
  var mm=d.querySelector('details.mobile-menu[open]');if(mm)mm.removeAttribute('open');
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({top:0,behavior:rm?'auto':'smooth'});
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
},true);
/* Mijoz lavhasi — Telegram o'yinchisi shu sahifada ochiladi (data-lavha).
   Manzil build'da yozilgan o'z kanalimiz posti. Ctrl/Shift bilan — odatdagidek yangi oynada. */
d.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-lavha]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  e.preventDefault();
  var box=d.createElement('div');box.className='lv-box';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.innerHTML='<button type="button" class="lv-x" aria-label="×">×</button><div class="lv-frame"><iframe src="'+a.getAttribute('data-lavha')+'?embed=1&mode=tme" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Telegram"></iframe></div>';
  function close(){box.remove();de.style.overflow='';removeEventListener('keydown',key);a.focus({preventScroll:true});}
  function key(k){if(k.key==='Escape')close();}
  box.addEventListener('click',function(k){if(k.target===box||k.target.classList.contains('lv-x'))close();});
  addEventListener('keydown',key);
  d.body.appendChild(box);de.style.overflow='hidden';box.querySelector('.lv-x').focus();
});
/* Filial holati (components/ui/OpenStatus.tsx) — Toshkent vaqti (UTC+5).
   Matn atributga yoziladi (CSS ::after ko'rsatadi): <span> ichiga matn
   qo'yilsa React hidratsiyada mos kelmaslik ko'rib, sahifani qayta chizadi. */
function openSt(){
  var L=de.lang||'uz',T=L==='uz-Cyrl'?['Ҳозир очиқ · {c} гача','Тез ёпилади · {c} да','Ёпиқ · {o} да очилади','Ёпиқ · эртага {o} да очилади']
    :L==='ru'?['Сейчас открыто · до {c}','Скоро закроется · в {c}','Закрыто · откроется в {o}','Закрыто · откроется завтра в {o}']
    :['Hozir ochiq · {c} gacha','Tez yopiladi · {c} da','Yopiq · {o} da ochiladi','Yopiq · ertaga {o} da ochiladi'];
  var n=new Date(Date.now()+5*36e5),now=n.getUTCHours()*60+n.getUTCMinutes();
  d.querySelectorAll('[data-open-hours]').forEach(function(el){
    var m=/(\\d{1,2}):(\\d{2})\\D+(\\d{1,2}):(\\d{2})/.exec(el.getAttribute('data-open-hours'));if(!m)return;
    var o=+m[1]*60+ +m[2],c=+m[3]*60+ +m[4],os=m[1]+':'+m[2],cs=m[3]+':'+m[4],st,t;
    if(now>=o&&now<c){st=c-now<=60?'soon':'open';t=T[st==='soon'?1:0];}
    else{st='closed';t=T[now<o?2:3];}
    t=t.replace('{c}',cs).replace('{o}',os);el.setAttribute('data-state',st);el.setAttribute('data-text',t);el.setAttribute('aria-label',t);
  });
}
/* React bor sahifada — u sahifani jonlantirib bo'lgach (load + biroz), aks
   holda (kirillcha nusxa) — darhol. */
function startSt(){openSt();setInterval(openSt,60000);}
function pickSt(){if(d.querySelector('script[src*="/_next/"]')){if(d.readyState==='complete')setTimeout(startSt,400);else addEventListener('load',function(){setTimeout(startSt,400);});}else startSt();}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',pickSt);else pickSt();
/* Yuklanish qatlami (components/ui/Yukl.tsx, app/yukl.css): idishdagi rasmlar
   kelgach (yoki xato bo'lsa) data-yk="ok". Video idishida — o'ynay boshlaganda; kutish
   paytida chiziq yuklangan foizni ko'rsatadi. Hodisalar hujjatda capture bosqichida
   ushlanadi — React elementni almashtirsa ham ishlaydi, DOM'ga tugun qo'shilmaydi. */
var lvOk=('IntersectionObserver' in window)&&!de.hasAttribute('data-lite');
function ykOk(c){if(c&&c.getAttribute('data-yk')!=='ok')c.setAttribute('data-yk','ok');}
function ykVid(c){var v=c.querySelector('video[data-lazy-video]');return v&&lvOk?v:null;}
function ykImgs(c){var a=c.querySelectorAll('img');for(var i=0;i<a.length;i++){if(!a[i].complete)return false;}return true;}
function ykCheck(c){if(!c||c.getAttribute('data-yk')==='ok'||ykVid(c))return;if(ykImgs(c))ykOk(c);}
function ykAll(){d.querySelectorAll('.yk').forEach(ykCheck);}
d.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='IMG')ykCheck(t.closest('.yk'));},true);
d.addEventListener('error',function(e){var t=e.target;if(!t||!t.closest)return;var c=t.closest('.yk');
  if(t.tagName==='IMG')ykCheck(c);else if(t.tagName==='VIDEO'&&!/\\.webm$/.test(t.src||''))ykOk(c);},true);
d.addEventListener('progress',function(e){var v=e.target;if(!v||v.tagName!=='VIDEO')return;var c=v.closest('.yk');
  if(!c||c.getAttribute('data-yk')==='ok')return;
  try{if(v.duration>0&&v.buffered.length){c.style.setProperty('--p',Math.min(1,v.buffered.end(v.buffered.length-1)/v.duration).toFixed(3));c.setAttribute('data-yk','p');}}catch(x){}},true);
d.addEventListener('playing',function(e){var v=e.target;if(v&&v.tagName==='VIDEO')ykOk(v.closest('.yk'));},true);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ykAll);else ykAll();
addEventListener('load',ykAll);
if(!('IntersectionObserver' in window))return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
de.classList.add('m-js');
/* Jonli video (components/uy/UyFiliallar.tsx): faqat ekranga kirganda yuklanadi va
   o'ynaydi, chiqqanda to'xtaydi. Trafik tejash yoki 2G da — faqat poster. */
function lv(){var vs=d.querySelectorAll('video[data-lazy-video]');if(!vs.length||!lvOk)return;
  var vo=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
    if(e.isIntersecting){if(!v.src){var w=v.getAttribute('data-lazy-webm');
      v.src=w&&v.canPlayType('video/webm; codecs="av01.0.05M.08"')?w:v.getAttribute('data-lazy-video');
      /* AV1 ochilmasa (eski dekoder, 404) — MP4 ga qaytadi. */
      v.addEventListener('error',function(){var m=v.getAttribute('data-lazy-video');if(v.src.indexOf(m)<0){v.src=m;var q=v.play();if(q&&q.catch)q.catch(function(){ykOk(v.closest('.yk'));});}},{once:true});}
      var p=v.play();if(p&&p.catch)p.catch(function(){if(!/\\.webm$/.test(v.src))ykOk(v.closest('.yk'));});}
    else if(v.src){v.pause();}});},{rootMargin:'120px 0px'});
  vs.forEach(function(v){vo.observe(v);});}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',lv);else lv();
function fmt(n,plain){return plain?String(n):String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');}
function count(el){
  var t=+el.getAttribute('data-count');if(!isFinite(t))return;
  var suf=el.getAttribute('data-count-suffix')||'',plain=el.hasAttribute('data-count-plain'),s=null;
  function step(now){if(s===null)s=now;var p=Math.min(1,(now-s)/1200),e=1-Math.pow(1-p,4);
    el.textContent=fmt(Math.round(t*e),plain)+suf;if(p<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);
}
/* React sahifani qayta chizsa (masalan, brauzer kengaytmasi yoki tarjimon
   HTML'ni o'zgartirib, hidratsiya qayta boshlansa) elementlar almashadi —
   eski tugunlarni kuzatib qolmaslik uchun hammasi joyida qayta qidiriladi
   (egasi 22.10: dadasining kompyuterida bo'limlar bo'sh qolgan edi). */
function init(){
  var seen=typeof WeakSet==='function'?new WeakSet():null;
  function show(el){if(el.classList.contains('m-in'))return;el.classList.add('m-in');
    if(el.hasAttribute('data-count'))count(el);
    /* Filiallar sxemasi (components/sections/BranchRoute.tsx): yo'l chizilgach mashina bir marta yuradi. */
    if(el.hasAttribute('data-drive'))setTimeout(function(){el.querySelectorAll('animateMotion').forEach(function(a){try{a.beginElement();}catch(x){}});},1800);
    el.querySelectorAll('[data-count]').forEach(count);}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;show(e.target);io.unobserve(e.target);
  });},{rootMargin:'0px 0px -12% 0px',threshold:0});
  function watch(){d.querySelectorAll('[data-m]:not(.m-in)').forEach(function(el){
    if(seen){if(seen.has(el))return;seen.add(el);}io.observe(el);});}
  /* Zaxira: ekranga kirgan (yoki o'tib ketilgan) har qanday ochilmagan blok ochiladi. */
  function sweep(){d.querySelectorAll('[data-m]:not(.m-in)').forEach(function(el){
    var r=el.getBoundingClientRect();if(r.top<innerHeight*0.92&&(r.width||r.height))show(el);});}
  watch();
  var wq=0;
  if(window.MutationObserver)new MutationObserver(function(){if(wq)return;wq=requestAnimationFrame(function(){wq=0;watch();});})
    .observe(d.body||de,{childList:true,subtree:true});
  setTimeout(sweep,2500);
  var sq=0;
  function tick(){
    var h=d.querySelector('[data-site-header]');if(h)h.toggleAttribute('data-scrolled',scrollY>8);
    var bar=d.querySelector('.action-bar');
    if(bar){var f=d.getElementById('ariza'),on=false;
      if(f){var fr=f.getBoundingClientRect();on=fr.top<innerHeight*0.85&&fr.bottom>innerHeight*0.15;}
      bar.classList.toggle('is-shown',scrollY>innerHeight*0.55&&!on);}
  }
  /* Birinchi kadr chizilgandan keyin: scrollY va o'lchamlarni ochilish paytida o'qish brauzerni
     sahifani muddatidan oldin o'lchashga majbur qilardi (Lighthouse 26.10: forced reflow ~150 ms). */
  requestAnimationFrame(function(){setTimeout(tick,0);});
  addEventListener('scroll',function(){tick();if(sq)return;sq=setTimeout(function(){sq=0;sweep();},250);},{passive:true});
  if(matchMedia('(pointer: fine)').matches){
    var raf=0,x=0,y=0,cur=null;
    d.addEventListener('pointermove',function(e){
      var el=e.target.closest&&e.target.closest('[data-spot]');
      if(cur&&cur!==el)cur.classList.remove('is-spot');cur=el;if(!el)return;
      var r=el.getBoundingClientRect();x=e.clientX-r.left;y=e.clientY-r.top;
      if(!raf)raf=requestAnimationFrame(function(){raf=0;if(!cur)return;cur.style.setProperty('--mx',x+'px');cur.style.setProperty('--my',y+'px');cur.classList.add('is-spot');});
    },{passive:true});
  }
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
}catch(e){document.documentElement.classList.remove('m-js');}})();`;
