/**
 * API integratsion testlari. Alohida test bazasida ishlaydi (test/setup.ts).
 * Ishga tushirish: npm test
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.ts';
import { prisma } from '../src/db.ts';

let app: FastifyInstance;

const login = async (phone: string) => {
  const res = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { phone, password: 'sharshara123' } });
  expect(res.statusCode).toBe(200);
  return { authorization: `Bearer ${res.json().token}` };
};

const ADMIN = '+998901112233';
const MANAGER = '+998935554433';
const COOK = '+998901234500';
const COURIER = '+998901234567';

beforeAll(async () => {
  app = await buildApp();
});
afterAll(async () => {
  await app.close();
  await prisma.$disconnect();
});

describe('ommaviy API', () => {
  it('menyuni qaytaradi', async () => {
    const res = await app.inject('/api/menu');
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.categories.length).toBeGreaterThan(0);
    const osh = body.dishes.find((d: { id: string }) => d.id === 'qazili-osh');
    expect(osh.portions[0]).toMatchObject({ id: 'standart', price: 62000 });
    expect(osh.defaultAddons).toEqual(['qazi', 'achchiq-chuchuk']);
  });

  it('narxni serverda hisoblaydi va promokodni qo‘llaydi', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/orders/quote',
      payload: {
        items: [
          { dishId: 'qazili-osh', portionId: 'standart', addonIds: ['qazi', 'achchiq-chuchuk'], qty: 1 },
          { dishId: 'gijduvon-somsa', qty: 2 },
        ],
        promoCode: 'sharshara2024',
      },
    });
    expect(res.statusCode).toBe(200);
    // 62 000 + 12 000 + 9 000 = 83 000; somsa 2 x 16 000 = 32 000
    expect(res.json()).toMatchObject({ subtotal: 115000, discount: 15000, deliveryFee: 10000, total: 110000 });
  });

  it('noto‘g‘ri promokod, tugagan taom va noto‘g‘ri qo‘shimchani rad etadi', async () => {
    const bad = (payload: object) => app.inject({ method: 'POST', url: '/api/orders/quote', payload });
    expect((await bad({ items: [{ dishId: 'gijduvon-somsa', qty: 1 }], promoCode: 'YOQ' })).json().error).toBe('BAD_PROMO');
    expect((await bad({ items: [{ dishId: 'qozon-kabob', qty: 1 }] })).json().error).toBe('DISH_SOLD_OUT');
    expect((await bad({ items: [{ dishId: 'gijduvon-somsa', addonIds: ['qazi'], qty: 1 }] })).json().error).toBe('BAD_ADDON');
    expect((await bad({ items: [] })).statusCode).toBe(400);
  });
});

describe('buyurtmaning to‘liq hayot sikli', () => {
  let orderId: string;
  let code: string;

  it('mijoz buyurtma beradi (narxni mijoz emas, server belgilaydi)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/orders',
      payload: {
        branchId: 'chilonzor',
        customerName: 'Test Mijoz',
        customerPhone: '+998 90 555-44-33',
        address: 'Chilonzor 9-mavze, 14-uy',
        paymentMethod: 'CASH',
        items: [{ dishId: 'gijduvon-somsa', qty: 3, unitPrice: 1 }],
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.code).toMatch(/^SH-\d+$/);
    expect(body.total).toBe(3 * 16000 + 10000);
    expect(body.status).toBe('RECEIVED');
    code = body.code;
    orderId = (await prisma.order.findUniqueOrThrow({ where: { code } })).id;
  });

  it('kuzatuv faqat to‘g‘ri telefon bilan ochiladi', async () => {
    expect((await app.inject(`/api/orders/track/${code}?phone=998905554433`)).statusCode).toBe(200);
    expect((await app.inject(`/api/orders/track/${code}?phone=998900000000`)).statusCode).toBe(404);
  });

  it('autentifikatsiyasiz xodim API yopiq', async () => {
    expect((await app.inject('/api/staff/orders')).statusCode).toBe(401);
  });

  it('kuryer kuryer bo‘lmagan amallarni bajara olmaydi', async () => {
    const h = await login(COURIER);
    expect((await app.inject({ url: '/api/staff/orders', headers: h })).statusCode).toBe(403);
    expect((await app.inject({ url: '/api/admin/users', headers: h })).statusCode).toBe(403);
  });

  it('oshpaz: RECEIVED -> PREPARING -> READY; noto‘g‘ri o‘tish rad etiladi', async () => {
    const h = await login(COOK);
    const patch = (status: string) =>
      app.inject({ method: 'PATCH', url: `/api/staff/orders/${orderId}/status`, headers: h, payload: { status } });
    expect((await patch('DELIVERED')).statusCode).toBe(409);
    expect((await patch('PREPARING')).json().status).toBe('PREPARING');
    expect((await patch('READY')).json().status).toBe('READY');
    // Oshpazda bekor qilish ruxsati yo'q
    expect((await patch('CANCELLED')).statusCode).toBe(403);
  });

  it('kuryer taklifni qabul qiladi, olib ketadi va topshiradi', async () => {
    const h = await login(COURIER);
    const dash = (await app.inject({ url: '/api/courier/dashboard', headers: h })).json();
    expect(dash.offers.some((o: { id: string }) => o.id === orderId)).toBe(true);

    expect((await app.inject({ method: 'POST', url: `/api/courier/orders/${orderId}/accept`, headers: h })).statusCode).toBe(200);
    // Ikkinchi marta qabul qilib bo'lmaydi
    expect((await app.inject({ method: 'POST', url: `/api/courier/orders/${orderId}/accept`, headers: h })).json().error).toBe('OFFER_TAKEN');

    expect((await app.inject({ method: 'POST', url: `/api/courier/orders/${orderId}/pickup`, headers: h })).json().status).toBe('IN_TRANSIT');
    const done = (await app.inject({ method: 'POST', url: `/api/courier/orders/${orderId}/deliver`, headers: h })).json();
    expect(done.status).toBe('DELIVERED');
    expect(done.paymentStatus).toBe('PAID'); // naqd to'lov topshirishda yig'iladi
    expect((await app.inject({ url: `/api/courier/orders/${orderId}`, headers: h })).json().status).toBe('DELIVERED');
  });

  it('kuryer boshqa kuryerning buyurtmasini ko‘ra olmaydi', async () => {
    const other = await prisma.order.findFirstOrThrow({ where: { courier: { phone: { not: COURIER } } } });
    const h = await login(COURIER);
    expect((await app.inject({ url: `/api/courier/orders/${other.id}`, headers: h })).statusCode).toBe(404);
  });

  it('kuzatuvda vaqt chizig‘i to‘liq', async () => {
    const t = (await app.inject(`/api/orders/track/${code}?phone=+998905554433`)).json();
    expect(t.timeline.map((e: { status: string }) => e.status)).toEqual(['RECEIVED', 'PREPARING', 'READY', 'IN_TRANSIT', 'DELIVERED']);
    expect(t.courier.name).toBe('Dilshod');
  });
});

describe('admin', () => {
  it('statistika qaytaradi', async () => {
    const h = await login(ADMIN);
    const s = (await app.inject({ url: '/api/admin/stats', headers: h })).json();
    expect(s.orders).toBeGreaterThan(0);
    expect(s.byHour).toHaveLength(13);
    expect(s.branches.length).toBe(3);
  });

  it('xodim qo‘shadi; takroriy telefon rad etiladi; yangi xodim kira oladi', async () => {
    const h = await login(ADMIN);
    const payload = { fullName: 'Yangi Oshpaz', phone: '+998931112200', role: 'COOK', branchId: 'mirobod', password: 'parol12345' };
    const res = await app.inject({ method: 'POST', url: '/api/admin/users', headers: h, payload });
    expect(res.statusCode).toBe(201);
    expect(res.json()).not.toHaveProperty('passwordHash');
    expect((await app.inject({ method: 'POST', url: '/api/admin/users', headers: h, payload })).json().error).toBe('PHONE_TAKEN');
    const l = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { phone: '931112200', password: 'parol12345' } });
    expect(l.statusCode).toBe(200);
  });

  it('menejer xodim qo‘sha olmaydi, lekin ro‘yxatni ko‘radi', async () => {
    const h = await login(MANAGER);
    expect((await app.inject({ url: '/api/admin/users', headers: h })).statusCode).toBe(200);
    const res = await app.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: h,
      payload: { fullName: 'X Y Z', phone: '+998931112299', role: 'ADMIN', password: 'parol12345' },
    });
    expect(res.statusCode).toBe(403);
  });

  it('ruxsat matritsasini o‘zgartiradi va adminni qulflashga yo‘l qo‘ymaydi', async () => {
    const h = await login(ADMIN);
    const put = (role: string, permissions: string[]) =>
      app.inject({ method: 'PUT', url: `/api/admin/roles/${role}`, headers: h, payload: { permissions } });
    expect((await put('ADMIN', ['orders.view'])).json().error).toBe('ADMIN_LOCKOUT');
    expect((await put('WAITER', ['orders.view'])).statusCode).toBe(200);
    const roles = (await app.inject({ url: '/api/admin/roles', headers: h })).json();
    expect(roles.roles.find((r: { role: string }) => r.role === 'WAITER').permissions).toEqual(['orders.view']);
  });

  it('menejer o‘z filialini to‘xtatadi (buyurtma qabul qilinmaydi), boshqa filialga tegolmaydi', async () => {
    const h = await login(MANAGER);
    const patch = (id: string, isOpen: boolean) => app.inject({ method: 'PATCH', url: `/api/staff/branches/${id}`, headers: h, payload: { isOpen } });
    expect((await patch('yunusobod', false)).statusCode).toBe(403);
    expect((await patch('chilonzor', false)).json().isOpen).toBe(false);
    const order = await app.inject({
      method: 'POST',
      url: '/api/orders',
      payload: { branchId: 'chilonzor', customerName: 'Test', customerPhone: '+998905554433', address: 'X', paymentMethod: 'CASH', items: [{ dishId: 'gijduvon-somsa', qty: 1 }] },
    });
    expect(order.json().error).toBe('BRANCH_CLOSED');
    expect((await patch('chilonzor', true)).json().isOpen).toBe(true);
  });

  it('noto‘g‘ri parol bilan kirib bo‘lmaydi', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { phone: ADMIN, password: 'xato' } });
    expect(res.statusCode).toBe(401);
  });
});
