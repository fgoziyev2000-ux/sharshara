import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db.ts';
import { requirePermission } from '../auth.ts';
import { conflict, notFound } from '../errors.ts';
import { changeStatus, orderInclude } from '../services/orders.ts';
import { startOfToday } from '../util.ts';

/** Kuryer ilovasi API'si. */
export async function courierRoutes(app: FastifyInstance) {
  const guard = { preHandler: requirePermission('delivery.handle') };

  /** Joriy topshiriq, navbat, yangi takliflar va bugungi statistika. */
  app.get('/api/courier/dashboard', guard, async (req) => {
    const me = await prisma.user.findUniqueOrThrow({ where: { id: req.user.sub } });
    const [mine, offers, deliveredToday] = await Promise.all([
      prisma.order.findMany({
        where: { courierId: me.id, status: { in: ['READY', 'IN_TRANSIT', 'PREPARING', 'RECEIVED'] } },
        include: orderInclude,
        orderBy: { createdAt: 'asc' },
      }),
      me.onShift
        ? prisma.order.findMany({
            where: { courierId: null, type: 'DELIVERY', status: { in: ['PREPARING', 'READY'] }, ...(me.branchId ? { branchId: me.branchId } : {}) },
            include: orderInclude,
            orderBy: { createdAt: 'asc' },
            take: 5,
          })
        : Promise.resolve([]),
      prisma.order.findMany({
        where: { courierId: me.id, status: 'DELIVERED', updatedAt: { gte: startOfToday() } },
        select: { deliveryFee: true },
      }),
    ]);
    return {
      courier: { id: me.id, fullName: me.fullName, onShift: me.onShift, vehicle: me.vehicle, branchId: me.branchId },
      active: mine.find((o) => o.status === 'IN_TRANSIT') ?? null,
      queue: mine.filter((o) => o.status !== 'IN_TRANSIT'),
      offers,
      today: { delivered: deliveredToday.length, earnings: deliveredToday.reduce((s, o) => s + o.deliveryFee, 0) },
    };
  });

  app.patch('/api/courier/shift', guard, async (req) => {
    const { onShift } = z.object({ onShift: z.boolean() }).parse(req.body);
    const u = await prisma.user.update({ where: { id: req.user.sub }, data: { onShift } });
    return { onShift: u.onShift };
  });

  /** Taklifni qabul qilish — bir vaqtda ikki kuryer olmasligi uchun shartli yangilash. */
  app.post('/api/courier/orders/:id/accept', guard, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const me = await prisma.user.findUniqueOrThrow({ where: { id: req.user.sub } });
    if (!me.onShift) throw conflict('OFF_SHIFT', 'Avval smenani yoqing');
    const res = await prisma.order.updateMany({
      where: { id, courierId: null, type: 'DELIVERY', status: { in: ['PREPARING', 'READY'] }, ...(me.branchId ? { branchId: me.branchId } : {}) },
      data: { courierId: me.id },
    });
    if (res.count === 0) throw conflict('OFFER_TAKEN', 'Taklif boshqa kuryerga o‘tib bo‘ldi');
    return prisma.order.findUniqueOrThrow({ where: { id }, include: orderInclude });
  });

  /** Kuryerga biriktirilgan bitta buyurtma (masalan, "Yetkazildi" ekrani uchun). */
  app.get('/api/courier/orders/:id', guard, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
    if (!order || order.courierId !== req.user.sub) throw notFound('Buyurtma topilmadi');
    return order;
  });

  /** Filialdan olib ketdim (READY -> IN_TRANSIT). */
  app.post('/api/courier/orders/:id/pickup', guard, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    return changeStatus(id, 'IN_TRANSIT', req.user);
  });

  /** Mijozga topshirdim (IN_TRANSIT -> DELIVERED). */
  app.post('/api/courier/orders/:id/deliver', guard, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw notFound('Buyurtma topilmadi');
    return changeStatus(id, 'DELIVERED', req.user);
  });
}
