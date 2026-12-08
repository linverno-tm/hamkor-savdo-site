/**
 * Media skripti (dizayn tadqiqoti, 08.12.2026) — kutubxonasiz, React'siz (`data-keep`): kirillcha nusxada ham
 * ishlaydi (tools/uz-kr-build.mjs React skriptlarini olib tashlaydi).
 *
 *  - `[data-aylana]` — 360° aylantirish (#14): 36 ta WebP kadr (public/360/<nom>/00.webp…), sichqoncha/barmoq
 *    bilan gorizontal surish, ← → tugmalari. Kadrlar blok ekranga yaqinlashganda yuklanadi.
 *  - `[data-kadr-skroll]` — skrollga bog'langan sahna (#17, kir mashina eshigi): sticky <canvas>, kadr skroll
 *    foiziga qarab chiziladi. Telefonga kichik kadrlar (`data-kadr-m`).
 *  - `[data-qisqa-video]` — do'kondan qisqa video (#15): ko'ringanda o'ynaydi, chiqsa to'xtaydi, pauza tugmasi.
 *
 * Saqlash rejimida (<html data-lite>, app/layout.tsx) — hech narsa yuklanmaydi, birinchi kadr / poster qoladi.
 */
export const MEDIA_SCRIPT = `(function(){try{
var d=document,de=d.documentElement,lite=de.hasAttribute('data-lite');
function near(el,m,fn){if(!('IntersectionObserver' in window)){fn();return;}
  var io=new IntersectionObserver(function(es){for(var k=0;k<es.length;k++){if(es[k].isIntersecting){io.disconnect();fn();return;}}},{rootMargin:m});io.observe(el);}
function nom(base,i,ext){return base+'/'+(i<10?'0':'')+i+'.'+(ext||'webp');}

function aylana(el){if(el.__a)return;el.__a=1;
  var img=el.querySelector('img'),n=+el.getAttribute('data-n')||36,base=el.getAttribute('data-aylana'),cur=0,ok=0;
  if(!img||!base)return;
  if(lite){el.setAttribute('data-holat','statik');return;}
  near(el,'300px 0px',function(){el.setAttribute('data-holat','yuklanmoqda');
    for(var i=0;i<n;i++){var im=new Image();im.decoding='async';
      im.onload=im.onerror=function(){ok++;el.style.setProperty('--yuk',(ok/n).toFixed(2));if(ok===n)el.setAttribute('data-holat','tayyor');};
      im.src=nom(base,i);}});
  function show(i){cur=((i%n)+n)%n;img.src=nom(base,cur);el.setAttribute('aria-valuenow',String(Math.round(cur*360/n)));}
  var down=false,x0=0,i0=0;
  el.addEventListener('pointerdown',function(e){down=true;x0=e.clientX;i0=cur;el.setAttribute('data-surilmoqda','');});
  el.addEventListener('pointermove',function(e){if(!down)return;var step=Math.max(6,el.clientWidth/n);show(i0+Math.round((e.clientX-x0)/step));});
  var up=function(){down=false;el.removeAttribute('data-surilmoqda');};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up);
  el.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){show(cur-1);e.preventDefault();}else if(e.key==='ArrowRight'){show(cur+1);e.preventDefault();}});
}

function skroll(sec){if(sec.__s)return;sec.__s=1;
  var cv=sec.querySelector('canvas'),n=+sec.getAttribute('data-n')||36;
  var base=sec.getAttribute(innerWidth<768?'data-kadr-m':'data-kadr')||sec.getAttribute('data-kadr');
  if(lite||!cv||!cv.getContext){sec.setAttribute('data-holat','statik');return;}
  var ctx=cv.getContext('2d'),ims=[],last=-1,raf=0,qadam=+sec.getAttribute('data-qadamlar')||3;
  function draw(i){var im=ims[i];if(!im||!im.complete||!im.naturalWidth)return false;
    if(cv.width!==im.naturalWidth){cv.width=im.naturalWidth;cv.height=im.naturalHeight;}
    ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(im,0,0);last=i;return true;}
  function p(){var r=sec.getBoundingClientRect(),t=r.height-innerHeight;return t>0?Math.min(1,Math.max(0,-r.top/t)):0;}
  function tick(){raf=0;var k=p(),i=Math.round(k*(n-1));sec.style.setProperty('--p',k.toFixed(3));
    sec.setAttribute('data-qadam',String(Math.min(qadam-1,Math.floor(k*qadam))));
    if(i!==last){if(!draw(i)){for(var j=i;j>=0;j--){if(draw(j))break;}}}}
  near(sec,'600px 0px',function(){for(var i=0;i<n;i++){var im=new Image();im.decoding='async';
      im.onload=function(){if(last<0||ims.indexOf(this)===Math.round(p()*(n-1))){tick();sec.setAttribute('data-holat','tayyor');}};
      im.src=nom(base,i);ims[i]=im;}
    addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(tick);},{passive:true});
    addEventListener('resize',function(){last=-1;tick();});});
}

function video(box){if(box.__v)return;box.__v=1;
  var v=box.querySelector('video'),b=box.querySelector('[data-video-pauza]');if(!v)return;
  if(lite){box.setAttribute('data-holat','statik');return;}
  var user=false;
  if(b)b.addEventListener('click',function(){user=!v.paused;if(v.paused){var q=v.play();if(q&&q.catch)q.catch(function(){});}else v.pause();});
  v.addEventListener('play',function(){box.setAttribute('data-holat','oynayapti');if(b)b.setAttribute('aria-pressed','false');});
  v.addEventListener('pause',function(){box.setAttribute('data-holat','pauza');if(b)b.setAttribute('aria-pressed','true');});
  if(!('IntersectionObserver' in window))return;
  new IntersectionObserver(function(es){var e=es[0];
    if(e.isIntersecting){if(!v.src){var m=v.getAttribute(innerWidth<768&&v.getAttribute('data-src-tik')?'data-src-tik':'data-src');if(m)v.src=m;}
      if(!user){var q=v.play();if(q&&q.catch)q.catch(function(){});}}
    else if(!v.paused)v.pause();},{threshold:0.35}).observe(v);
}

/* Bosh sahifa yon navigatsiyasi (components/uy/UyBolimlar.tsx) va «hikoya» bloklari (MuddatliHikoya):
   ekran o'rtasidagi bo'lim/qadam belgilanadi. */
function bolim(nav){if(nav.__b||!('IntersectionObserver' in window))return;nav.__b=1;
  var as=nav.querySelectorAll('[data-bolim]');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
    as.forEach(function(a){if(a.getAttribute('data-bolim')===e.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});});},
    {rootMargin:'-45% 0px -50% 0px'});
  as.forEach(function(a){var t=d.getElementById(a.getAttribute('data-bolim'));if(t)io.observe(t);});}
/* Joriy qadam — ekranning 55% chizig'idan yuqoriga o'tgan oxirgi qadam (hech biri o'tmagan bo'lsa — birinchisi).
   Qisqa ro'yxatda ham oxirgi qadamga yetadi. Skroll faqat bo'lim ko'rinib turganda tinglanadi. */
function hikoya(box){if(box.__h||!('IntersectionObserver' in window))return;box.__h=1;
  var qs=box.querySelectorAll('[data-qadam]'),on=false,cur=null;
  function sc(){if(!on)return;var line=innerHeight*0.55,best=qs[0];
    for(var i=0;i<qs.length;i++){if(qs[i].getBoundingClientRect().top<line)best=qs[i];}
    if(best&&best!==cur){cur=best;box.setAttribute('data-joriy',best.getAttribute('data-qadam'));}}
  addEventListener('scroll',sc,{passive:true});
  new IntersectionObserver(function(es){on=es[0].isIntersecting;if(on)sc();}).observe(box);}

/* Tilla vitrinasi (components/sections/TillaVitrina.tsx): yorug'lik doirasi kursor yoki barmoq ortidan. */
function nur(el){if(el.__n)return;el.__n=1;var raf=0,x=0,y=0;
  el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();x=e.clientX-r.left;y=e.clientY-r.top;
    if(!raf)raf=requestAnimationFrame(function(){raf=0;el.style.setProperty('--nx',x+'px');el.style.setProperty('--ny',y+'px');el.setAttribute('data-nur','');});},{passive:true});}

function init(){d.querySelectorAll('[data-bolim-nav]').forEach(bolim);d.querySelectorAll('[data-yoruglik]').forEach(nur);d.querySelectorAll('[data-hikoya]').forEach(hikoya);d.querySelectorAll('[data-aylana]').forEach(aylana);d.querySelectorAll('[data-kadr-skroll]').forEach(skroll);d.querySelectorAll('[data-qisqa-video]').forEach(video);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
/* React sahifani qayta chizsa yoki kech qo'shsa (mahsulot sahifasi) — yangi bloklar ham ulanadi. */
if(window.MutationObserver){var q=0;new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;init();},300);}).observe(de,{childList:true,subtree:true});}
}catch(e){}})();`;
