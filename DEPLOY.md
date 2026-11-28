# Saytni internetga chiqarish va Google'ga qo'shish

Tuzilma: **Vercel** (frontend, `https://sharsharachoyxonasi.vercel.app`) → `/api` so'rovlarini **Render**'dagi backendga uzatadi → backend **Turso** bazasida ishlaydi. Uchalasining bepul tarifi yetadi.

> Maxfiy qiymatlarni (token, parol) faqat o'sha xizmatning o'z panelida kiriting — chatga yoki kodga yozmang.

## 1. Turso — ma'lumotlar bazasi

1. https://turso.tech → **Sign up with GitHub**.
2. **Create Database** → nomi `sharshara`, region: **Frankfurt (fra)**.
3. Baza sahifasida **Connect** → ikkita qiymatni nusxalang:
   - **Database URL**: `libsql://sharshara-<login>.turso.io`
   - **Token** (Generate token → *Read & Write*, muddati: *Never*)

## 2. Render — backend

1. https://render.com → **Sign in with GitHub**.
2. **New → Blueprint** → `fgoziyev2000-ux/sharshara` repozitoriysini tanlang. Render `render.yaml`ni o'qiydi.
3. So'raladigan qiymatlar:

| Kalit | Qiymat |
| --- | --- |
| `DATABASE_URL` | Turso'dagi Database URL |
| `DATABASE_AUTH_TOKEN` | Turso tokeni |
| `CORS_ORIGIN` | `https://sharsharachoyxonasi.vercel.app` (Vercel bergan manzil) |
| `ADMIN_PHONE` | Admin telefoni, masalan `998901234567` |
| `ADMIN_NAME` | Admin ismi |
| `SEED_PASSWORD` | Admin paroli (kamida 10 belgi) |

4. **Apply**. Birinchi ishga tushishda jadvallar yaratiladi, filiallar, menyu va bitta admin qo'shiladi.
5. Tekshirish: `https://sharsharachoyxonasi-api.onrender.com/api/health` → `{"ok":true}`.

> Bepul tarifda server 15 daqiqa so'rovsiz qolsa uxlaydi; birinchi so'rov ~50 soniya kutadi. Doimiy ishlashi uchun Starter tarif (~7$/oy).
>
> Agar Render boshqa manzil bersa (masalan `sharsharachoyxonasi-api-xyz.onrender.com`), `sharshara-frontend/vercel.json` dagi manzilni almashtiring.

## 3. Vercel — frontend

1. https://vercel.com → **Continue with GitHub**.
2. **Add New → Project** → `sharshara` repozitoriysi → **Import**.
3. **Root Directory**: `sharshara-frontend`. Qolganini o'zgartirmang → **Deploy**.
4. Loyiha nomi `sharsharachoyxonasi` bo'lsa, manzil `https://sharsharachoyxonasi.vercel.app` bo'ladi.

`robots.txt`, `sitemap.xml` va canonical manzillar build paytida avtomatik shu manzil bilan yaratiladi.

## 4. Google Search Console

1. https://search.google.com/search-console → **Add property** → **URL prefix** → `https://sharsharachoyxonasi.vercel.app/`.
2. Tasdiqlash usuli: **HTML tag**. Google bergan `content="..."` qiymatini `sharshara-frontend/index.html` ga qo'shish kerak:
   `<meta name="google-site-verification" content="..." />` — keyin commit/push, Vercel o'zi yangilaydi → **Verify**.
3. **Sitemaps** → `sitemap.xml` → **Submit**.
4. **URL inspection** → bosh sahifa va `/menyu` → **Request indexing**.

Google odatda bir necha kundan 2 haftagacha vaqt ichida sahifalarni qidiruvga qo'shadi.

## Google'ga chiqishdan oldin tekshiring

Dizayndan kelgan ba'zi matnlar namunaviy — real ma'lumot bilan almashtiring:

- Bosh sahifadagi **“4.9 ★ / 12,400+ sharhlar”** va **“35 daqiqa”** statistikasi.
- Telefon **+998 71 200 44 88**, filial manzillari, bosh oshpaz ismlari.
- Taom rasmlari Stitch serveridan yuklanmoqda (`lh3.googleusercontent.com`) — o'z rasmlaringizni `public/` ga qo'ygan ma'qul.
