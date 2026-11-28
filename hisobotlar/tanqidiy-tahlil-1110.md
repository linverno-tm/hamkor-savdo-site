# Hamkor CRM — tanqidiy tahlil (11.10.2026 kechasi)

Tahlil faktlarga tayanadi: serverda yuklama sinovi, har rol nomidan sahifalarni ochish, hisob-kitob tekshiruvlari, server sozlamalari, kod va deploy tarixi.

## 1. Qisqa xulosa

**100 kishini ko'taradimi? — Ha.** Real ish tezligida 100 qurilma: 931 so'rov, **0 xato**, sahifalarning yarmi 0,33 s da, 95% i 2,4 s ichida ochildi (02.10 da 4,9 s edi — 3 nusxaga o'tish foyda berdi).

**Hisob-kitob to'g'ri.** Pul oqimi = kassa aylanmasi (hamma filial, so'm va $), ombor qoldig'i Форма-1, Кунлик отчет va bosh sahifa bilan tiyinigacha teng, kesh = kessiz hisob, harakatlar jurnali zanjiri buzilmagan (3288 yozuv).

**Eng katta xavflar texnik emas, tashkiliy:** zaxira server tashqarisida 4 kun eski; hamma narsa bitta serverda; server o'chsa hech kim bilmaydi; 1C va CRM ikkalasiga qo'lda kiritish; tovar turkumlari tartibsiz.

## 2. Jiddiy (tez hal qilish kerak)

| # | Muammo | Nega xavfli | Taklif |
|---|---|---|---|
| 1 | **Zaxira faqat serverning o'zida.** Server har kecha 02:30 da zaxira oladi (/var/backups), lekin kompyuterdagi oxirgi nusxa — **07.10**. | Server diski yoki ahost hisobi yo'qolsa — 4 kunlik ish (shartnoma, to'lov, kassa) yo'qoladi. | Har kecha zaxirani avtomatik boshqa joyga (kompyuter + bulut) shifrlab ko'chirish; oyda bir marta tiklab ko'rish. |
| 2 | **Bitta server — hammasi.** Postgres, 3 ta CRM nusxasi, buxgalteriya sayti, raqobatchilar kuzatuvchisi, TimePay bot — 4 yadro, 7 GB. 05.10 da ahost CGNAT tufayli uzilish bo'lgan. | Bitta nosozlik — hamma filial to'xtaydi. Boshqa xizmatlar CRM resursini yeydi. | Kamida: CRM'dan boshqa xizmatlarni alohida arzon serverga; keyin zaxira server (tayyor turgan nusxa). |
| 3 | **Server o'chsa — xabar yo'q.** Kuzatuv (monitor) serverning o'zida; Telegram xabarlari o'chirilgan. | Kechasi server tushsa, ertalab xodimlar kelganda bilinadi. | Tashqi bepul kuzatuv (masalan, UptimeRobot) — SMS/qo'ng'iroq egaga. |
| 4 | **1C va CRM yonma-yon, qo'lda ko'chirish.** Kun oxirida CRM hujjatlari 1C ga qo'lda kiritiladi. | Ikki marta ish, xato va kelishmovchilik; qaysi raqam to'g'ri — bahs. | CRM bosh tizim bo'ladigan sanani belgilash; unga qadar har kuni avtomatik «1C ↔ CRM farqlar» hisoboti. |
| 5 | **Tovar turkumlari tartibsiz.** «Маиший техника» (7551) va «Майиший техника» (3015), «Тилла» (7043) va «Тилло» (7338), «Посуди»/«посуди»/«Пасуда»; **8961 faol tovarda turkum yo'q**; 4 do'konda bir xil tovar har xil nomda. | Bugungi «ustama turkum bo'yicha» bitta yozilishga qo'yilsa, ikkinchisiga tushmaydi; turkum statistikasi, aylanma noto'g'ri. | Turkumlarni birlashtirish (bir martalik moslash jadvali) — ustamani qo'yishdan oldin. |

## 3. O'rta darajali

- **Deploy to'g'ridan-to'g'ri prodga, kun davomida.** Bugun 44 ta ishga tushirish (3 tasi yiqilgan). Sinov serveri yo'q; migratsiyalar orqaga qaytmaydi. Taklif: ish vaqtida faqat shoshilinch tuzatish, qolgani kechqurun; deploydan keyin avtomatik «hamma sahifani ochib chiqish».
- **Bir vaqtda 100 ta ulanish.** «100 kishi bir soniyada bosadi» sinovida 100 dan 66 tasi ulanish xatosi berdi. Server o'shanda 6–13% band edi, ya'ni so'rovlar serverga yetib bormagan: cheklov Cloudflare yoki sinov kompyuterining tarmog'ida. Real hayotda bunday bir lahzalik portlash kam. Lekin bir filial xodimlari bitta IP'dan chiqadi, shuning uchun 2–3 xil tarmoqdan qayta sinash kerak.
- **Og'ir yuklamada sekin sahifalar** (1–4 soniyada sahifa ochadigan 100 qurilma): klient kartasi p95 7,5 s, tovar kartasi 7,2 s, ombor qoldig'i 6,6 s. Maqsad 1 s edi. Real tezlikda muammo yo'q, lekin xodimlar ko'paysa birinchi shu sahifalar sekinlashadi.
- **Superadmin hech qachon chiqarilmaydi.** Eng kuchli hisob — sizniki. Telefon yoki kompyuter qo'lga tushsa, to'liq kirish ochiq qoladi. Taklif: superadminga ham uzun muddat (masalan, 8 soat) yoki ikkinchi tasdiq.
- **Shaxsiy ma'lumotlar.** Pasport, telefon, manzil:
  - kompyuterdagi zaxiralarda **shifrlanmagan**;
  - trafik Cloudflare (AQSh) orqali o'tadi; ma'lumot O'zbekistondagi serverda saqlanadi, lekin «shaxsga doir ma'lumotlar» qonuni bo'yicha yuristdan bir marta so'rash kerak.
- **Bir kishiga bog'liqlik.** 178 ming qator kod, 206 sahifa, 173 migratsiya — 6 haftada. Dasturchi ham, egasi ham siz. Topshirish hujjati yoki video, ikkinchi admin kerak.
- **O'tkazma darhol qabul qilinadi** (tanlovingiz). Tez, lekin xato o'tkazmani qabul qiluvchi ushlay olmaydi. Taklif: «Келди/Келмади» tasdig'i ixtiyoriy belgi bo'lsin — qoldiq darhol, lekin farq bo'lsa signal.
- **Ortiqcha sotuvni bloklash** qoldiq aniqligiga bog'liq. 1C dan kelgan qoldiq xato bo'lsa, haqiqiy savdo to'xtaydi va xodimlar aylanma yo'l qidiradi. Birinchi haftada bloklar jurnalini kuzatish kerak.

## 4. Kichik

- Lint'da 4 ta eski xato (kamera paneli, sana maydoni); CI lint'ni tekshirmaydi.
- `/ombor/aylanma` da topshirilgan va rozilik vaqtlari «2026-10-11 12:22» shaklida chiqardi — tuzatildi (fcb5b699).
- Tekshiruv skripti xodim rollarida qurilma tasdig'ini noto'g'ri qidiradi — xodim rollari bo'yicha sahifalar prodda avtomatik ochilmadi. Rahbar, auditor va superadmin bo'yicha 177 sahifadan 146–174 tasi xatosiz ochildi; qolganlari ruxsat yo'q yoki yo'naltirish.
- Next.js'ning tajriba rejimlari ishlatiladi (`useCache` eskirgan deb ogohlantiradi) — versiya yangilanganda buzilishi mumkin.

## 5. Kuchli tomonlar

- Hisob-kitob 1C bilan tiyinigacha solishtirilgan, avtomatik tekshiruvlar bor (1090 test + 223 jarayon sinovi har deployda).
- Xavfsizlik:
  - SSH faqat kalit bilan, root kira olmaydi;
  - xavfsizlik devori (ufw) va fail2ban yoqilgan;
  - sahifalarga qat'iy CSP;
  - qurilma tasdig'i;
  - parollar scrypt bilan;
  - jurnal xesh-zanjir bilan muhrlangan;
  - oylik faqat rahbariyatga ko'rinadi.
- Real vaqt: o'zgarish shu soniyada hamma ochiq sahifaga yetadi.
- Bekor qilingan hujjatlar izi rahbarlarda ko'rinadi.

## 6. Navbat (tavsiya)

1. Zaxirani server tashqarisiga, har kecha, shifrlab — **1 kun ish**.
2. Tashqi kuzatuv va egaga SMS — **1 soat**.
3. Turkumlarni birlashtirish — **ustamani qo'yishdan oldin**.
4. Deploy tartibi: kunduzi faqat shoshilinch tuzatish, deploydan keyin avtomatik sahifa tekshiruvi.
5. Boshqa xizmatlarni CRM serveridan ko'chirish.
6. 1C dan to'liq o'tish sanasi va unga qadar kunlik farqlar hisoboti.
