import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import type { StaffOrder } from '../../api/types';
import { formatSom } from '../../state/cart';

const OFFER_SECONDS = 48;

type Props = { order: StaffOrder; busy: boolean; onAccept: () => void; onReject: () => void };

/** Yangi buyurtma taklifi: 48 soniya ichida qabul qilinmasa yashiriladi. */
export default function OfferCard({ order, busy, onAccept, onReject }: Props) {
  const [left, setLeft] = useState(OFFER_SECONDS);

  useEffect(() => {
    if (busy) return;
    const t = setTimeout(() => (left <= 1 ? onReject() : setLeft((s) => s - 1)), 1000);
    return () => clearTimeout(t);
  }, [left, busy, onReject]);

  return (
    <div className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-md space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary-container opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-secondary-container"></span>
          </span>
          <span className="font-label-md text-label-md text-secondary font-bold uppercase tracking-wider">Yangi taklif</span>
          <span className="font-price-md text-price-md text-primary">#{order.code}</span>
        </div>
        <span className="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed font-bold px-2 py-0.5 rounded tabular-nums" aria-live="polite">
          {left} soniya
        </span>
      </div>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col min-w-0">
          <span className="font-title text-title text-on-surface font-bold truncate">{order.address ?? '—'}</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            {order.branch.name} • {order.items.reduce((s, i) => s + i.qty, 0)} ta taom • {order.status === 'READY' ? 'tayyor' : 'tayyorlanmoqda'}
          </span>
        </div>
        <div className="text-right shrink-0">
          <span className="font-headline-sm text-headline-sm text-secondary font-bold">+{formatSom(order.deliveryFee, false)}</span>
          <span className="block font-label-sm text-label-sm text-on-surface-variant">so‘m yetkazish haqi</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          disabled={busy}
          onClick={onReject}
          className="py-2.5 px-3 rounded-lg bg-surface-container-high text-on-surface-variant font-label-md text-label-md font-semibold active:scale-95 transition-all disabled:opacity-60"
        >
          Rad etish
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onAccept}
          className="py-2.5 px-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all disabled:opacity-60"
        >
          <Icon name={busy ? 'progress_activity' : 'check_circle'} className={`text-[16px] ${busy ? 'animate-spin' : ''}`} />
          Qabul qilish
        </button>
      </div>
    </div>
  );
}
