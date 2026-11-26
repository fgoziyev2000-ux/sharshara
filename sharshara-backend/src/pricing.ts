import { z } from 'zod';
import { prisma } from './db.ts';
import { DELIVERY_FEE } from './domain.ts';
import { badRequest } from './errors.ts';

export const cartItemSchema = z.object({
  dishId: z.string().min(1),
  portionId: z.string().min(1).optional(),
  addonIds: z.array(z.string()).max(20).default([]),
  qty: z.number().int().min(1).max(50),
  note: z.string().trim().max(300).optional(),
});
export type CartItemInput = z.infer<typeof cartItemSchema>;

export type PricedItem = {
  dishId: string;
  name: string;
  details: string;
  portionId: string;
  addonIds: string;
  unitPrice: number;
  qty: number;
  note?: string;
};

/**
 * Narxlarni faqat server hisoblaydi: mijoz yuborgan narxga ishonilmaydi.
 * Mavjud bo'lmagan / tugagan taom yoki noto'g'ri porsiya bo'lsa 400 qaytaradi.
 */
export async function priceCart(items: CartItemInput[], promoCode?: string | null, type = 'DELIVERY') {
  if (items.length === 0) throw badRequest('EMPTY_CART', 'Savat bo‘sh');

  const dishes = await prisma.dish.findMany({
    where: { id: { in: [...new Set(items.map((i) => i.dishId))] } },
    include: { portions: { orderBy: { sort: 'asc' } }, addons: { orderBy: { sort: 'asc' } } },
  });

  const priced: PricedItem[] = items.map((item) => {
    const dish = dishes.find((d) => d.id === item.dishId);
    if (!dish || !dish.isActive) throw badRequest('DISH_NOT_FOUND', `Taom topilmadi: ${item.dishId}`);
    if (dish.soldOut) throw badRequest('DISH_SOLD_OUT', `${dish.name} hozir mavjud emas`);
    const portion = item.portionId ? dish.portions.find((p) => p.id === item.portionId) : dish.portions[0];
    if (!portion) throw badRequest('BAD_PORTION', `${dish.name}: porsiya noto‘g‘ri`);
    const addonIds = [...new Set(item.addonIds)].sort();
    const addons = addonIds.map((id) => {
      const a = dish.addons.find((x) => x.id === id);
      if (!a) throw badRequest('BAD_ADDON', `${dish.name}: qo‘shimcha noto‘g‘ri (${id})`);
      return a;
    });
    return {
      dishId: dish.id,
      name: dish.name,
      details: [portion.label, addons.length ? `+ ${addons.map((a) => a.label).join(', ')}` : ''].filter(Boolean).join(' • '),
      portionId: portion.id,
      addonIds: addonIds.join(','),
      unitPrice: portion.price + addons.reduce((s, a) => s + a.price, 0),
      qty: item.qty,
      note: item.note || undefined,
    };
  });

  const subtotal = priced.reduce((s, i) => s + i.unitPrice * i.qty, 0);

  let promo: { code: string; discount: number } | null = null;
  if (promoCode) {
    const code = promoCode.trim().toUpperCase();
    const row = await prisma.promo.findUnique({ where: { code } });
    if (!row || !row.isActive || (row.expiresAt && row.expiresAt < new Date())) {
      throw badRequest('BAD_PROMO', 'Bunday promokod topilmadi yoki muddati tugagan');
    }
    promo = { code, discount: Math.min(row.discount, subtotal) };
  }

  const discount = promo?.discount ?? 0;
  const deliveryFee = type === 'DELIVERY' ? DELIVERY_FEE : 0;
  return { items: priced, subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee, promo };
}
