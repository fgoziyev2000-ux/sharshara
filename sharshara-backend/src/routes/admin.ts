import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db.ts';
import { requirePermission } from '../auth.ts';
import { PERMISSIONS, ROLES } from '../domain.ts';
import { badRequest, conflict, notFound } from '../errors.ts';
import { phoneSchema, startOfToday } from '../util.ts';
import { publicUser } from './auth.ts';

const userCreateSchema = z.object({
  fullName: z.string().trim().min(3).max(80),
  phone: phoneSchema,
  email: z.string().trim().email().optional().or(z.literal('').transform(() => undefined)),
  role: z.enum(ROLES),
  branchId: z.string().nullable().optional(),
  password: z.string().min(8, 'Parol kamida 8 belgi bo‘lishi kerak').max(200),
  vehicle: z.string().trim().max(60).optional(),
});

const userUpdateSchema = userCreateSchema.partial().extend({ isActive: z.boolean().optional() });

export async function adminRoutes(app: FastifyInstance) {
  /** Boshqaruv paneli ko'rsatkichlari (bugun). */
  app.get('/api/admin/stats', { preHandler: requirePermission('reports.view') }, async (req) => {
    const { branchId } = z.object({ branchId: z.string().optional() }).parse(req.query);
    const scope = req.user.role === 'ADMIN' ? branchId : (req.user.branchId ?? branchId);
    const today = startOfToday();
    const yesterday = new Date(today.getTime() - 86_400_000);
    const where = (from: Date, to?: Date) => ({
      createdAt: { gte: from, ...(to ? { lt: to } : {}) },
      status: { not: 'CANCELLED' },
      ...(scope ? { branchId: scope } : {}),
    });

    const [orders, yOrders, branches] = await Promise.all([
      prisma.order.findMany({ where: where(today), include: { events: true } }),
      prisma.order.findMany({ where: where(yesterday, today), select: { total: true } }),
      prisma.branch.findMany({ where: scope ? { id: scope } : {} }),
    ]);

    const revenue = orders.reduce((s, o) => s + o.total, 0);
    const yRevenue = yOrders.reduce((s, o) => s + o.total, 0);
    const delivered = orders.filter((o) => o.status === 'DELIVERED');
    const durations = delivered
      .map((o) => {
        const end = o.events.find((e) => e.status === 'DELIVERED')?.createdAt;
        return end ? (end.getTime() - o.createdAt.getTime()) / 60_000 : null;
      })
      .filter((m): m is number => m !== null && m >= 0);

    const byHour = Array.from({ length: 13 }, (_, i) => i + 10).map((hour) => ({
      hour,
      revenue: orders.filter((o) => o.createdAt.getHours() === hour).reduce((s, o) => s + o.total, 0),
    }));

    return {
      revenue,
      revenueChangePct: yRevenue ? Math.round(((revenue - yRevenue) / yRevenue) * 1000) / 10 : null,
      orders: orders.length,
      delivered: delivered.length,
      inProgress: orders.filter((o) => ['RECEIVED', 'PREPARING', 'READY', 'IN_TRANSIT'].includes(o.status)).length,
      avgCheck: orders.length ? Math.round(revenue / orders.length) : 0,
      avgDeliveryMinutes: durations.length ? Math.round(durations.reduce((s, m) => s + m, 0) / durations.length) : null,
      byHour,
      byType: ['DELIVERY', 'DINE_IN', 'TAKEAWAY'].map((type) => ({ type, count: orders.filter((o) => o.type === type).length })),
      branches: branches.map((b) => {
        const bo = orders.filter((o) => o.branchId === b.id);
        const r = bo.reduce((s, o) => s + o.total, 0);
        return { id: b.id, name: b.name, orders: bo.length, revenue: r, goal: b.revenueGoal, goalPct: b.revenueGoal ? Math.round((r / b.revenueGoal) * 100) : null };
      }),
    };
  });

  // ---------- Xodimlar ----------
  app.get('/api/admin/users', { preHandler: requirePermission('staff.view') }, async (req) => {
    const q = z
      .object({ role: z.enum(ROLES).optional(), branchId: z.string().optional(), q: z.string().trim().max(60).optional() })
      .parse(req.query);
    const users = await prisma.user.findMany({
      where: {
        ...(q.role ? { role: q.role } : {}),
        ...(q.branchId ? { branchId: q.branchId } : {}),
        ...(q.q ? { OR: [{ fullName: { contains: q.q } }, { phone: { contains: q.q } }, { email: { contains: q.q } }] } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
    return users.map(publicUser);
  });

  app.post('/api/admin/users', { preHandler: requirePermission('staff.manage') }, async (req, reply) => {
    const body = userCreateSchema.parse(req.body);
    if (body.branchId && !(await prisma.branch.findUnique({ where: { id: body.branchId } }))) throw badRequest('BAD_BRANCH', 'Filial topilmadi');
    if (await prisma.user.findUnique({ where: { phone: body.phone } })) throw conflict('PHONE_TAKEN', 'Bu telefon raqami bilan xodim mavjud');
    const { password, ...data } = body;
    const user = await prisma.user.create({ data: { ...data, branchId: data.branchId ?? null, passwordHash: await bcrypt.hash(password, 10) } });
    reply.code(201);
    return publicUser(user);
  });

  app.patch('/api/admin/users/:id', { preHandler: requirePermission('staff.manage') }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const body = userUpdateSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) throw notFound('Xodim topilmadi');
    if (id === req.user.sub && (body.isActive === false || (body.role && body.role !== existing.role))) {
      throw conflict('SELF_LOCKOUT', 'O‘zingizning rolingizni o‘zgartira yoki hisobingizni o‘chira olmaysiz');
    }
    const { password, ...data } = body;
    const user = await prisma.user.update({
      where: { id },
      data: { ...data, ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}) },
    });
    return publicUser(user);
  });

  // ---------- Rollar va ruxsatlar matritsasi ----------
  app.get('/api/admin/roles', { preHandler: requirePermission('staff.view') }, async () => {
    const [rows, counts] = await Promise.all([
      prisma.rolePermission.findMany(),
      prisma.user.groupBy({ by: ['role'], _count: { _all: true }, where: { isActive: true } }),
    ]);
    return {
      permissions: PERMISSIONS,
      roles: ROLES.map((role) => ({
        role,
        users: counts.find((c) => c.role === role)?._count._all ?? 0,
        permissions: rows.filter((r) => r.role === role).map((r) => r.permission),
      })),
    };
  });

  app.put('/api/admin/roles/:role', { preHandler: requirePermission('roles.manage') }, async (req) => {
    const { role } = z.object({ role: z.enum(ROLES) }).parse(req.params);
    const { permissions } = z.object({ permissions: z.array(z.enum(PERMISSIONS)) }).parse(req.body);
    // Adminni tizimdan qulflab qo'ymaslik uchun
    if (role === 'ADMIN' && !permissions.includes('roles.manage')) {
      throw conflict('ADMIN_LOCKOUT', 'Admin rolidan "roles.manage" ruxsatini olib tashlab bo‘lmaydi');
    }
    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { role } }),
      prisma.rolePermission.createMany({ data: [...new Set(permissions)].map((permission) => ({ role, permission })) }),
    ]);
    return { role, permissions };
  });

  // ---------- Menyu boshqaruvi ----------
  app.patch('/api/admin/dishes/:id', { preHandler: requirePermission('menu.manage') }, async (req) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const body = z
      .object({ soldOut: z.boolean().optional(), isActive: z.boolean().optional(), prepMinutes: z.number().int().min(1).max(240).optional() })
      .parse(req.body);
    if (!(await prisma.dish.findUnique({ where: { id } }))) throw notFound('Taom topilmadi');
    return prisma.dish.update({ where: { id }, data: body });
  });

  app.patch('/api/admin/dishes/:dishId/portions/:portionId', { preHandler: requirePermission('menu.manage') }, async (req) => {
    const { dishId, portionId } = z.object({ dishId: z.string(), portionId: z.string() }).parse(req.params);
    const { price } = z.object({ price: z.number().int().min(0).max(10_000_000) }).parse(req.body);
    const opt = await prisma.dishOption.findUnique({ where: { portionDishId_id: { portionDishId: dishId, id: portionId } } });
    if (!opt) throw notFound('Porsiya topilmadi');
    return prisma.dishOption.update({ where: { pk: opt.pk }, data: { price } });
  });
}
