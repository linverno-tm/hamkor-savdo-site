# Raqobatchilar tadqiqotidan CRM'ga tegadigan ishlar (07.12.2026)

Manba: `tg-iz/hamkorsavdo-audit/sayt-tadqiqot/HISOBOT.md`. Sayt qismi branch `feat/sayt-goyalar` da qilingan.
Bu ro'yxat — CRM'da nima kerakligi. CRM kodi faqat o'qildi, hech narsa o'zgartirilmadi.
**Egasining tasdig'isiz boshlanmaydi.**

## Allaqachon bor narsalar (hamkor-crm, main)

| Nima | Qayerda | Saytga ta'siri |
|---|---|---|
| Mijoz ilovasi API: SMS kod bilan kirish, shartnomalar, grafik, to'lovlar, limit, xabarlar, push | `src/app/api/mijoz/v1/*`, `docs/mijoz-ilova.md` (1-bosqich lokal sinovdan o'tgan, prod'da emas) | «Shaxsiy kabinet» uchun yangi tizim kerak emas — shu API |
| To'lov eslatmasi SMS turlari: `reminder`, `overdue`, `otp` | `sms_message.kind`, `src/domain/undiruv/reminder-candidates` | «To'lov eslatmasi» g'oyasi CRM'da asosan bor |
| Kafolat muddatini hisoblash | `src/lib/mijoz-xabar.ts > warrantyOf` | «Kafolat tekshiruvi» uchun hisob bor |
| Telefon IMEI'si | `product.serial_imei` | IMEI belgisi hozir saytda nomdan aniqlanadi (smartfon/telefon) |
| Ishlatilgan/qaytgan/«уценка» tovarlar | `sayt-katalog.ts > isUsedOrReturned` — saytga **chiqarilmaydi** | «Chegirmali bo'lim» uchun manba shu bo'lishi mumkin |
| Tilla vazni | 1C nomida, `sayt-katalog.ts > tillaGramm` («Uzuk · 2,99 g») | Sayt vazn filtri shu nomdan ishlaydi |

## Kerak bo'ladigan ishlar

| # | Ish | CRM'da nima | Server yuklamasi | Savol |
|---|---|---|---|---|
| 1 | Webhook'ning yangi maydonlari | `parseSiteLead` ga `turi` (oylik / band / trade-in / narx), `tovar_id`, `muddat` ni qabul qilish; `call_lead` ga ustun yoki izohda ko'rsatish; Лидлар ro'yxatida «Тур» filtri. Sayt ularni 07.12 dan yuboradi, hozir CRM tashlab yuboradi — shuning uchun sayt izohga ham yozadi | Yo'q | — |
| 2 | Katalog JSON'iga `proba`, `vitrina`, `chegirma` | `sayt-katalog` javobiga: tilla probasi (1C'da bormi — tekshirish kerak, nomda yo'q), vitrina namunasi belgisi, uценка/qaytgan tovar (hozir chiqarilmaydi) — narxsiz | Yo'q (kuniga 1 marta) | Proba 1C'da qayerda yoziladi? Chegirmali tovarni saytga chiqaraylikmi? |
| 3 | Mebel xususiyatlari | O'lcham (U×E×B), material, kafolat oyi — 1C'da yo'q bo'lsa CRM'da qo'lda to'ldiriladigan jadval va katalog JSON'iga `xos` | Yo'q | Kim to'ldiradi? |
| 4 | Shaxsiy kabinet | Yangi tizim emas: mijoz ilovasi prod'ga chiqqach, saytdan havola (yoki shu API ustida veb sahifa `ilova.hamkorcrm.uz`). Muddatidan oldin to'lash summasi — yangi hisob | CRM serverida, saytga yo'q | Ilova qachon prod'ga chiqadi? |
| 5 | To'lov eslatmasi | Bor SMS eslatmalarni ilova push'i bilan birlashtirish (3 kun oldin + to'lov kuni) | Kuniga 1 cron | Hozirgi SMS jadvali yetarlimi? |
| 6 | Sharh yig'ish | Sotuvdan keyin SMS/Telegram havola (sotuv: telefon, model, sana) → sharh → kuniga 1 marta katalog JSON'iga `baho`, `sharh_soni` | Kam | SMS narxi; sharhni kim tekshiradi |
| 7 | Bonus | `bonus_gift` — sotuvchi sovg'asi hisobi, mijoz bonusi emas. Mijoz balli uchun yangi jadval va qoida | CRM tomonida | Biznes qaror: bonus bo'ladimi, qancha? |
| 8 | Kafolat tekshiruvi | Saytda shartnoma raqami + telefon → buyum, sotilgan sana, kafolat muddati (`warrantyOf`). Faqat bosilganda so'rov | Kam | Shaxsiy ma'lumot — SMS kod shartmi? |
| 9 | «Kelganda xabar bering» | Tovar_id + Telegram chat_id; kunlik katalog farqidan xabar | Kuniga 1 marta | — |

## Egasiga savollar (sayt matnlari uchun)

1. Muddat: saytda «12 oygacha» (content.json). Avvalgi auditda 3–18 oy, kanalda 24 oy uchraydi. Qaysi to'g'ri?
2. Ustama foizini (oyiga 3%) saytda ochiq yozaylikmi? Yozsa — `content.json > texts.installmentMarkup` ga matn.
3. To'lov kechiksa nima bo'ladi (penya bormi)? — `texts.installmentLate`.
4. Muddatidan oldin to'lasa ustama kamayadimi? — `texts.installmentEarly`.
5. Andijon viloyatida yetkazish necha kunda (shu kuni / ertaga)? — `settings.deliveryDays`.
6. Trade-in: eski telefon va tillani haqiqatan qabul qilasizmi? Sayt hozir «baholab, yangisining hisobiga o'tkazamiz» deydi.
7. IMEI: hamma sotiladigan telefonlar ro'yxatdan o'tganmi? Sayt telefon kartochkasida «IMEI ro'yxatdan o'tgan» deydi.
8. Video sharh: Telegram kanalidagi reels'lar qaysi tovarga tegishli — `public/api/videolar.json` ga `{"tovar_id": "https://t.me/hamkorsavdouz/123"}`.
