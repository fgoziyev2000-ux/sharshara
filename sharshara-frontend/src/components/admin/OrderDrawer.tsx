import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import StatusPill from './StatusPill';
import { actionLabel, availableActions } from './orderActions';
import { api, ApiError } from '../../api/client';
import { useApi } from '../../api/useApi';
import { paymentLabel, statusLabel, type OrderStatus, type StaffOrder } from '../../api/types';
import { useAuth } from '../../state/auth';
import { formatSom } from '../../state/cart';
import { formatPhone, hhmm } from '../../lib/format';

type Courier = { id: string; fullName: string; onShift: boolean; vehicle: string | null };
type Props = { order: StaffOrder; onClose: () => void; onChanged: (o: StaffOrder) => void };

/** Buyurtma tafsilotlari: tarkib, mijoz, vaqt chizig'i, holat amallari va kuryer biriktirish. */
export default function OrderDrawer({ order, onClose, onChanged }: Props) {
  const { can } = useAuth();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canAssign = can('orders.manage') && order.type === 'DELIVERY' && ['RECEIVED', 'PREPARING', 'READY'].includes(order.status);
  const couriers = useApi<Courier[]>(canAssign ? '/api/staff/couriers' : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const run = async (key: string, fn: () => Promise<StaffOrder>) => {
    setBusy(key);
    setError(null);
    try {
      onChanged(await fn());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Amalni bajarib bo‘lmadi');
    } finally {
      setBusy(null);
    }
  };

  const setStatus = (status: OrderStatus) => {
    if (status === 'CANCELLED' && !window.confirm(`#${order.code} buyurtmasini bekor qilasizmi?`)) return;
    void run(status, () => api<StaffOrder>(`/api/staff/orders/${order.id}/status`, { method: 'PATCH', body: { status } }));
  };

  const assign = (courierId: string) =>
    void run('courier', () => api<StaffOrder>(`/api/staff/orders/${order.id}/courier`, { method: 'PATCH', body: { courierId: courierId || null } }));

  return (
    <div className="fixed inset-0 z-[55] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="order-drawer-title">
      <div className="absolute inset-0 bg-primary/30 backdrop-blur-sm" onClick={onClose}></div>
      <aside className="relative w-full max-w-md h-full bg-surface-container-lowest shadow-xl flex flex-col overflow-y-auto">
        <div className="flex items-start justify-between p-space-lg pb-space-md border-b border-surface-container-high/60">
          <div>
            <h2 id="order-drawer-title" className="font-headline-sm text-headline-sm text-primary">
              #{order.code}
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              {order.branch.name} • {hhmm(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={order.status} />
            <button aria-label="Yopish" type="button" onClick={onClose} className="w-9 h-9 rounded-xl flex items-center justify-center text-on-surface-variant hover:bg-surface-container">
              <Icon name="close" className="text-[20px]" />
            </button>
          </div>
        </div>

        <div className="p-space-lg flex flex-col gap-space-lg">
          <section>
            <h3 className="font-label-md text-label-md text-primary font-bold mb-2">Mijoz</h3>
            <p className="font-title text-title text-on-surface">{order.customerName}</p>
            <a href={`tel:${order.customerPhone}`} className="font-body-md text-body-md text-secondary hover:underline">
              {formatPhone(order.customerPhone)}
            </a>
            {order.address && (
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                {order.address}
                {order.addressDetails ? `, ${order.addressDetails}` : ''}
              </p>
            )}
            {order.courierNote && (
              <p className="mt-2 p-2.5 rounded-lg bg-secondary-fixed/40 font-body-sm text-body-sm text-on-surface">“{order.courierNote}”</p>
            )}
          </section>

          <section>
            <h3 className="font-label-md text-label-md text-primary font-bold mb-2">Tarkibi</h3>
            <ul className="flex flex-col gap-2">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-2 p-2.5 rounded-lg bg-surface-container-low">
                  <div className="min-w-0">
                    <p className="font-body-md text-body-md text-on-surface font-semibold">
                      {i.qty}× {i.name}
                    </p>
                    {i.details && <p className="font-body-sm text-body-sm text-on-surface-variant">{i.details}</p>}
                    {i.note && <p className="font-body-sm text-body-sm text-secondary">Izoh: {i.note}</p>}
                  </div>
                  <span className="font-price-md text-price-md text-primary shrink-0">{formatSom(i.unitPrice * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between mt-3 font-title text-title">
              <span>Jami</span>
              <span className="text-primary">{formatSom(order.total)}</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {paymentLabel[order.paymentMethod]} • {order.paymentStatus === 'PAID' ? 'To‘langan' : 'To‘lov kutilmoqda'}
            </p>
          </section>

          {canAssign && (
            <section>
              <label htmlFor="assign-courier" className="font-label-md text-label-md text-primary font-bold mb-2 block">
                Kuryer
              </label>
              <select
                id="assign-courier"
                className="w-full h-11 px-3 rounded-xl bg-surface-container text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                value={order.courierId ?? ''}
                disabled={busy === 'courier' || couriers.loading}
                onChange={(e) => assign(e.target.value)}
              >
                <option value="">— Biriktirilmagan —</option>
                {(couriers.data ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} {c.onShift ? '• smenada' : '• smenada emas'}
                  </option>
                ))}
              </select>
            </section>
          )}
          {!canAssign && order.courier && (
            <section>
              <h3 className="font-label-md text-label-md text-primary font-bold mb-1">Kuryer</h3>
              <p className="font-body-md text-body-md">
                {order.courier.fullName} • {formatPhone(order.courier.phone)}
              </p>
            </section>
          )}

          <section>
            <h3 className="font-label-md text-label-md text-primary font-bold mb-2">Holat tarixi</h3>
            <ol className="flex flex-col gap-1.5">
              {order.events.map((e) => (
                <li key={e.id} className="flex justify-between font-body-sm text-body-sm">
                  <span className="text-on-surface">{statusLabel[e.status]}</span>
                  <span className="text-on-surface-variant tabular-nums">{hhmm(e.createdAt)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {(error || availableActions(order, can).length > 0) && (
          <div className="mt-auto p-space-lg pt-space-md border-t border-surface-container-high/60 bg-surface-container-low flex flex-col gap-2">
            {error && (
              <p role="alert" className="text-error font-label-md text-label-md flex items-center gap-1.5">
                <Icon name="error" className="text-[18px]" /> {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {availableActions(order, can).map((to) => (
                <button
                  key={to}
                  type="button"
                  disabled={!!busy}
                  onClick={() => setStatus(to)}
                  className={`flex-1 h-11 px-4 rounded-xl font-label-md text-label-md font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 ${
                    to === 'CANCELLED'
                      ? 'bg-surface-container text-error hover:bg-error-container'
                      : 'bg-secondary-container text-on-secondary hover:bg-secondary shadow-sm'
                  }`}
                >
                  <Icon name={busy === to ? 'progress_activity' : actionLabel[to]!.icon} className={`text-[18px] ${busy === to ? 'animate-spin' : ''}`} />
                  {actionLabel[to]!.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
