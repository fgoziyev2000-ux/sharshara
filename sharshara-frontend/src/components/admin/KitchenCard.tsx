import { useState } from 'react';
import Icon from '../ui/Icon';
import { actionLabel, availableActions, SLA_MINUTES } from './orderActions';
import { api, ApiError } from '../../api/client';
import type { OrderStatus, StaffOrder } from '../../api/types';
import { useAuth } from '../../state/auth';
import { formatSom } from '../../state/cart';
import { minutesSince } from '../../lib/format';

type Props = { order: StaffOrder; onChanged: (o: StaffOrder) => void; onOpen: () => void };

export default function KitchenCard({ order, onChanged, onOpen }: Props) {
  const { can } = useAuth();
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const age = minutesSince(order.createdAt);
  const late = ['RECEIVED', 'PREPARING'].includes(order.status) && age >= SLA_MINUTES;
  const actions = availableActions(order, can).filter((a) => a !== 'CANCELLED' || order.status === 'RECEIVED');

  const go = async (status: OrderStatus) => {
    if (status === 'CANCELLED' && !window.confirm(`#${order.code} buyurtmasini bekor qilasizmi?`)) return;
    setBusy(status);
    setError(null);
    try {
      onChanged(await api<StaffOrder>(`/api/staff/orders/${order.id}/status`, { method: 'PATCH', body: { status } }));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Xatolik');
    } finally {
      setBusy(null);
    }
  };

  return (
    <article className={`bg-surface-container-lowest rounded-xl p-space-md shadow-sm transition-all hover:shadow-md ${late ? 'border-l-4 border-error' : ''}`}>
      <div className="flex items-start justify-between mb-space-xs">
        <div>
          <button type="button" onClick={onOpen} className="font-price-md text-price-md text-primary font-bold hover:underline">
            #{order.code}
          </button>
          <div className="font-body-sm text-body-sm text-on-surface-variant">
            {order.branch.name.replace(' filiali', '')} • {order.type === 'DELIVERY' ? 'yetkazuv' : order.type === 'DINE_IN' ? 'zal' : 'olib ketish'}
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 font-label-sm text-label-sm font-bold px-2 py-0.5 rounded tabular-nums ${
            late ? 'text-error bg-error-container' : 'text-secondary bg-secondary-fixed/40'
          }`}
        >
          <Icon name={late ? 'alarm' : 'schedule'} className="text-[14px]" />
          {age === 0 ? 'Hozirgina' : `${age} daq oldin`}
        </span>
      </div>

      <ul className="bg-surface-container-low rounded-lg p-space-sm mb-space-sm space-y-1">
        {order.items.map((i) => (
          <li key={i.id} className="font-body-sm text-body-sm text-on-surface">
            <div className="flex justify-between gap-2">
              <span className="font-bold">
                {i.qty}x {i.name}
              </span>
            </div>
            {i.details && <div className="text-on-surface-variant">{i.details}</div>}
            {i.note && <div className="text-secondary">Izoh: {i.note}</div>}
          </li>
        ))}
      </ul>

      {order.status === 'READY' && order.type === 'DELIVERY' && (
        <p className="flex items-center gap-1.5 mb-space-sm font-label-md text-label-md">
          <Icon name="two_wheeler" className={`text-[18px] ${order.courier ? 'text-primary' : 'text-secondary'}`} />
          {order.courier ? order.courier.fullName : <span className="text-secondary font-bold">Kuryer kutilmoqda</span>}
        </p>
      )}
      {order.status === 'IN_TRANSIT' && order.courier && (
        <p className="flex items-center gap-1.5 mb-space-sm font-label-md text-label-md">
          <Icon name="moped" className="text-[18px] text-secondary" /> {order.courier.fullName}
        </p>
      )}

      <div className="font-label-sm text-label-sm text-on-surface-variant mb-space-sm flex items-center justify-between">
        <span>Umumiy qiymat:</span>
        <span className="font-price-md text-price-md text-primary">{formatSom(order.total)}</span>
      </div>

      {error && (
        <p role="alert" className="text-error font-label-sm text-label-sm mb-2">
          {error}
        </p>
      )}

      {actions.length > 0 ? (
        <div className={`grid gap-space-xs ${actions.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {actions.map((to) => (
            <button
              key={to}
              type="button"
              disabled={!!busy}
              onClick={() => void go(to)}
              className={`flex items-center justify-center gap-1 py-2 px-3 rounded-lg font-label-md text-label-md transition-colors disabled:opacity-60 ${
                to === 'CANCELLED' ? 'bg-surface-container text-error hover:bg-error-container' : 'bg-secondary-container text-on-primary hover:bg-secondary shadow-sm'
              }`}
            >
              <Icon name={busy === to ? 'progress_activity' : actionLabel[to]!.icon} className={`text-[18px] ${busy === to ? 'animate-spin' : ''}`} />
              {to === 'PREPARING' ? 'Qabul qilish' : actionLabel[to]!.label}
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpen}
          className="w-full py-2 px-3 rounded-lg bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors"
        >
          Batafsil
        </button>
      )}
    </article>
  );
}
