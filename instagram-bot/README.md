# Instagram AI-bot

Instagram Direct'ga kelgan xabarlarga Gemini (Google AI) orqali avtomatik javob beradi.
Tashqi kutubxonasiz, Node 20+ da ishlaydi. Narxi: $0 (Render bepul tarif + Gemini bepul tarif).

## Nima qiladi
- Mijoz qaysi tilda yozsa (o'zbekcha / ruscha), shu tilda qisqa javob beradi.
- Faqat `bilim.md` dagi ma'lumotlarga tayanadi — narx, manzilni o'ylab topmaydi.
- Har bir mijoz bilan oxirgi 12 ta xabarni eslab qoladi.
- Egasi o'zi yozishmagan odamlarga darhol javob beradi.
- Egasi o'zi yozgan odam yozsa — darhol yozmaydi, egasining javobini 5 daqiqa kutadi (`REPLY_DELAY_MINUTES`).
  Egasi shu vaqtda javob bersa — bot yozmaydi; javob bermasa — bot yozadi. Shu orada kelgan xabarlarga bitta javob beradi.
- Video, reels va rasm yuborishsa — Gemini orqali ko'rib chiqadi va qisqa, do'stona munosabat bildiradi.
  Video va reels'ga yana ❤️ reaksiya qo'yadi. Fayllarni hozircha ochmaydi.
- Ovozli xabarni eshitib, aytilgan gapga javob beradi.
- Story'ga javob yozishsa — o'sha story'ni ko'rib, unga mos javob beradi.
  Ketma-ket video tashlashsa — faqat birinchisiga bir marta yozadi, keyingilariga faqat ❤️ (matn bilan kelsa — javob beradi).
  `VIDEOGA_YOZMA` ro'yxatidagi odamlar video/reels tashlasa — bot umuman javob bermaydi (na matn, na ❤️);
  ularning matn va rasmlariga odatdagidek javob beradi.
- Kimdir so'kinsa yoki haqorat qilsa: birinchi marta "nomaqbul so'zlarsiz gaplashaylik" deydi, yana so'kinsa —
  qisqa, keskin va kinoyali javob qaytaradi. O'zi so'kinmaydi (Instagram akkauntni bloklashi mumkin).
  Faqat `DOSTLAR` ro'yxatidagi yaqin do'stlar so'kinsa — ogohlantirmaydi, xuddi shu ohangda hazil qilib qaytaradi.
- Egasining o'zi yozgan gaplari suhbat tarixiga qo'shiladi, bot ularga zid gapirmaydi.
- Egasining yozish uslubini o'rganadi: uning o'zi yozgan 8+ xabaridan Gemini uslub tavsifini chiqaradi
  (ma'lumotsiz — faqat uslub) va bot shunga o'xshab yozadi.
- Server uxlab/qayta ishga tushib xotira o'chsa — odam yozganda u bilan oxirgi 20 ta xabarni Instagram'dan
  o'qib, suhbatni va "egasi so'nggi 24 soatda yozganmi"ni tiklaydi. Bot o'z xabarlari oxiriga ko'rinmas
  belgi (U+200B) qo'yadi — shunga qarab o'z xabarini egasinikidan ajratadi.
- Gemini ishlamay qolsa: "Tez orada javob beriladi" deb yozadi.

## Sozlamalar (Render → Environment)
| O'zgaruvchi | Qayerdan olinadi |
|---|---|
| `VERIFY_TOKEN` | Render o'zi yaratadi. Meta webhook sozlamasidagi "Verify token"ga ham shuni yozasiz |
| `APP_SECRET` | Meta for Developers → ilovangiz → Instagram → API setup → **Instagram app secret** |
| `IG_ACCESS_TOKEN` | Meta for Developers → Instagram → API setup → akkauntingiz yonida **Generate token** |
| `GEMINI_API_KEY` | aistudio.google.com → **Get API key** |
| `GEMINI_MODEL` | Ixtiyoriy, standart: `gemini-flash-latest` |
| `GEMINI_FALLBACK_MODEL` | Ixtiyoriy, standart: `gemini-flash-lite-latest` — asosiy model band (503/429) bo'lsa ishlatiladi |
| `REPLY_DELAY_MINUTES` | Ixtiyoriy, standart: `5` — egasi yozishgan suhbatlarda uning javobini necha daqiqa kutish (`0` — darhol javob) |
| `MAX_MEDIA_MB` | Ixtiyoriy, standart: `14` — bitta javobda ko'riladigan video/rasmlarning jami hajmi (Gemini so'rovi 20 MB gacha) |
| `DOSTLAR` | Ixtiyoriy. Hazillashib so'kinishadigan do'stlarning Instagram username'lari, vergul bilan (`ali,vali`). Repozitoriy ochiq — faqat Render'da saqlang |
| `VIDEOGA_YOZMA` | Ixtiyoriy. Video/reels tashlasa bot javob bermaydigan odamlarning username'lari, vergul bilan. Faqat Render'da saqlang |
| `BILIM` | Ixtiyoriy. Shaxsiy ma'lumotlar uchun: bo'lsa, `bilim.md` o'rniga shu matn ishlatiladi (repozitoriy ochiq) |

## O'rnatish tartibi
1. Instagram akkaunt **Professional** (Business yoki Creator) bo'lsin: Instagram → Sozlamalar → Akkaunt turi.
   Shaxsiy akkaunt uchun **Creator** mos keladi. Diqqat: professional akkaunt yopiq (private) bo'la olmaydi.
2. Meta for Developers'da ilova yarating, foydalanish holati: **"Manage messaging & content on Instagram"**.
   Instagram akkauntingizni qo'shing va token yarating.
3. Render: Blueprints → shu repozitoriy → `instagram-ai-bot` xizmati. So'ralgan maxfiy qiymatlarni kiriting.
4. Meta'da webhook: Callback URL `https://<render-manzil>.onrender.com/webhook`, Verify token = Render'dagi `VERIFY_TOKEN`,
   `messages` maydoniga obuna bo'ling.
5. Boshqa akkauntdan Direct'ga yozib sinab ko'ring.

## Lokal ishga tushirish
```
cd instagram-bot
set PORT=3000 && npm start
```
Sog'lig'ini tekshirish: `http://localhost:3000/health` → `ok`.

## Cheklovlar
- Render bepul tarifda server uzoq jim tursa uxlaydi — birinchi javob ~1 daqiqa kechikishi mumkin.
- Gemini bepul tarifi kunlik so'rovlar soni bilan cheklangan. Video ko'p token sarflaydi (1 daqiqalik video ≈ 6–18 ming token).
- 14 MB dan katta video ko'rilmaydi — bot uni ocha olmaganini aytadi.
- Reels uchun Instagram ba'zan videoning o'zini emas, sahifa havolasini beradi. Bot sahifadan video havolasini
  (`og:video` yoki `video_url`) qidiradi; topolmasa — ocha olmaganini aytadi (logda `Media ochilmadi` chiqadi).
- Instagram guruh chatlardagi xabarlarni botga yubormaydi — bot faqat shaxsiy (1:1) suhbatlarda javob beradi.
- Suhbat tarixi xotirada saqlanadi; server qayta ishga tushsa, Instagram'dan tiklanadi (Conversations API).
  Tiklab bo'lmasa (logda `Suhbat tarixi tiklanmadi`), egasi qayta yozmaguncha bot o'sha odamga darhol javob beradi.
  Egasining uslubi va "video izohi berilgan"lar ro'yxati qayta ishga tushganda yangidan yig'iladi.
