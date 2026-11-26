# SHARSHARA.UZ — Backend (API)

Node.js + TypeScript, Fastify 5, Prisma 7, SQLite (keyin PostgreSQL), JWT, Zod.

## Ishga tushirish

```powershell
npm install
copy .env.example .env      # JWT_SECRET ni to'ldiring (kamida 32 belgi)
npx prisma migrate deploy   # bazani yaratadi
npm run db:seed             # filiallar, menyu, xodimlar, demo buyurtmalar
npm run dev                 # http://127.0.0.1:3000
npm test                    # integratsion testlar (alohida test.db da)
```

Frontend (`sharshara-frontend`) dev rejimida `/api` so'rovlarini avtomatik shu serverga proksi qiladi.

### Demo xodimlar (parol: `.env` dagi `SEED_PASSWORD`, standart `sharshara123`)

| Rol | Telefon |
| --- | --- |
| ADMIN | +998901112233 |
| MANAGER (Chilonzor) | +998935554433 |
| WAITER (Mirobod) | +998977890011 |
| COOK (Chilonzor) | +998901234500 |
| COURIER (Chilonzor, smenada) | +998901234567 |

Bular faqat lokal ishlab chiqish uchun. Serverga chiqishdan oldin parollarni almashtiring.

## API

**Ochiq (mijoz)**

| Metod | Yo'l | Tavsif |
| --- | --- | --- |
| GET | `/api/health` | Holat |
| GET | `/api/branches` | Filiallar |
| GET | `/api/menu` | Toifalar va taomlar (porsiya, qo'shimchalar) |
| POST | `/api/orders/quote` | Savat narxi + promokod tekshiruvi |
| POST | `/api/orders` | Buyurtma berish (narxni server hisoblaydi) |
| GET | `/api/orders/track/:code?phone=` | Buyurtmani kuzatish (raqam + telefon) |

**Xodimlar** (`Authorization: Bearer <token>`)

| Metod | Yo'l | Ruxsat |
| --- | --- | --- |
| POST | `/api/auth/login` | — (telefon + parol) |
| GET | `/api/auth/me` | har qanday xodim |
| GET | `/api/staff/orders?status=&branchId=&q=&page=` | `orders.view` |
| GET | `/api/staff/orders/:id` | `orders.view` |
| PATCH | `/api/staff/orders/:id/status` | holatga qarab (`src/domain.ts` → `TRANSITIONS`) |
| PATCH | `/api/staff/orders/:id/courier` | `orders.manage` |
| GET | `/api/staff/couriers` | `orders.manage` |
| PATCH | `/api/staff/branches/:id` (`isOpen`) | `orders.manage` |
| GET | `/api/courier/orders/:id` | `delivery.handle` (faqat o'ziga biriktirilgan) |
| GET | `/api/courier/dashboard` | `delivery.handle` |
| PATCH | `/api/courier/shift` | `delivery.handle` |
| POST | `/api/courier/orders/:id/accept` · `/pickup` · `/deliver` | `delivery.handle` |
| GET | `/api/admin/stats` | `reports.view` |
| GET · POST · PATCH | `/api/admin/users` | `staff.view` / `staff.manage` |
| GET · PUT | `/api/admin/roles/:role` | `staff.view` / `roles.manage` |
| PATCH | `/api/admin/dishes/:id`, `/api/admin/dishes/:id/portions/:pid` | `menu.manage` |

Admin bo'lmagan xodimlar faqat o'z filiali buyurtmalarini ko'radi.

## Buyurtma holatlari

`RECEIVED → PREPARING → READY → IN_TRANSIT → DELIVERED`, bekor qilish: `CANCELLED`.
Har bir o'tish `OrderEvent` jadvaliga yoziladi (kuzatuv vaqt chizig'i).

## PostgreSQL'ga o'tish

1. `prisma/schema.prisma` da `provider = "postgresql"`.
2. `src/db.ts` da `@prisma/adapter-libsql` o'rniga `@prisma/adapter-pg`.
3. `.env` da `DATABASE_URL="postgresql://..."`, keyin `npx prisma migrate dev`.

## Hali qilinmagan

- Click / Payme / Uzum to'lov integratsiyasi (merchant kalitlari kerak). Hozir onlayn to'lovli buyurtmalar `PENDING` bo'lib qoladi.
- Mijozlar uchun SMS (OTP) orqali kirish.
- Real vaqt yangilanishlari (WebSocket/SSE). Frontend hozir 15 soniyada so'rov yuboradi.
- So'rovlar chastotasini cheklash (rate limit) va prod uchun log/monitoring.
