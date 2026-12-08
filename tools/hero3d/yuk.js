/**
 * "Uyingizga olib boramiz" — HAMKOR SAVDO yuk mashinasi kechki yo'lda (bosh sahifa, UyYol).
 * Egasi 08.12: "hamkor savdo belgisi bilan katta mashina 3D modelda yursa".
 *
 * Model tashqi fayl emas — shu yerda oddiy shakllardan yig'iladi (~0 KB yuklash):
 * binafsha kabina, oq kuzov, kuzov yonida va orqa eshikda brend logotipi (sahifadagi
 * #hs-logo-mark / #hs-logo-word yo'llaridan chiziladi — logo nusxalanmaydi).
 *
 * Harakat — pastdagi uch qadam bilan bitta hikoya (egasi 08.12: "ikkalasi bir-biriga bog'liq"):
 * sahna ko'ringanda o'z vaqtida (lib/motion.ts > yol, window.__yolP; skrollga bog'liq emas) do'kondan quti yuklanadi (1),
 * mashina ustida pasport va karta tasdiqlanadi (2), mashina yo'lga chiqib uyga yetadi va
 * derazada chiroq yonadi (3). Pastdagi qadamlar va ular orasidagi chiziq shu bilan birga yonadi.
 * G'ildiraklar bosib o'tilgan yo'lga mos aylanadi; tegilganda faralar yonib-o'chadi.
 */
import {
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  PlaneGeometry,
  BoxGeometry,
  CylinderGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  AdditiveBlending,
  HemisphereLight,
  DirectionalLight,
  Fog,
  Color,
  MathUtils,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const PURPLE = "#5a3089";
const YELLOW = "#dfd01f";
const SKY = 0x1c0f2e;

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function tex(c, srgb = true) {
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Sahifadagi logotip yo'llari (components/ui/Logo.tsx > LogoDefs). */
function logoPaths() {
  const get = (id) => document.getElementById(id)?.getAttribute("d");
  const mark = get("hs-logo-mark");
  const word = get("hs-logo-word");
  return { mark: mark ? new Path2D(mark) : null, word: word ? new Path2D(word) : null };
}

const font = () => getComputedStyle(document.body).fontFamily || "sans-serif";

/** Kuzov yoni: oq panel, katta logotip, sariq chiziq va binafsha pastki tasma. */
function sideTexture(L) {
  const [c, g] = canvas(2048, 1126);
  const bg = g.createLinearGradient(0, 0, 0, 1126);
  bg.addColorStop(0, "#ffffff");
  bg.addColorStop(1, "#ece6f4");
  g.fillStyle = bg;
  g.fillRect(0, 0, 2048, 1126);
  // Panel choklari — kuzov tunukadan ekanini sezdiradi.
  g.strokeStyle = "rgba(47,24,72,0.07)";
  g.lineWidth = 4;
  for (let x = 256; x < 2048; x += 256) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 940);
    g.stroke();
  }
  g.fillStyle = PURPLE;
  g.fillRect(0, 940, 2048, 186);
  g.fillStyle = YELLOW;
  g.fillRect(0, 908, 2048, 32);
  if (L.mark && L.word) {
    const s = 1320 / 1064;
    g.save();
    g.translate(180, 300);
    g.scale(s, s);
    g.fillStyle = PURPLE;
    g.fill(L.mark, "evenodd");
    g.fill(L.word, "evenodd");
    g.restore();
  }
  g.fillStyle = "#1a1130";
  g.font = `600 78px ${font()}`;
  g.fillText("Uyingizgacha yetkazamiz", 186, 790);
  g.fillStyle = "#ffffff";
  g.font = `700 104px ${font()}`;
  g.fillText("hamkorsavdo.uz", 186, 1068);
  return tex(c);
}

/** Orqa eshik: ikki tavaqa, markazda belgi. */
function backTexture(L) {
  const [c, g] = canvas(1024, 1126);
  g.fillStyle = "#f4f0f9";
  g.fillRect(0, 0, 1024, 1126);
  g.fillStyle = PURPLE;
  g.fillRect(0, 940, 1024, 186);
  g.fillStyle = YELLOW;
  g.fillRect(0, 908, 1024, 32);
  g.strokeStyle = "rgba(47,24,72,0.25)";
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(512, 20);
  g.lineTo(512, 900);
  g.stroke();
  g.fillStyle = "#8a8496";
  g.fillRect(470, 420, 20, 160);
  g.fillRect(534, 420, 20, 160);
  if (L.mark) {
    const s = 300 / 254;
    g.save();
    g.translate(512 - 150, 250);
    g.scale(s, s);
    g.fillStyle = PURPLE;
    g.fill(L.mark, "evenodd");
    g.restore();
  }
  return tex(c);
}

/** Yo'l: asfalt donachalari, chekka chiziqlar va o'rtadagi uzuq chiziq. Takrorlanadi. */
function roadTexture() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#2a1d3a";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.fillRect(0, 40, 512, 8);
  g.fillRect(0, 464, 512, 8);
  g.fillStyle = "rgba(223,208,31,0.9)";
  g.fillRect(40, 300, 220, 10);
  const t = tex(c);
  t.wrapS = RepeatWrapping;
  return t;
}

/** Uzoqdagi shahar: qatlam-qatlam binolar, ba'zi derazalarda sariq chiroq. */
function cityTexture() {
  const [c, g] = canvas(2048, 512);
  let x = 0;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  while (x < 2048) {
    const w = 90 + rnd() * 150;
    const h = 140 + rnd() * 300;
    g.fillStyle = rnd() > 0.5 ? "#2b1842" : "#26153b";
    g.fillRect(x, 512 - h, w - 6, h);
    for (let wy = 512 - h + 22; wy < 500; wy += 34) {
      for (let wx = x + 14; wx < x + w - 26; wx += 26) {
        if (rnd() > 0.72) {
          g.fillStyle = rnd() > 0.3 ? "rgba(255,214,120,0.85)" : "rgba(190,160,255,0.6)";
          g.fillRect(wx, wy, 12, 16);
        }
      }
    }
    x += w;
  }
  const t = tex(c);
  t.wrapS = RepeatWrapping;
  return t;
}

/** Yumshoq dog' (soya, fara nuri, chiroq shu'lasi). */
function blobTexture(inner, outer) {
  const [c, g] = canvas(256, 256);
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, inner);
  r.addColorStop(1, outer);
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return tex(c, false);
}

function box(w, h, d, mat, x, y, z, round = 0) {
  const geo = round ? new RoundedBoxGeometry(w, h, d, 3, round) : new BoxGeometry(w, h, d);
  const m = new Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

/** G'ildirak: shina, disk va gaykalar (aylanishi ko'rinsin). */
function wheel(r, w, mats) {
  const g = new Group();
  const tire = new Mesh(new CylinderGeometry(r, r, w, 28), mats.tire);
  tire.rotation.x = Math.PI / 2;
  g.add(tire);
  const rim = new Mesh(new CylinderGeometry(r * 0.58, r * 0.58, w + 0.02, 20), mats.rim);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const hub = new Mesh(new CylinderGeometry(r * 0.2, r * 0.2, w + 0.05, 12), mats.dark);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const nut = new Mesh(new BoxGeometry(0.07, 0.07, w + 0.06), mats.dark);
    nut.position.set(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38, 0);
    g.add(nut);
  }
  return g;
}

function buildTruck(L) {
  const mats = {
    cab: new MeshStandardMaterial({ color: PURPLE, roughness: 0.35, metalness: 0.2 }),
    white: new MeshStandardMaterial({ color: 0xf6f3fa, roughness: 0.5 }),
    side: new MeshStandardMaterial({ map: sideTexture(L), roughness: 0.5 }),
    back: new MeshStandardMaterial({ map: backTexture(L), roughness: 0.5 }),
    glass: new MeshStandardMaterial({ color: 0x140a22, roughness: 0.08, metalness: 0.4 }),
    dark: new MeshStandardMaterial({ color: 0x1b1622, roughness: 0.7 }),
    grey: new MeshStandardMaterial({ color: 0x6d6878, roughness: 0.45, metalness: 0.3 }),
    tire: new MeshStandardMaterial({ color: 0x141118, roughness: 0.9 }),
    rim: new MeshStandardMaterial({ color: 0xc9c4d4, roughness: 0.35, metalness: 0.35 }),
    yellow: new MeshStandardMaterial({ color: YELLOW, roughness: 0.4 }),
    head: new MeshBasicMaterial({ color: 0xfff6c8 }),
    tail: new MeshBasicMaterial({ color: 0xff3b3b }),
  };
  const truck = new Group();
  const body = new Group(); // chayqaladigan qism (g'ildiraklardan tashqari hammasi)
  truck.add(body);

  // Rama va kuzov.
  body.add(box(6.0, 0.22, 1.5, mats.dark, -0.15, 0.78, 0));
  const cargo = box(4.0, 2.3, 2.2, mats.white, -1.15, 2.05, 0, 0.06);
  body.add(cargo);
  for (const s of [1, -1]) {
    const p = new Mesh(new PlaneGeometry(3.96, 2.18), mats.side);
    p.position.set(-1.15, 2.05, s * 1.103);
    if (s < 0) p.rotation.y = Math.PI;
    body.add(p);
  }
  const back = new Mesh(new PlaneGeometry(2.16, 2.18), mats.back);
  back.position.set(-3.153, 2.05, 0);
  back.rotation.y = -Math.PI / 2;
  body.add(back);
  // Kuzov ostidagi yon himoya va yonilg'i baki.
  for (const s of [1, -1]) {
    body.add(box(2.2, 0.08, 0.06, mats.grey, -1.2, 0.72, s * 0.95));
    body.add(box(0.9, 0.42, 0.42, mats.grey, 0.15, 0.62, s * 0.72, 0.12));
  }
  // Orqa chiroqlar.
  for (const s of [1, -1]) body.add(box(0.06, 0.16, 0.3, mats.tail, -3.17, 0.95, s * 0.85));

  // Kabina: pastki qism + oldinga egilgan old oyna.
  const cab = new Group();
  cab.position.set(1.95, 0, 0);
  body.add(cab);
  cab.add(box(1.9, 1.35, 2.05, mats.cab, 0, 1.38, 0, 0.12));
  const top = box(1.55, 0.9, 2.0, mats.cab, -0.17, 2.4, 0, 0.14);
  cab.add(top);
  // Tomdagi shamol qalqoni — kabinani kuzov balandligiga ulaydi (yuk mashinasi silueti).
  const spoiler = box(1.05, 0.34, 1.9, mats.cab, -0.5, 2.95, 0, 0.1);
  spoiler.rotation.z = 0.2;
  cab.add(spoiler);
  const wind = new Mesh(new PlaneGeometry(1.82, 0.82), mats.glass);
  wind.position.set(0.66, 2.4, 0);
  wind.rotation.set(0, Math.PI / 2, 0);
  wind.rotateX(-0.22);
  cab.add(wind);
  for (const s of [1, -1]) {
    const win = new Mesh(new PlaneGeometry(1.0, 0.62), mats.glass);
    win.position.set(-0.05, 2.38, s * 1.004);
    if (s < 0) win.rotation.y = Math.PI;
    cab.add(win);
    // Yon oyna (ko'zgu) va uning ushlagichi.
    cab.add(box(0.05, 0.05, 0.32, mats.dark, 0.58, 2.2, s * 1.15));
    cab.add(box(0.08, 0.42, 0.16, mats.dark, 0.6, 2.15, s * 1.33, 0.03));
    // Eshik chizig'i va tutqich.
    cab.add(box(0.02, 1.0, 0.01, mats.dark, -0.62, 1.45, s * 1.028));
    cab.add(box(0.2, 0.05, 0.03, mats.grey, -0.4, 1.7, s * 1.04));
    // Sariq yo'l-yo'l — kabina etagida.
    cab.add(box(1.86, 0.08, 0.01, mats.yellow, 0, 0.86, s * 1.03));
  }
  // Old: panjara, faralar, bamper, raqam.
  cab.add(box(0.06, 0.5, 1.2, mats.dark, 0.95, 1.2, 0, 0.02));
  for (let i = 0; i < 4; i++) cab.add(box(0.07, 0.04, 1.1, mats.grey, 0.97, 1.02 + i * 0.12, 0));
  const lamps = [];
  for (const s of [1, -1]) {
    const l = box(0.06, 0.22, 0.36, mats.head, 0.96, 1.12, s * 0.8, 0.03);
    lamps.push(l);
    cab.add(l);
    cab.add(box(0.05, 0.06, 0.2, mats.yellow, 0.97, 0.92, s * 0.82));
  }
  cab.add(box(0.22, 0.26, 2.15, mats.grey, 0.98, 0.66, 0, 0.06));
  cab.add(box(0.02, 0.14, 0.5, mats.white, 1.1, 0.66, 0));
  // Kabina tomida logotip yoritgichi o'rniga sariq chiroqcha.
  cab.add(box(0.12, 0.08, 0.7, mats.yellow, 0.42, 2.88, 0, 0.03));

  // G'ildiraklar: old bittadan, orqa qo'shaloq.
  const wheels = [];
  const R = 0.52;
  for (const [x, w] of [[2.15, 0.36], [-1.95, 0.62]]) {
    for (const s of [1, -1]) {
      const wh = wheel(R, w, mats);
      wh.position.set(x, R, s * (1.1 - w / 2 + 0.06));
      truck.add(wh);
      wheels.push(wh);
    }
  }
  // G'ildirak ustidagi qora qanotlar.
  // (Orqadagisi kuzov ostida — uniki yo'q: yon yozuvni to'sib qo'yardi.)
  for (const s of [1, -1]) body.add(box(1.1, 0.08, 0.5, mats.dark, 2.15, 1.12, s * 0.8));
  return { truck, body, wheels, lamps, R, mats };
}

/** Chiroq ustuni: ingichka ustun, qalpoq va iliq shu'la (sprite emas — tekis dog'). */
function lamppost(glowMat, poleMat) {
  const g = new Group();
  const pole = new Mesh(new CylinderGeometry(0.06, 0.08, 4.2, 8), poleMat);
  pole.position.y = 2.1;
  g.add(pole);
  const arm = new Mesh(new BoxGeometry(0.06, 0.06, 1.0), poleMat);
  arm.position.set(0, 4.15, 0.45);
  g.add(arm);
  const head = new Mesh(new BoxGeometry(0.34, 0.1, 0.22), new MeshBasicMaterial({ color: 0xffe9a8 }));
  head.position.set(0, 4.08, 0.9);
  g.add(head);
  const glow = new Mesh(new PlaneGeometry(1.8, 1.8), glowMat);
  glow.position.set(0, 4.0, 0.95);
  g.add(glow);
  const pool = new Mesh(new PlaneGeometry(3.4, 3.4), glowMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, 0.02, 1.1);
  g.add(pool);
  return g;
}

/** Do'kon old tomoni: vitrina oynasi (ichida texnika siluetlari, iliq yorug'), tepada logotipli peshtoq. */
function shopTexture(L) {
  const [c, g] = canvas(1400, 900);
  g.fillStyle = "#2f1848";
  g.fillRect(0, 0, 1400, 900);
  // Peshtoq.
  g.fillStyle = PURPLE;
  g.fillRect(0, 60, 1400, 210);
  g.fillStyle = YELLOW;
  g.fillRect(0, 270, 1400, 16);
  if (L.mark && L.word) {
    const s = 560 / 1064;
    g.save();
    g.translate(420, 90);
    g.scale(s, s);
    g.fillStyle = "#ffffff";
    g.fill(L.mark, "evenodd");
    g.fill(L.word, "evenodd");
    g.restore();
  }
  // Vitrina.
  const glass = g.createLinearGradient(0, 330, 0, 860);
  glass.addColorStop(0, "#ffe6a8");
  glass.addColorStop(1, "#f0c66e");
  g.fillStyle = glass;
  g.fillRect(70, 330, 1260, 530);
  g.fillStyle = "rgba(47,24,72,0.55)";
  // Muzlatgich, kir mashina, televizor siluetlari.
  g.fillRect(140, 420, 150, 440);
  g.fillRect(330, 620, 170, 240);
  g.beginPath();
  g.arc(415, 735, 55, 0, Math.PI * 2);
  g.fillStyle = "rgba(255,240,200,0.7)";
  g.fill();
  g.fillStyle = "rgba(47,24,72,0.55)";
  g.fillRect(930, 470, 300, 180);
  g.fillRect(1070, 650, 20, 70);
  g.fillRect(1010, 720, 140, 14);
  // Eshik.
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.fillRect(600, 430, 220, 430);
  g.strokeStyle = "#2f1848";
  g.lineWidth = 14;
  g.strokeRect(600, 430, 220, 430);
  g.beginPath();
  g.moveTo(710, 430);
  g.lineTo(710, 860);
  g.stroke();
  // Romlar.
  g.lineWidth = 18;
  g.strokeRect(70, 330, 1260, 530);
  return tex(c);
}

/** Karton quti — yuklanadigan mahsulot (yonida belgi). */
function cartonTexture(L) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#c9935a";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#b47e47";
  g.fillRect(112, 0, 32, 256);
  if (L.mark) {
    const s = 90 / 254;
    g.save();
    g.translate(30, 30);
    g.scale(s, s);
    g.fillStyle = PURPLE;
    g.fill(L.mark, "evenodd");
    g.restore();
  }
  return tex(c);
}

/** Pasport va karta (2-qadam) va alohida tasdiq belgisi. */
function docsTexture() {
  const [c, g] = canvas(512, 340);
  const rr = (x, y, w, h, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  rr(30, 20, 220, 300, 22, PURPLE);
  g.strokeStyle = YELLOW;
  g.lineWidth = 14;
  g.beginPath();
  g.arc(140, 130, 44, 0, Math.PI * 2);
  g.stroke();
  rr(70, 230, 140, 12, 6, "rgba(255,255,255,0.6)");
  rr(90, 258, 100, 12, 6, "rgba(255,255,255,0.6)");
  rr(190, 130, 290, 180, 24, "#ffffff");
  rr(200, 140, 270, 160, 18, YELLOW);
  rr(230, 175, 60, 44, 8, "rgba(47,24,72,0.4)");
  for (let i = 0; i < 4; i++) rr(230 + i * 58, 250, 40, 12, 4, "#2f1848");
  return tex(c);
}
function checkTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = YELLOW;
  g.beginPath();
  g.arc(128, 128, 116, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#2f1848";
  g.lineWidth = 30;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(70, 132);
  g.lineTo(112, 174);
  g.lineTo(188, 90);
  g.stroke();
  return tex(c);
}

/** Uy: binafsha devor, uchburchak tom, deraza (yetkazilganda yonadi), eshik. */
function buildHouse() {
  const g = new Group();
  const wall = new MeshStandardMaterial({ color: PURPLE, roughness: 0.7 });
  const roofM = new MeshStandardMaterial({ color: 0x2a1543, roughness: 0.8 });
  g.add(box(5, 3.2, 4, wall, 0, 1.6, 0));
  const roof = new Mesh(new CylinderGeometry(0.01, 3.9, 2.2, 4, 1), roofM);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.82);
  roof.position.y = 4.3;
  g.add(roof);
  const winMat = new MeshBasicMaterial({ color: 0x2a1840 });
  const win = new Mesh(new PlaneGeometry(1.5, 1.2), winMat);
  win.position.set(-1.1, 1.9, 2.01);
  g.add(win);
  const frame = new MeshBasicMaterial({ color: 0x2a1543 });
  const fx = new Mesh(new PlaneGeometry(0.08, 1.2), frame);
  fx.position.set(-1.1, 1.9, 2.02);
  g.add(fx);
  const fy = new Mesh(new PlaneGeometry(1.5, 0.08), frame);
  fy.position.set(-1.1, 1.9, 2.02);
  g.add(fy);
  const door = new Mesh(new PlaneGeometry(1.0, 2.0), new MeshStandardMaterial({ color: 0x2a1543 }));
  door.position.set(1.2, 1.0, 2.01);
  g.add(door);
  return { g, winMat };
}

const smooth = (a, b, x) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/* Hikoya (p — lib/motion.ts > yol, vaqt bo'yicha ~13 s, takrorlanadi):
   0–0,34  1-qadam: mashina do'kon oldida, quti do'kondan mashinaga yuklanadi;
   0,34–0,62  2-qadam: mashina ustida pasport va karta, keyin tasdiq belgisi;
   0,62–1  3-qadam: mashina yo'lga chiqib uyga yetadi, deraza yonadi, faralar "salom" beradi. */
const ROUTE = 30; // do'kondan uygacha masofa

export function mountTruck(host, { makeRenderer, loop }) {
  const L = logoPaths();
  const renderer = makeRenderer(1.5);
  renderer.setClearColor(SKY, 1);
  host.appendChild(renderer.domElement);
  const scene = new Scene();
  scene.fog = new Fog(SKY, 18, 52);
  scene.background = new Color(SKY);

  scene.add(new HemisphereLight(0xd9ccff, 0x1a0f28, 1.5));
  const key = new DirectionalLight(0xfff1d6, 2.4);
  key.position.set(5, 9, 7);
  scene.add(key);
  const rim = new DirectionalLight(0xa47dff, 2.2);
  rim.position.set(-6, 4, -8);
  scene.add(rim);

  // Yo'l, trotuar, yer.
  const roadTex = roadTexture();
  roadTex.repeat.set(16, 1);
  const road = new Mesh(new PlaneGeometry(160, 7.2), new MeshStandardMaterial({ map: roadTex, roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(ROUTE / 2, 0, 0.3);
  scene.add(road);
  const kerb = new Mesh(new BoxGeometry(160, 0.18, 1.6), new MeshStandardMaterial({ color: 0x3a2a50, roughness: 0.9 }));
  kerb.position.set(ROUTE / 2, 0.09, -4.1);
  scene.add(kerb);
  const ground = new Mesh(new PlaneGeometry(160, 40), new MeshStandardMaterial({ color: 0x21142f, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(ROUTE / 2, -0.01, -24);
  scene.add(ground);
  const cityTex = cityTexture();
  cityTex.repeat.set(4, 1);
  const city = new Mesh(new PlaneGeometry(200, 16), new MeshBasicMaterial({ map: cityTex, fog: false }));
  city.position.set(ROUTE / 2, 5, -36);
  scene.add(city);

  // Chiroq ustunlari (joyida turadi — kamera mashina bilan yuradi).
  const glowMat = new MeshBasicMaterial({
    map: blobTexture("rgba(255,214,130,0.55)", "rgba(255,214,130,0)"),
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const poleMat = new MeshStandardMaterial({ color: 0x4a3a60, roughness: 0.6 });
  for (let x = -14; x <= ROUTE + 16; x += 10) {
    const p = lamppost(glowMat, poleMat);
    p.position.set(x + 4, 0, -3.9);
    scene.add(p);
  }

  // Do'kon (1-qadam) — yo'l boshida.
  const shop = new Group();
  shop.position.set(-5.5, 0, -7.4);
  scene.add(shop);
  shop.add(box(9, 5.8, 5, new MeshStandardMaterial({ color: 0x2f1848, roughness: 0.8 }), 0, 2.9, 0));
  const front = new Mesh(new PlaneGeometry(8.6, 5.53), new MeshBasicMaterial({ map: shopTexture(L) }));
  front.position.set(0, 2.9, 2.51);
  shop.add(front);
  const shopGlow = new Mesh(
    new PlaneGeometry(10, 4),
    new MeshBasicMaterial({ map: blobTexture("rgba(255,214,140,0.45)", "rgba(255,214,140,0)"), transparent: true, blending: AdditiveBlending, depthWrite: false }),
  );
  shopGlow.rotation.x = -Math.PI / 2;
  shopGlow.position.set(0, 0.03, 4.6);
  shop.add(shopGlow);

  // Uy (3-qadam) — yo'l oxirida.
  const H = buildHouse();
  H.g.position.set(ROUTE + 6.5, 0, -7.6);
  scene.add(H.g);
  const homeGlow = new Mesh(
    new PlaneGeometry(2.8, 2.4),
    new MeshBasicMaterial({ map: blobTexture("rgba(255,220,120,0.9)", "rgba(255,220,120,0)"), transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0 }),
  );
  homeGlow.position.set(-1.1, 1.9, 2.05);
  H.g.add(homeGlow);
  const winOff = new Color(0x2a1840);
  const winOn = new Color(0xffe27a);

  // Mashina.
  const T = buildTruck(L);
  scene.add(T.truck);
  const shadow = new Mesh(
    new PlaneGeometry(7.4, 3.2),
    new MeshBasicMaterial({ map: blobTexture("rgba(0,0,0,0.6)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(-0.2, 0.015, 0);
  T.truck.add(shadow);
  const beamMat = new MeshBasicMaterial({
    map: blobTexture("rgba(255,240,190,0.7)", "rgba(255,240,190,0)"),
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const beam = new Mesh(new PlaneGeometry(7, 3.4), beamMat);
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(6.4, 0.02, 0);
  T.truck.add(beam);

  // Quti (1-qadam): do'kon eshigidan mashina orqasiga yoy bo'ylab.
  const carton = new Mesh(new BoxGeometry(0.9, 0.9, 0.9), new MeshStandardMaterial({ map: cartonTexture(L), roughness: 0.8 }));
  scene.add(carton);
  const from = { x: -5.5, y: 0.45, z: -4.4 };

  // Pasport + karta va tasdiq (2-qadam): mashina ustida, kameraga qarab turadi.
  const docMat = new MeshBasicMaterial({ map: docsTexture(), transparent: true, opacity: 0, depthWrite: false });
  const docs = new Mesh(new PlaneGeometry(2.6, 1.73), docMat);
  scene.add(docs);
  const chkMat = new MeshBasicMaterial({ map: checkTexture(), transparent: true, opacity: 0, depthWrite: false });
  const chk = new Mesh(new PlaneGeometry(0.9, 0.9), chkMat);
  scene.add(chk);

  const camera = new PerspectiveCamera(28, 1, 0.1, 140);

  let W = 1;
  let H2 = 1;
  function size() {
    const r = host.getBoundingClientRect();
    W = Math.max(1, r.width);
    H2 = Math.max(1, r.height);
    renderer.setSize(W, H2, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = W / H2;
    camera.updateProjectionMatrix();
  }

  // Faralar yonib-o'chishi (tegilganda va uyga yetganda).
  let flashT = -1;
  const flash = () => {
    flashT = 0;
    play();
  };
  host.addEventListener("pointerenter", flash);
  host.addEventListener("pointerdown", flash);

  let p = window.__yolP || 0;
  let x = ROUTE * smooth(0.62, 0.95, p);
  let yaw = -0.45;
  let tx = -2;
  let vel = 0;
  let arrived = p >= 0.95;
  let resets = window.__yolReset || 0;
  let prev = performance.now();

  const play = loop(host, (now) => {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    p = reduce ? p : window.__yolP || 0;
    let k = Math.min(1, dt * (reduce ? 60 : 3.2));
    // Hikoya boshidan boshlandi — mashina va kamera do'kon oldiga sakraydi (orqaga yurmaydi).
    if ((window.__yolReset || 0) !== resets) {
      resets = window.__yolReset || 0;
      k = 1;
    }

    // Mashina: 3-qadamda yo'lga chiqadi; skroll sakrasa ham yumshoq yuradi (g'ildirak shunga mos).
    const target = ROUTE * smooth(0.62, 0.95, p);
    const nx = x + (target - x) * k;
    const v = (nx - x) / Math.max(dt, 1e-3);
    const acc = (v - vel) / Math.max(dt, 1e-3);
    vel = v;
    x = nx;
    T.truck.position.x = x;
    for (const w of T.wheels) w.rotation.z = -x / T.R;
    const t = now / 1000;
    const moving = Math.min(1, Math.abs(v) / 3);
    T.body.position.y = reduce ? 0 : (Math.sin(t * 9.1) * 0.012 + Math.sin(t * 3.7) * 0.008) * (0.3 + moving);
    T.body.rotation.z += (MathUtils.clamp(-acc * 0.004, -0.035, 0.035) - T.body.rotation.z) * Math.min(1, dt * 6);

    // Quti.
    const c = smooth(0.06, 0.3, p);
    const back = { x: x - 3.3, y: 1.3, z: 0 };
    carton.position.set(
      MathUtils.lerp(from.x, back.x, c),
      MathUtils.lerp(from.y, back.y, c) + Math.sin(c * Math.PI) * 1.8,
      MathUtils.lerp(from.z, back.z, c),
    );
    carton.rotation.y = c * 1.6;
    carton.visible = c < 0.98;

    // Hujjatlar va tasdiq.
    const dIn = smooth(0.32, 0.4, p) * (1 - smooth(0.62, 0.7, p));
    docMat.opacity = dIn;
    docs.visible = dIn > 0.01;
    docs.position.set(x + 0.4, 4.6 + (1 - dIn) * 0.4, 0);
    docs.quaternion.copy(camera.quaternion);
    const ok = smooth(0.48, 0.54, p) * (1 - smooth(0.62, 0.7, p));
    chkMat.opacity = ok;
    chk.visible = ok > 0.01;
    const pop = 0.6 + 0.4 * Math.min(1, ok * 1.4) + Math.sin(Math.min(1, ok) * Math.PI) * 0.25;
    chk.scale.setScalar(pop);
    chk.position.set(x + 1.6, 5.2, 0.2);
    chk.quaternion.copy(camera.quaternion);

    // Uy: yetib kelganda deraza yonadi, faralar "salom" beradi.
    const lit = smooth(0.9, 0.98, p);
    H.winMat.color.copy(winOff).lerp(winOn, lit);
    homeGlow.material.opacity = lit;
    if (p >= 0.95 && !arrived) {
      arrived = true;
      flash();
    } else if (p < 0.9) arrived = false;

    // Faralar.
    let on = 1;
    if (flashT >= 0) {
      flashT += dt;
      on = flashT < 0.9 ? (Math.floor(flashT / 0.15) % 2 ? 1 : 0.15) : 1;
      if (flashT >= 0.9) flashT = -1;
    }
    beamMat.opacity = on;
    for (const l of T.lamps) l.material.color.setScalar(on > 0.5 ? 1 : 0.35);

    // Kamera: 1–2-qadamda do'kon va mashina birga (orqa-yondan), 3-qadamda mashina ortidan
    // yon-oldga o'tadi; oxirida uy va mashina birga ko'rinadi.
    const go = smooth(0.55, 0.75, p);
    const tgt = MathUtils.lerp(-2.6, x + 0.6, go) + smooth(0.9, 1, p) * 2.2;
    tx += (tgt - tx) * k;
    const aimYaw = MathUtils.lerp(-0.42, 0.55, go) - smooth(0.9, 1, p) * 0.25;
    yaw += (aimYaw - yaw) * k;
    const dist = MathUtils.clamp(15 / Math.min(1, camera.aspect / 1.9), 15, 30);
    camera.position.set(tx + Math.sin(yaw) * dist, 4.1 + (dist - 15) * 0.08, Math.cos(yaw) * dist);
    camera.lookAt(tx, 1.6, -1.2);

    renderer.render(scene, camera);
    return true;
  });

  new ResizeObserver(() => {
    size();
    play();
  }).observe(host);
  size();
  host.classList.add("is-3d");
  play();
}
