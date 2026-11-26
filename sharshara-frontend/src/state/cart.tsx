import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import type { CartItemPayload, QuoteResponse } from '../api/types';

/** Savatdagi bitta qator: bir xil taom + bir xil sozlamalar = bitta qator. */
export type CartLine = {
  /** dishId + porsiya + qo'shimchalardan yasalgan noyob kalit */
  key: string;
  dishId: string;
  name: string;
  image?: string;
  /** Server narxni qayta hisoblashi uchun */
  portionId?: string;
  addonIds?: string[];
  /** Bitta dona narxi (porsiya + qo'shimchalar bilan) — ko'rsatish uchun; yakuniy narxni server belgilaydi */
  unitPrice: number;
  qty: number;
  /** Masalan: "1 porsiya • Qazi, Achchiq-chuchuk" */
  details?: string;
  note?: string;
};

export type NewCartLine = Omit<CartLine, 'key' | 'qty'> & { qty?: number; optionKey?: string };

type CartState = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  deliveryFee: number;
  promo: { code: string; discount: number } | null;
  discount: number;
  total: number;
  addLine: (line: NewCartLine) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clear: () => void;
  /** Promokodni serverda tekshiradi; xato bo'lsa ApiError tashlaydi */
  applyPromo: (code: string) => Promise<void>;
  removePromo: () => void;
  /** Serverga yuboriladigan savat tarkibi */
  payloadItems: () => CartItemPayload[];
};

/** Yetkazib berish narxi (ko'rsatish uchun; serverdagi DELIVERY_FEE bilan bir xil). */
export const DELIVERY_FEE = 10_000;
const STORAGE_KEY = 'sharshara.cart.v2';

/** Dizayndagi boshlang'ich savat (menyu sahifasidagi "Savatdagi taomlar"). */
const seed: CartLine[] = [
  {
    key: 'qazili-osh|standart',
    dishId: 'qazili-osh',
    name: 'Maxsus Samarqandcha Qazili Osh',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDO_Bcz6OKbAjr1OPGOUQkcRqFU4NEtW-0_qheACJMvTH2kDxPxXNlPJd4c7W5C7vHUlEUulrUd5Zv_h6ncIXYDkZVT-duu7CLe5IdNSOEdQeyAGrugF5VAD1X_Vxa2EJZ0Vs-AQSWiX9ItDXMnOxdHdiSejykGxjZN4bWB7c4FSz6SGcHgBMovccdnHchbhv6Lq24bkdXyW7GPHfe5BkfrDEFbUnqzpfIzzfsmLZA',
    portionId: 'standart',
    unitPrice: 62_000,
    qty: 1,
    details: 'Standart (1 porsiya)',
  },
  {
    key: 'gijduvon-somsa|standart',
    dishId: 'gijduvon-somsa',
    name: 'Tandir G‘ijduvon Somsasi',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuALl8w6yKx_VmVx1XU0KIXHkyCFuDyumRc9ELapa7eL2g-vi2S1byOHHyedGrqcgI2Vw2U1nSYz3sk7hxAPQAVihmxanm0twggXKMD1NQ5_F8w6QJfXhaAB2ut8woc3E96EYRInjpjMviqgtEWvWNmneSD35dnHwDZQyaZ-frg6s_95ljCBnPjamJpa94Xcnnfu95fMM6vnGqT9d-dX_W2t8VzoVWplp4BkoX4q-1s',
    portionId: 'standart',
    unitPrice: 16_000,
    qty: 2,
    details: '1 dona',
  },
];

type PromoState = { code: string; amount: number } | null;
type Persisted = { lines: CartLine[]; promo: PromoState };

function load(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as Persisted;
      if (Array.isArray(data.lines)) return data;
    }
  } catch {
    /* buzilgan ma'lumot — boshlang'ich holatga qaytamiz */
  }
  return { lines: seed, promo: null };
}

const toPayload = (lines: CartLine[]): CartItemPayload[] =>
  lines.map((l) => ({ dishId: l.dishId, portionId: l.portionId, addonIds: l.addonIds ?? [], qty: l.qty, note: l.note }));

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(load);
  const [lines, setLines] = useState<CartLine[]>(initial.lines);
  const [promoState, setPromoState] = useState<PromoState>(initial.promo);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, promo: promoState } satisfies Persisted));
  }, [lines, promoState]);

  const value = useMemo<CartState>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
    const deliveryFee = lines.length ? DELIVERY_FEE : 0;
    const promo = promoState && lines.length ? { code: promoState.code, discount: Math.min(promoState.amount, subtotal) } : null;
    const discount = promo?.discount ?? 0;

    return {
      lines,
      count,
      subtotal,
      deliveryFee,
      promo,
      discount,
      total: subtotal - discount + deliveryFee,
      addLine: ({ optionKey, qty = 1, ...line }) => {
        const key = `${line.dishId}|${optionKey ?? 'standart'}`;
        setLines((prev) => {
          const found = prev.find((l) => l.key === key);
          if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty, note: line.note || l.note } : l));
          return [...prev, { ...line, key, qty }];
        });
      },
      setQty: (key, qty) =>
        setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l)))),
      removeLine: (key) => setLines((prev) => prev.filter((l) => l.key !== key)),
      clear: () => {
        setLines([]);
        setPromoState(null);
      },
      applyPromo: async (code) => {
        const q = await api<QuoteResponse>('/api/orders/quote', { body: { items: toPayload(lines), promoCode: code } });
        // Server chegirmani subtotal bilan cheklaydi; asl summani saqlash uchun kodning nominalini olamiz
        if (q.promo) setPromoState({ code: q.promo.code, amount: q.promo.discount });
      },
      removePromo: () => setPromoState(null),
      payloadItems: () => toPayload(lines),
    };
  }, [lines, promoState]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart CartProvider ichida ishlatilishi kerak');
  return ctx;
}

/** 96000 -> "96 000 so‘m" */
// eslint-disable-next-line react-refresh/only-export-components
export function formatSom(n: number, withUnit = true) {
  const num = n.toLocaleString('ru-RU').replace(/ /g, ' ');
  return withUnit ? `${num} so‘m` : num;
}
