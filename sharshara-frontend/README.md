# SHARSHARA.UZ — Frontend

Stitch'dagi "Sharshara Culinary OS" dizaynidan qurilgan frontend: React 19 + TypeScript + Vite + Tailwind CSS v3 + React Router.

## Ishga tushirish

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
```

## Sahifalar

| Yo'l | Sahifa | Stitch ekrani |
| --- | --- | --- |
| `/` | Bosh sahifa | bosh_sahifa |
| `/menyu` | Menyu va taom tanlash | menyu_taom_tanlash |
| `/savat` | Savat va buyurtma kuzatuvi | savat_buyurtma_kuzatuvi |
| `/admin` | Admin boshqaruv paneli | admin_boshqaruv_paneli |
| `/admin/menejer` | Menejer / oshxona | menejer_oshxona_boshqaruvi |
| `/admin/xodimlar` | Foydalanuvchilar va rollar (+ yangi xodim modali, toastlar) | foydalanuvchilar…, yangi_xodim…, ruxsatlar_*_toast |
| `/admin/xodimlar/rollar` | Rol ruxsatlari matritsasi | rol_ruxsatlari_matritsasi_modal |
| `/kuryer` | Kuryer ish joyi | kuryer_ish_joyi (+ oflayn / aloqa tiklandi holatlari) |
| `/kuryer/yetkazildi` | Yetkazildi | yetkazib_berildi_muvaffaqiyat |

Tarmoq holatlarini sinash uchun admin yoki kuryer sahifasiga `?net=offline` yoki `?net=restored` qo'shing. Haqiqiy internet uzilishi ham avtomatik aniqlanadi.

## Tuzilma

```
src/
  layouts/        CustomerLayout, AdminLayout, CourierLayout + parts/ (header, sidebar, bottom nav)
  pages/          customer/, admin/, courier/
  components/     ui/ (Icon, Toast, Logo), customer/ (DishCard, PopularDishes), admin/ (AddStaffModal), tarmoq bannerlari
  data/           navigation.ts, dishes.ts (vaqtinchalik mock ma'lumotlar)
  state/          cart.tsx (savat konteksti), network.ts (online/offline hook)
```

Dizayn tokenlari (ranglar, shriftlar, radiuslar, oraliqlar) `tailwind.config.js` ichida, Stitch eksportidagi bilan bir xil.

## Keyingi qadamlar

- Backend: `../sharshara-backend` (README'sida ishga tushirish). Dev rejimida Vite `/api` ni `http://127.0.0.1:3000` ga proksi qiladi.
- API'ga ulangan: menyu, promokod, buyurtma berish va kuzatish; xodimlar kirishi (`/kirish`), admin paneli, oshxona doskasi, xodimlar va rollar, kuryer ilovasi.
- Rollar bo'yicha kirish: admin/menejer → `/admin`, oshpaz/ofitsiant → `/admin/menejer`, kuryer → `/kuryer`. Demo hisoblar backend README'sida.
- Hali statik / yo'q: savat sahifasining o'ng tomonidagi xarita namunasi, "Ofitsiant zali" va "Sifat & Testlar" bo'limlari, kuryerning Xarita/Daromad/Profil ekranlari (dizayni yo'q).
- Haqiqiy logotip kelganda `components/ui/Logo.tsx` ni almashtiring (Stitch'dagi logo havolasi ishlamaydi).
