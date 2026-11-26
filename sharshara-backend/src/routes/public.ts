import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db.ts';
import { ORDER_TYPES, PAYMENT_METHODS } from '../domain.ts';
import { notFound } from '../errors.ts';
import { cartItemSchema, priceCart } from '../pricing.ts';
import { createOrder } from '../services/orders.ts';
import { phoneSchema } from '../util.ts';

const quoteSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  promoCode: z.string().trim().max(40).optional().nullable(),
  type: z.enum(ORDER_TYPES).default('DELIVERY'),
});

const orderSchema = quoteSchema.extend({
  branchId: z.string().min(1),
  customerName: z.string().trim().min(2).max(80),
  customerPhone: phoneSchema,
  address: z.string().trim().max(200).optional(),
  addressDetails: z.string().trim().max(200).optional(),
  courierNote: z.string().trim().max(300).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS),
});

/** Mijozga ko'rsatiladigan buyurtma (xodimlarning ichki ma'lumotisiz). */
function publicOrder(o: Awaited<ReturnType<typeof createOrder>>) {
  return {
    code: o.code,
    status: o.status,
    type: o.type,
    branch: o.branch,
    createdAt: o.createdAt,
    items: o.items.map(({ name, details, unitPrice, qty, note }) => ({ name, details, unitPrice, qty, note })),
    subtotal: o.subtotal,
    discount: o.discount,
    deliveryFee: o.deliveryFee,
    total: o.total,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    timeline: o.events.map((e) => ({ status: e.status, at: e.createdAt })),
    courier: o.courier ? { name: o.courier.fullName.split(' ')[0], phone: o.courier.phone, vehicle: o.courier.vehicle } : null,
  };
}

export async function publicRoutes(app: FastifyInstance) {
  app.get('/api/health', async () => ({ ok: true }));

  app.get('/api/branches', async () =>
    prisma.branch.findMany({ select: { id: true, name: true, address: true, deliveryEta: true, isOpen: true, headChef: true } }),
  );

  app.get('/api/menu', async () => {
    const [categories, dishes] = await Promise.all([
      prisma.category.findMany({ orderBy: { sort: 'asc' } }),
      prisma.dish.findMany({
        where: { isActive: true },
        orderBy: { sort: 'asc' },
        include: { portions: { orderBy: { sort: 'asc' } }, addons: { orderBy: { sort: 'asc' } } },
      }),
    ]);
    return {
      categories: categories.map(({ id, label }) => ({ id, label })),
      dishes: dishes.map((d) => ({
        id: d.id,
        name: d.name,
        short: d.short,
        description: d.description,
        category: d.categoryId,
        unit: d.unit,
        prepMinutes: d.prepMinutes,
        prepLabel: d.prepLabel ?? undefined,
        image: d.image,
        imageAlt: d.imageAlt,
        badge: d.badgeTone && d.badgeLabel ? { tone: d.badgeTone, label: d.badgeLabel } : undefined,
        soldOut: d.soldOut,
        spicy: d.spicy,
        diet: d.diet,
        portions: d.portions.map(({ id, label, price }) => ({ id, label, price })),
        addons: d.addons.map(({ id, label, price }) => ({ id, label, price })),
        defaultAddons: d.addons.filter((a) => a.defaultOn).map((a) => a.id),
      })),
    };
  });

  /** Savat narxini hisoblash (promokodni tekshirish ham shu yerda). */
  app.post('/api/orders/quote', async (req) => {
    const body = quoteSchema.parse(req.body);
    return priceCart(body.items, body.promoCode, body.type);
  });

  app.post('/api/orders', async (req, reply) => {
    const body = orderSchema.parse(req.body);
    const quote = await priceCart(body.items, body.promoCode, body.type);
    const order = await createOrder({ ...body, quote });
    reply.code(201);
    return publicOrder(order);
  });

  /** Buyurtmani kuzatish: raqam + telefon kerak (begona buyurtmani ko'rib bo'lmasin). */
  app.get('/api/orders/track/:code', async (req) => {
    const { code } = z.object({ code: z.string() }).parse(req.params);
    const { phone } = z.object({ phone: phoneSchema }).parse(req.query);
    const order = await prisma.order.findUnique({
      where: { code: code.toUpperCase() },
      include: {
        items: true,
        events: { orderBy: { createdAt: 'asc' } },
        courier: { select: { id: true, fullName: true, phone: true, vehicle: true } },
        branch: { select: { id: true, name: true } },
      },
    });
    if (!order || order.customerPhone !== phone) throw notFound('Buyurtma topilmadi');
    return publicOrder(order);
  });
}
