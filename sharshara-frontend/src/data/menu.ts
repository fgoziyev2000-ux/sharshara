/** Menyu tiplari va yordamchilar. Katalogning o'zi backenddan (/api/menu) keladi. */

export type MenuCategoryId = 'osh' | 'tandir' | 'kabob' | 'suyuq' | 'salat' | 'ichimlik';

export type MenuOption = { id: string; label: string; price: number };

export type MenuDish = {
  id: string;
  name: string;
  /** Panel sarlavhasi ostidagi qisqa matn */
  short: string;
  description: string;
  category: MenuCategoryId;
  unit: string;
  prepMinutes: number;
  prepLabel?: string;
  image: string;
  imageAlt: string;
  badge?: { label: string; tone: 'hit' | 'recommended' };
  soldOut?: boolean;
  spicy?: boolean;
  diet?: boolean;
  /** Birinchisi — standart porsiya */
  portions: MenuOption[];
  addons?: MenuOption[];
  /** Standart holatda belgilangan qo'shimchalar */
  defaultAddons?: string[];
};

export type QuickFilterId = 'notSpicy' | 'diet' | 'fast' | 'hit';

export const quickFilters: { id: QuickFilterId; emoji: string; label: string; test: (d: MenuDish) => boolean }[] = [
  { id: 'notSpicy', emoji: '🌶️', label: 'Achchiq emas', test: (d) => !d.spicy },
  { id: 'diet', emoji: '🌿', label: 'Parhez taomlar', test: (d) => !!d.diet },
  { id: 'fast', emoji: '⏱️', label: '20 daqiqagacha', test: (d) => d.prepMinutes <= 20 },
  { id: 'hit', emoji: '🔥', label: 'Filial xiti', test: (d) => d.badge?.tone === 'hit' },
];

export type SortId = 'popular' | 'priceAsc' | 'priceDesc' | 'fast';

export const sortOptions: { id: SortId; label: string }[] = [
  { id: 'popular', label: 'Saralash: Ommabopligi bo‘yicha' },
  { id: 'priceAsc', label: 'Narx: Arzonroqdan qimmatroqqa' },
  { id: 'priceDesc', label: 'Narx: Qimmatroqdan arzonroqqa' },
  { id: 'fast', label: 'Tayyorlash: Tez tayyorlanadigan' },
];

/** Tanlangan porsiya + qo'shimchalar bo'yicha bitta dona narxi */
export function unitPriceOf(dish: MenuDish, portionId: string, addonIds: string[]) {
  const portion = dish.portions.find((p) => p.id === portionId) ?? dish.portions[0];
  const addons = (dish.addons ?? []).filter((a) => addonIds.includes(a.id));
  return portion.price + addons.reduce((s, a) => s + a.price, 0);
}
