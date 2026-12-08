/**
 * "Uyingizga olib boramiz" — HAMKOR SAVDO yuk mashinasi kechki yo'lda (bosh sahifa, UyYol).
 * Egasi 08.12: "hamkor savdo belgisi bilan katta mashina 3D modelda yursa".
 *
 * Model tashqi fayl emas — shu yerda oddiy shakllardan yig'iladi (~0 KB yuklash):
 * binafsha kabina, oq kuzov, kuzov yonida va orqa eshikda brend logotipi (sahifadagi
 * #hs-logo-mark / #hs-logo-word yo'llaridan chiziladi — logo nusxalanmaydi).
 *
 * Harakat:
 *  - Mashina joyida, dunyo (yo'l chiziqlari, chiroq ustunlari, shahar) orqaga oqadi —
 *    g'ildiraklar bosib o'tilgan masofaga mos aylanadi, kuzov biroz chayqaladi.
 *  - Blok birinchi ko'ringanda mashina chapdan kirib, sekinlab o'rtaga keladi.
 *  - Sahifa aylantirilganda kamera mashina atrofida aylanadi: orqa-yondan → old-yonga
 *    (avval orqa eshikdagi belgi, keyin faralar ko'rinadi).
 *  - Sichqoncha / barmoq tegsa — faralar ikki marta yonib-o'chadi.
 *  - Harakat kamaytirilgan bo'lsa — bitta qotgan kadr (old-yon ko'rinish).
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
  for (const s of [1, -1]) {
    body.add(box(1.1, 0.08, 0.5, mats.dark, 2.15, 1.12, s * 0.92));
    body.add(box(1.25, 0.08, 0.7, mats.dark, -1.95, 1.12, s * 0.82));
  }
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

export function mountTruck(host, { makeRenderer, loop }) {
  const L = logoPaths();
  const renderer = makeRenderer(1.5);
  renderer.setClearColor(SKY, 1);
  host.appendChild(renderer.domElement);
  const scene = new Scene();
  scene.fog = new Fog(SKY, 16, 46);
  scene.background = new Color(SKY);

  scene.add(new HemisphereLight(0xd9ccff, 0x1a0f28, 1.5));
  const key = new DirectionalLight(0xfff1d6, 2.4);
  key.position.set(5, 9, 7);
  scene.add(key);
  const rim = new DirectionalLight(0xa47dff, 2.2);
  rim.position.set(-6, 4, -8);
  scene.add(rim);

  // Yo'l.
  const roadTex = roadTexture();
  roadTex.repeat.set(10, 1);
  const road = new Mesh(new PlaneGeometry(120, 7.2), new MeshStandardMaterial({ map: roadTex, roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, 0.3);
  scene.add(road);
  // Yo'l cheti (trotuar) va uzoq yer.
  const kerb = new Mesh(new BoxGeometry(120, 0.18, 1.6), new MeshStandardMaterial({ color: 0x3a2a50, roughness: 0.9 }));
  kerb.position.set(0, 0.09, -4.1);
  scene.add(kerb);
  const ground = new Mesh(new PlaneGeometry(120, 30), new MeshStandardMaterial({ color: 0x21142f, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.01, -19);
  scene.add(ground);

  // Shahar — ikki qatlam, har xil tezlikda (parallaks).
  const cityTex = cityTexture();
  cityTex.repeat.set(3, 1);
  const city = new Mesh(new PlaneGeometry(150, 14), new MeshBasicMaterial({ map: cityTex, fog: false, transparent: true }));
  city.position.set(0, 4.5, -30);
  scene.add(city);

  // Chiroq ustunlari.
  const glowMat = new MeshBasicMaterial({
    map: blobTexture("rgba(255,214,130,0.55)", "rgba(255,214,130,0)"),
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const poleMat = new MeshStandardMaterial({ color: 0x4a3a60, roughness: 0.6 });
  const posts = [];
  const GAP = 11;
  for (let i = 0; i < 6; i++) {
    const p = lamppost(glowMat, poleMat);
    p.position.set(-28 + i * GAP, 0, -3.9);
    scene.add(p);
    posts.push(p);
  }

  // Mashina, soyasi va fara nuri.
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

  const camera = new PerspectiveCamera(28, 1, 0.1, 120);
  const target = { x: 0.2, y: 1.5, z: 0 };

  // Kamera burchagi sahifa aylantirilishiga bog'liq: blok pastdan kirganda yondan (0,15 rad),
  // ekrandan chiqayotganda old-yondan (0,95 rad) — mashina "burilib" faralari bilan qaraydi.
  // Harakat kamaytirilgan bo'lsa — old-yon, qotgan.
  let aim = 0.6;
  let yaw = reduce ? 0.6 : 0.15;
  function scrollAim() {
    const r = host.getBoundingClientRect();
    const vh = innerHeight || 800;
    const p = MathUtils.clamp((vh - r.top) / (vh + r.height), 0, 1);
    aim = MathUtils.lerp(0.15, 0.95, p);
  }

  let W = 1;
  let H = 1;
  function size() {
    const r = host.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }

  function place() {
    // Tor ekranda mashina to'liq sig'ishi uchun kamera uzoqroq.
    const dist = MathUtils.clamp(12.5 / Math.min(1, camera.aspect / 1.9), 12.5, 26);
    camera.position.set(
      target.x + Math.sin(yaw) * dist,
      target.y + 2.6 + (dist - 12.5) * 0.08,
      target.z + Math.cos(yaw) * dist,
    );
    camera.lookAt(target.x, target.y, target.z);
  }

  // Faralar yonib-o'chishi (bosilganda / sichqoncha kelganda).
  let flashT = -1;
  const flash = () => {
    flashT = 0;
    play();
  };
  host.addEventListener("pointerenter", flash);
  host.addEventListener("pointerdown", flash);

  let dist = 0;
  let enter = reduce ? 1 : 0; // 0 → 1: kirib kelish
  let prev = performance.now();
  const SPEED = 7.5;

  const play = loop(host, (now) => {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (!reduce) {
      scrollAim();
      yaw += (aim - yaw) * Math.min(1, dt * 3);
      dist += SPEED * dt;
      enter = Math.min(1, enter + dt / 2.4);
    }
    const e = 1 - Math.pow(1 - enter, 3);
    T.truck.position.x = MathUtils.lerp(-16, 0, e);
    // Yerga nisbatan bosib o'tilgan yo'l: dunyo oqimi + kirib kelishdagi o'z yurishi.
    const roll = dist + T.truck.position.x + 16;
    for (const w of T.wheels) w.rotation.z = -roll / T.R;
    // Kuzov: mayda silkinish, tormozda oldinga engashish.
    const t = now / 1000;
    T.body.position.y = reduce ? 0 : Math.sin(t * 9.1) * 0.012 + Math.sin(t * 3.7) * 0.01;
    T.body.rotation.z = reduce ? 0 : -Math.sin(Math.min(1, enter * 1.25) * Math.PI) * 0.025 + Math.sin(t * 5.3) * 0.002;
    // Dunyo orqaga oqadi.
    roadTex.offset.x = (dist / 12) % 1;
    cityTex.offset.x = (dist / 900) % 1;
    for (const p of posts) {
      p.position.x -= SPEED * dt * (reduce ? 0 : 1);
      if (p.position.x < -30) p.position.x += GAP * posts.length;
    }
    // Faralar.
    let on = 1;
    if (flashT >= 0) {
      flashT += dt;
      on = flashT < 0.9 ? (Math.floor(flashT / 0.15) % 2 ? 1 : 0.15) : 1;
      if (flashT >= 0.9) flashT = -1;
    }
    beamMat.opacity = on;
    for (const l of T.lamps) l.material.color.setScalar(on > 0.5 ? 1 : 0.35);
    place();
    renderer.render(scene, camera);
    return !reduce || flashT >= 0;
  });

  new ResizeObserver(() => {
    size();
    play();
  }).observe(host);
  size();
  if (!reduce) addEventListener("scroll", () => play(), { passive: true });
  host.classList.add("is-3d");
  play();
}
