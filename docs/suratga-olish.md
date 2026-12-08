# Do'kondan kerak bo'ladigan suratlar va videolar (08.12.2026)

Dizayn tadqiqotidagi bir nechta g'oya uchun saytda joy va mexanizm tayyor, lekin kontent **do'konning o'zidan**
bo'lishi kerak. AI yoki stok rasm qo'yilmaydi, shuning uchun hozir bu joylar bo'sh turibdi.
Hammasi bitta faylga yoziladi: `public/api/tovar-media.json` (tovar kodi — katalogdagi «Tovar kodi», CRM product.id).

```json
{
  "1234": {
    "foto2": "/media/1234-2.webp",
    "video": "/media/1234.mp4",
    "video_tik": "/media/1234-tik.mp4",
    "poster": "/media/1234-poster.webp",
    "aylana": "/360/1234",
    "tg": "https://t.me/hamkorsavdouz/567"
  }
}
```

## 1. Kartochkadagi ikkinchi foto (#6)

- **Nima:** har tovarga «ishlatilayotgan» surat: uzuk qo'lda, divan xonada yoki zalda, muzlatgich eshigi ochiq.
- **Qanday:** telefon bilan, kunduzgi yorug'likda, 4:3 gorizontal, tovar markazda. Fon toza, odam yuzi kadrda bo'lmasin.
- **Qaysilari birinchi:** katalogda eng ko'p ko'rilgan 20 ta tovar (Metrika'dan), tilla — uzuk va sirg'alar.
- **Fayl:** `public/media/<kod>-2.webp`, eni 640 px (`npx sharp-cli` yoki `node tools/kadrlar-webp.mjs` bitta fayl bilan ham ishlaydi).

## 2. Qisqa videolar (#15)

- **Nima:** 4–6 soniya, ovozsiz. Mebel xonada (kamera sekin yonidan o'tadi), tilla makro (peshtaxtada aylanadi),
  texnika (eshik ochiladi, panel yonadi).
- **Qanday:** telefon shtativda yoki qo'lda sekin. Ikki nusxa: gorizontal 16:9 (kompyuter) va tik 9:16 (telefon).
- **Hajm:** bir klip ≤ 600 KB. Siqish: `ffmpeg -i kirish.mp4 -an -vf scale=960:-2 -c:v libx264 -crf 28 -preset slow -movflags +faststart <kod>.mp4`.
- **Maryam reels:** u yerdagi zal kadrlaridan qisqa (ovozsiz, yuzsiz) bo'laklar olinsa bo'ladi — Maryamning roziligi bilan.

## 3. O'z tovarimizni 360° yoki 3D qilish (#14, #21)

Sayt Sketchfab namunalari o'rniga o'z tovarimizni ko'rsatsa, «AI qilgandek» taassurot eng ko'p kamayadi.

**360° (oson yo'l):**
- Aylanuvchi stol (Ozon/Uzum'da ~150–300 ming so'm) yoki qo'lda 10° dan buriladi — **36 ta surat**.
- Telefon shtativda, bir joyda, bir xil yorug'lik, oq yoki kulrang fon.
- Birinchi navbatda: 3–5 ta eng ko'p sotiladigan divan yoki shkaf, 5 ta uzuk.
- Tayyorlash: `node tools/kadrlar-webp.mjs <suratlar papkasi> public/360/<kod> 480` -> `tovar-media.json` ga `"aylana": "/360/<kod>"`.

**3D skan (qiyinroq):**
- Polycam yoki RealityScan ilovasi (iPhone LiDAR yoki oddiy telefon, fotogrammetriya).
- Divan atrofida 2–3 aylana, 80–150 surat, bir tekis yorug'lik, yaltiroq joylar kam.
- Blender'da tozalash -> `npx @gltf-transform/cli meshopt` -> `public/3d/<id>-m.glb`; AR nusxasi `tools/hero3d/AR.md` dagi tartibda.

## 4. Divan matosi ranglari (#7)

- Vitrinadagi divanga rang tugmalari tayyor (`lib/vitrina.ts > ranglar`), lekin ranglar **do'konda bor**
  matolar bilan bir xil bo'lishi kerak.
- **Kerak:** 4–6 ta mato rangining nomi va namunasi (mato surati yoki rang kodi). Shunda `ranglar` ga yoziladi.

## 5. Tilla kartochkasi uchun ma'lumot (#8)

- Hozir kartochkada turi va grammi bor (CRM nomidan). **Proba va o'lcham** 1C'da qayerda yozilishi aniqlanishi kerak
  (`docs/crm-uchun-goyalar.md`, 2-band).
