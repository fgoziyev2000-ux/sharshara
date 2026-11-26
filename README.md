# SHARSHARA.UZ — Restoran operatsion tizimi

Milliy taomlar restorani uchun mijoz sayti, admin/oshxona paneli va kuryer ilovasi.

| Papka | Tavsif |
| --- | --- |
| [`sharshara-frontend`](sharshara-frontend) | React 19 + TypeScript + Vite + Tailwind CSS |
| [`sharshara-backend`](sharshara-backend) | Node.js + Fastify + Prisma (SQLite → PostgreSQL) |

## Tez boshlash

```powershell
# 1-terminal: backend
cd sharshara-backend
npm install
copy .env.example .env   # JWT_SECRET ni to'ldiring
npx prisma migrate deploy
npm run db:seed
npm run dev

# 2-terminal: frontend
cd sharshara-frontend
npm install
npm run dev              # http://localhost:5173
```

Batafsil: har bir papkaning README fayli.
