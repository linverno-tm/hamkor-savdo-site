# 3D, AR va oldindan render qilingan kadrlar (08.12.2026)

Blender 5.3 (`D:\Dasturlar\Blender\blender.exe`) skriptlari — `tools/hero3d/blender/`. Hammasi `public/3d/<id>-m.glb` dan ishlaydi:

```powershell
$B = "D:\Dasturlar\Blender\blender.exe"
& $B -b --python tools/hero3d/blender/matcap.py -- <chiqish papka>          # matcap-tilla.png, matcap-tosh.png (256 px)
& $B -b --python tools/hero3d/blender/kadr.py -- public/3d <chiqish> uzuk   # 360° kadrlar: uzuk | zanjir | kir (eshik)
& $B -b --python tools/hero3d/blender/ar.py -- public/3d <chiqish>          # AR: <id>.glb + <id>.usdz, real o'lchamda
& $B -b --python tools/hero3d/blender/uzuk2.py -- public/3d uzuk2.glb       # uzuk: oltin + tosh alohida material
```

PNG kadrlar -> WebP: `node tools/kadrlar-webp.mjs <papka> public/360/<nom> 480`.

## AR fayllari (public/3d/ar)

Scene Viewer (Android) meshopt va WebP teksturani o'qimaydi, shuning uchun AR uchun alohida nusxa:
Blender'da masshtab, pastki markaz (0,0,0) va JPEG/PNG tekstura, keyin `npx @gltf-transform/cli png <in> <out> --formats webp`.
iPhone uchun `.usdz` — Blender USD eksporti (`wm.usd_export`, Y tepa, -Z old).

| Model | Manba birligi | AR o'lchami (eni × chuqurligi × bo'yi, m) | Joyi |
|---|---|---|---|
| divan | metr | 2,73 × 0,92 × 1,12 | pol |
| kreslo | metr | 0,82 × 0,99 × 1,02 | pol |
| muzlatgich | metr | 0,96 × 0,62 × 1,82 | pol |
| kir-mashina | mm (×0,001) | 0,61 × 0,60 × 0,83 | pol |
| mikroto-lqin | sm (×0,01) | 0,55 × 0,49 × 0,34 | pol (stol) |
| televizor | noma'lum, 55" ga keltirildi (eni 1,23 m) | 1,23 × 0,20 × 0,73 | devor |
| konditsioner | noma'lum, ichki blok eni 0,80 m ga keltirildi | 0,80 × 0,20 × 0,30 | devor |

Bular **namuna modellar** (Sketchfab / Poly Haven) — o'lcham shu turdagi tovarning odatiy o'lchami, do'kondagi aniq model emas.
O'z tovarimizni skanlasak (Polycam / RealityScan), o'sha GLB'ni shu tartibda AR nusxaga o'tkazish kerak.

Tekshirilmagan: AR real telefonda ochilmadi (Android Scene Viewer va iPhone Quick Look qurilmada sinalmadi).

## Tilla

- Real vaqt 3D: `MeshMatcapMaterial` (public/3d/matcap-tilla.webp, 5,6 KB). PMREM yo'q — Windows'da qotmaydi.
- Uzuk toshi: kompyuterda `MeshPhysicalMaterial` (transmission, ior 2,42), telefonda `matcap-tosh.webp`.
- 360°: public/360/uzuk, public/360/zanjir — 36 kadr × ~13 KB (Cycles, faqat ko'ringanda yuklanadi).

## KTX2 (tadqiqot #20) — qaror: hozircha o'tkazilmaydi

O'lchov (08.12): teksturalar GPU'da ochilgan holda muzlatgich ~67 MB (12 ta 1024 px), kreslo ~34 MB edi — telefon uchun og'ir.
Arzonroq yo'l tanlandi: bu ikkisining teksturalari 512 px ga tushirildi (`gltf-transform resize` + `meshopt`):
muzlatgich ~17 MB, kreslo ~8 MB; fayllar 281→123 KB va 315→139 KB. Vitrinada ko'rinishi farq qilmadi.
08.12 o'lchovi: vitrinada model almashtirish va skroll paytida 50 ms dan uzun vazifa (longtask) qayd etilmadi.
KTX2 transkoderi (~250 KB) hozirgi foydadan og'ir. O'z mahsulotlarimizning 1–2K teksturali skanlari qo'shilganda qayta o'lchanadi.
