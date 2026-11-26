import { prisma } from '../db.ts';
import { TRANSITIONS, type OrderStatus } from '../domain.ts';
import { badRequest, conflict, forbidden, notFound } from '../errors.ts';
import { hasPermission, type AuthUser } from '../auth.ts';
import type { PricedItem } from '../pricing.ts';

export const orderInclude = {
  items: true,
  events: { orderBy: { createdAt: 'asc' as const } },
  courier: { select: { id: true, fullName: true, phone: true, vehicle: true } },
  branch: { select: { id: true, name: true } },
};

/** Keyingi buyurtma raqami: SH-4830, SH-4831 ... */
async function nextCode() {
  // Kodlar soni kam bo'lgani uchun oddiy hisob. Katta hajmda alohida ketma-ketlik (sequence) jadvali kerak.
  const all = await prisma.order.findMany({ select: { code: true } });
  const max = all.reduce((m, o) => Math.max(m, Number(o.code.replace(/\D/g, '')) || 0), 4800);
  return `SH-${max + 1}`;
}

type CreateInput = {
  branchId: string;
  type: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  addressDetails?: string;
  courierNote?: string;
  paymentMethod: string;
  quote: { items: PricedItem[]; subtotal: number; discount: number; deliveryFee: number; total: number; promo: { code: string } | null };
};

export async function createOrder(input: CreateInput) {
  const branch = await prisma.branch.findUnique({ where: { id: input.branchId } });
  if (!branch) throw badRequest('BAD_BRANCH', 'Filial topilmadi');
  if (!branch.isOpen) throw conflict('BRANCH_CLOSED', `${branch.name} hozir yopiq`);
  if (input.type === 'DELIVERY' && !input.address) throw badRequest('ADDRESS_REQUIRED', 'Yetkazib berish manzili kiritilmagan');

  // Raqam bir vaqtda band bo'lib qolsa (unique), qayta urinamiz.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = await nextCode();
    try {
      return await prisma.order.create({
        data: {
          code,
          branchId: input.branchId,
          type: input.type,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          address: input.address,
          addressDetails: input.addressDetails,
          courierNote: input.courierNote,
          paymentMethod: input.paymentMethod,
          // Onlayn to'lov integratsiyasi (Click/Payme/Uzum) ulanmaguncha hamma buyurtma PENDING.
          paymentStatus: 'PENDING',
          promoCode: input.quote.promo?.code,
          subtotal: input.quote.subtotal,
          discount: input.quote.discount,
          deliveryFee: input.quote.deliveryFee,
          total: input.quote.total,
          items: { create: input.quote.items },
          events: { create: [{ status: 'RECEIVED' }] },
        },
        include: orderInclude,
      });
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002' && attempt < 4) continue;
      throw e;
    }
  }
  throw conflict('CODE_CONFLICT', 'Buyurtma raqamini yaratib bo‘lmadi, qayta urining');
}

/** Holat o'zgarishi: o'tish qoidasi + rol ruxsati + filial chegarasi tekshiriladi. */
export async function changeStatus(orderId: string, to: OrderStatus, actor: AuthUser) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw notFound('Buyurtma topilmadi');
  assertBranchAccess(order.branchId, actor);

  const needed = TRANSITIONS[order.status as OrderStatus]?.[to];
  if (!needed) throw conflict('BAD_TRANSITION', `${order.status} holatidan ${to} holatiga o‘tib bo‘lmaydi`);
  if (!(await hasPermission(actor.role, needed))) throw forbidden();
  if (to === 'IN_TRANSIT' && order.type === 'DELIVERY' && !order.courierId) {
    throw conflict('NO_COURIER', 'Avval kuryer biriktiring');
  }
  if (actor.role === 'COURIER' && order.courierId !== actor.sub) throw forbidden('Bu buyurtma sizga biriktirilmagan');

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: to,
      // Naqd to'lov yetkazilganda yig'ib olinadi
      ...(to === 'DELIVERED' && order.paymentMethod === 'CASH' ? { paymentStatus: 'PAID' } : {}),
      events: { create: { status: to, actorId: actor.sub } },
    },
    include: orderInclude,
  });
}

/** Admin barcha filiallarni ko'radi; boshqalar faqat o'z filialini. */
export function assertBranchAccess(branchId: string, actor: AuthUser) {
  if (actor.role !== 'ADMIN' && actor.branchId && actor.branchId !== branchId) {
    throw forbidden('Boshqa filial buyurtmasi');
  }
}
