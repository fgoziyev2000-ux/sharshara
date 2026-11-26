import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db.ts';
import { requirePermission } from '../auth.ts';
import { ORDER_STATUSES } from '../domain.ts';
import { badRequest, conflict, notFound } from '../errors.ts';
import { assertBranchAccess, changeStatus, orderInclude } from '../services/orders.ts';

const listQuery = z.object({
  status: z
    .string()
    .optional()
    .transform((s) => (s ? s.split(',') : undefined))
    .pipe(z.array(z.enum(ORDER_STATUSES)).optional()),
  branchId: z.string().optional(),
  q: z.string().trim().max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

/** Xodimlar uchun buyurtmalar: menejer, oshpaz, ofitsiant, admin. */
export async function staffRoutes(app: FastifyInstance) {
  app.get('/api/staff/orders', { preHandler: requirePermission('orders.view') }, async (req) => {
    const q = listQuery.parse(req.query);
    // Admin bo'lmaganlar faqat o'z filialini ko'radi
    const branchId = req.user.role === 'ADMIN' ? q.branchId : (req.user.branchId ?? q.branchId);
    const where = {
      ...(q.status ? { status: { in: q.status } } : {}),
      ...(branchId ? { branchId } : {}),
      ...(q.q ? { OR: [{ code: { contains: q.q.toUpperCase() } }, { customerName: { contains: q.q } }, { customerPhone: { contains: q.q } }] } : {}),
    };
    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
    ]);
    return { total, page: q.page, pageSize: q.pageSize, orders };
  });

  app.get('/api/staff/orders/:id', { preHandler: requirePermission('orders.view') }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
    if (!order) throw notFound('Buyurtma topilmadi');
    assertBranchAccess(order.branchId, req.user);
    return order;
  });

  /** Holatni o'zgartirish. Ruxsat holatga qarab domain.ts dagi TRANSITIONS orqali tekshiriladi. */
  app.patch('/api/staff/orders/:id/status', { preHandler: requirePermission('orders.view') }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const { status } = z.object({ status: z.enum(ORDER_STATUSES) }).parse(req.body);
    return changeStatus(id, status, req.user);
  });

  app.patch('/api/staff/orders/:id/courier', { preHandler: requirePermission('orders.manage') }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const { courierId } = z.object({ courierId: z.string().nullable() }).parse(req.body);
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw notFound('Buyurtma topilmadi');
    assertBranchAccess(order.branchId, req.user);
    if (['IN_TRANSIT', 'DELIVERED', 'CANCELLED'].includes(order.status)) {
      throw conflict('ORDER_LOCKED', 'Bu holatdagi buyurtmaning kuryerini o‘zgartirib bo‘lmaydi');
    }
    if (courierId) {
      const courier = await prisma.user.findUnique({ where: { id: courierId } });
      if (!courier || courier.role !== 'COURIER' || !courier.isActive) throw badRequest('BAD_COURIER', 'Kuryer topilmadi');
    }
    return prisma.order.update({ where: { id }, data: { courierId }, include: orderInclude });
  });

  /** Filialni vaqtincha to'xtatish / qayta ochish (yangi buyurtmalar qabul qilinmaydi). */
  app.patch('/api/staff/branches/:id', { preHandler: requirePermission('orders.manage') }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const { isOpen } = z.object({ isOpen: z.boolean() }).parse(req.body);
    if (!(await prisma.branch.findUnique({ where: { id } }))) throw notFound('Filial topilmadi');
    assertBranchAccess(id, req.user);
    return prisma.branch.update({ where: { id }, data: { isOpen }, select: { id: true, name: true, isOpen: true } });
  });

  /** Biriktirish uchun kuryerlar ro'yxati. */
  app.get('/api/staff/couriers', { preHandler: requirePermission('orders.manage') }, async (req) => {
    const branchId = req.user.role === 'ADMIN' ? undefined : (req.user.branchId ?? undefined);
    return prisma.user.findMany({
      where: { role: 'COURIER', isActive: true, ...(branchId ? { branchId } : {}) },
      select: { id: true, fullName: true, phone: true, onShift: true, vehicle: true, branchId: true },
      orderBy: { fullName: 'asc' },
    });
  });
}
