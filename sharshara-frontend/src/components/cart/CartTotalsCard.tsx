import { useState } from 'react';
import Icon from '../ui/Icon';
import { formatSom, useCart } from '../../state/cart';
import { api, ApiError } from '../../api/client';
import type { PublicOrder } from '../../api/types';
import { validateCheckout, type CheckoutData, type CheckoutErrors } from './checkout';

type Props = {
  checkout: CheckoutData;
  onErrors: (e: CheckoutErrors) => void;
  onPlaced: (order: PublicOrder, phone: string) => void;
};

/** "To'lov hisob-kitobi" kartasi va tasdiqlash tugmasi — buyurtmani serverga yuboradi. */
export default function CartTotalsCard({ checkout, onErrors, onPlaced }: Props) {
  const { lines, subtotal, promo, discount, deliveryFee, total, clear, payloadItems } = useCart();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const errs = validateCheckout(checkout);
    onErrors(errs);
    if (Object.keys(errs).length) {
      setError('Formadagi majburiy maydonlarni to‘ldiring');
      document.getElementById(`co-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setSending(true);
    setError(null);
    try {
      const address = [checkout.district, checkout.street].filter((s) => s.trim()).join(', ');
      const addressDetails = [
        checkout.apartment && `kv. ${checkout.apartment}`,
        checkout.floor && `${checkout.floor}-qavat`,
        checkout.intercom && `domofon ${checkout.intercom}`,
      ]
        .filter(Boolean)
        .join(', ');
      const order = await api<PublicOrder>('/api/orders', {
        body: {
          branchId: checkout.branchId,
          type: 'DELIVERY',
          customerName: checkout.name.trim(),
          customerPhone: checkout.phone,
          address,
          addressDetails: addressDetails || undefined,
          courierNote: checkout.courierNote.trim() || undefined,
          paymentMethod: checkout.paymentMethod,
          promoCode: promo?.code,
          items: payloadItems(),
        },
      });
      clear();
      onPlaced(order, checkout.phone);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Buyurtmani yuborib bo‘lmadi');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm">
      <h3 className="font-title text-title text-primary pb-space-sm">To‘lov hisob-kitobi</h3>
      <div className="flex flex-col gap-2 font-body-md text-body-md text-on-surface-variant">
        <div className="flex justify-between items-center">
          <span>Taomlar jami:</span>
          <span className="font-label-md text-label-md text-on-surface font-semibold">{formatSom(subtotal)}</span>
        </div>
        {promo && (
          <div className="flex justify-between items-center text-primary">
            <span className="flex items-center gap-1">
              <Icon name="local_offer" className="text-[16px]" /> Chegirma ({promo.code}):
            </span>
            <span className="font-label-md text-label-md font-bold">-{formatSom(discount)}</span>
          </div>
        )}
        <div className="flex justify-between items-center">
          <span>Yetkazib berish xizmati:</span>
          <span className="font-label-md text-label-md text-on-surface font-semibold">{formatSom(deliveryFee)}</span>
        </div>
        <div className="h-px bg-surface-container-highest my-1"></div>
        <div className="flex justify-between items-baseline pt-1">
          <div>
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold block">Umumiy to‘lov:</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">QQS va barcha soliqlar kiritilgan</span>
          </div>
          <div className="text-right">
            <span className="font-display text-display text-secondary leading-none">{formatSom(total, false)}</span>
            <span className="font-title text-title text-on-surface ml-1">so‘m</span>
          </div>
        </div>
      </div>
      {error && (
        <p className="mt-space-sm flex items-center gap-1.5 text-error font-label-md text-label-md" role="alert">
          <Icon name="error" className="text-[18px]" /> {error}
        </p>
      )}
      <button
        className="mt-space-md w-full py-4 px-6 rounded-xl bg-secondary-container text-on-secondary hover:bg-secondary transition-all shadow-md flex items-center justify-center gap-space-xs font-label-md text-label-md text-[16px] font-bold disabled:bg-surface-container-high disabled:text-outline disabled:shadow-none disabled:cursor-not-allowed"
        type="button"
        disabled={lines.length === 0 || sending}
        onClick={() => void submit()}
      >
        <Icon name={sending ? 'progress_activity' : 'check_circle'} className={`text-[20px] ${sending ? 'animate-spin' : ''}`} />
        <span>{sending ? 'Yuborilmoqda…' : `Buyurtmani tasdiqlash (${formatSom(total)})`}</span>
      </button>
      <p className="text-center font-body-sm text-body-sm text-on-surface-variant mt-2">
        Tugmani bosish orqali foydalanish ommaviy ofertasi shartlariga rozilik bildirasiz.
      </p>
    </div>
  );
}
