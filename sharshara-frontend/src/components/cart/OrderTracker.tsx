import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import { api } from '../../api/client';
import { statusLabel, type OrderStatus, type PublicOrder } from '../../api/types';
import { formatSom } from '../../state/cart';

const FLOW: OrderStatus[] = ['RECEIVED', 'PREPARING', 'READY', 'IN_TRANSIT', 'DELIVERED'];

type Props = { initial: PublicOrder; phone: string; onNewOrder: () => void };

/** Yangi berilgan buyurtmaning jonli holati (har 15 soniyada yangilanadi). */
export default function OrderTracker({ initial, phone, onNewOrder }: Props) {
  const [order, setOrder] = useState(initial);

  useEffect(() => {
    if (order.status === 'DELIVERED' || order.status === 'CANCELLED') return;
    const t = setInterval(() => {
      api<PublicOrder>(`/api/orders/track/${order.code}?phone=${encodeURIComponent(phone)}`)
        .then(setOrder)
        .catch(() => {
          /* tarmoq xatosida keyingi urinishda yangilanadi */
        });
    }, 15_000);
    return () => clearInterval(t);
  }, [order.code, order.status, phone]);

  const reachedAt = (s: OrderStatus) => order.timeline.find((e) => e.status === s)?.at;
  const time = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }) : '');

  return (
    <div className="bg-primary-container text-on-primary rounded-xl p-space-md md:p-space-lg shadow-sm flex flex-col gap-space-md" role="status">
      <div className="flex items-start gap-space-sm">
        <div className="w-12 h-12 rounded-full bg-primary-fixed text-primary-container flex items-center justify-center shrink-0">
          <Icon name="check" className="text-[28px]" />
        </div>
        <div>
          <h3 className="font-headline-sm text-headline-sm">Buyurtma #{order.code} qabul qilindi!</h3>
          <p className="font-body-md text-body-md text-inverse-on-surface/90">
            {order.branch.name} • {formatSom(order.total)} • {order.paymentStatus === 'PAID' ? 'To‘langan' : 'To‘lov kutilmoqda'}
          </p>
        </div>
      </div>

      <ol className="flex flex-col gap-2">
        {(order.status === 'CANCELLED' ? [...FLOW.slice(0, 1), 'CANCELLED' as const] : FLOW).map((s) => {
          const at = reachedAt(s);
          const current = s === order.status;
          return (
            <li key={s} className={`flex items-center justify-between rounded-lg px-3 py-2 ${current ? 'bg-primary/40' : ''}`}>
              <span className="flex items-center gap-2 font-label-md text-label-md">
                <Icon name={at ? 'check_circle' : 'radio_button_unchecked'} className={`text-[18px] ${at ? 'text-primary-fixed' : 'text-on-primary/40'}`} />
                <span className={at ? '' : 'text-on-primary/60'}>{statusLabel[s]}</span>
              </span>
              <span className="font-label-sm text-label-sm text-primary-fixed-dim tabular-nums">{time(at)}</span>
            </li>
          );
        })}
      </ol>

      {order.courier && (
        <p className="font-body-sm text-body-sm text-inverse-on-surface/90 flex items-center gap-1.5">
          <Icon name="two_wheeler" className="text-[18px]" /> Kuryer: {order.courier.name}
          {order.courier.vehicle ? ` • ${order.courier.vehicle}` : ''}
        </p>
      )}

      <button
        type="button"
        onClick={onNewOrder}
        className="self-start px-4 py-2 rounded-xl bg-surface-container-lowest/15 hover:bg-surface-container-lowest/25 font-label-md text-label-md font-semibold transition-colors"
      >
        Yangi buyurtma berish
      </button>
    </div>
  );
}
