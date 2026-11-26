import type { PaymentMethod } from '../../api/types';

/** Checkout formasi turlari va tekshiruvi. */
export type CheckoutData = {
  branchId: string;
  district: string;
  street: string;
  apartment: string;
  floor: string;
  intercom: string;
  name: string;
  phone: string;
  courierNote: string;
  paymentMethod: PaymentMethod;
};

export const emptyCheckout: CheckoutData = {
  branchId: 'chilonzor',
  district: 'Toshkent, Mirzo Ulug‘bek tumani',
  street: '',
  apartment: '',
  floor: '',
  intercom: '',
  name: '',
  phone: '+998 ',
  courierNote: '',
  paymentMethod: 'CLICK',
};

export type CheckoutErrors = Partial<Record<keyof CheckoutData, string>>;

/** Mijoz tomonida tezkor tekshiruv (yakuniy tekshiruv serverda). */
export function validateCheckout(d: CheckoutData): CheckoutErrors {
  const e: CheckoutErrors = {};
  if (d.name.trim().length < 2) e.name = 'Ismingizni kiriting';
  const digits = d.phone.replace(/\D/g, '');
  if (!/^(998)?\d{9}$/.test(digits)) e.phone = 'Telefon: +998 XX XXX XX XX';
  if (!d.street.trim()) e.street = 'Ko‘cha va uyni kiriting';
  return e;
}
