import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import StatusPill from './StatusPill';
import OrderDrawer from './OrderDrawer';
import { useApi } from '../../api/useApi';
import { paymentLabel, type OrdersPage, type StaffOrder } from '../../api/types';
import { formatPhone, hhmm } from '../../lib/format';

type Props = { branchId?: string; onChanged?: () => void };

/** "Real vaqtdagi buyurtmalar" jadvali — qidiruv, sahifalash, tafsilot paneli. 20 soniyada yangilanadi. */
export default function OrdersTable({ branchId, onChanged }: Props) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const params = new URLSearchParams({ page: String(page), pageSize: '10' });
  if (debounced) params.set('q', debounced);
  if (branchId) params.set('branchId', branchId);
  const { data, error, loading, mutate } = useApi<OrdersPage>(`/api/staff/orders?${params}`, 20_000);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const open = data?.orders.find((o) => o.id === openId) ?? null;

  const replace = (o: StaffOrder) => {
    mutate((d) => ({ ...d, orders: d.orders.map((x) => (x.id === o.id ? o : x)) }));
    onChanged?.();
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="dataset" className="text-primary text-[24px]" />
          <h2 className="font-headline-sm text-headline-sm text-primary font-bold">Real Vaqtdagi Buyurtmalar</h2>
          <span className="bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm px-2.5 py-0.5 rounded-full font-bold">Jonli oqim</span>
        </div>
        <div className="relative">
          <input
            aria-label="Buyurtmalardan qidirish"
            className="bg-surface-container px-3 py-1.5 pl-8 rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container w-48 sm:w-64"
            placeholder="Buyurtma ID yoki mijoz..."
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Icon name="search" className="absolute left-2 top-2 text-[16px] text-on-surface-variant" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
              <th className="py-3 px-4 rounded-l-lg">Buyurtma ID</th>
              <th className="py-3 px-3">Vaqti</th>
              <th className="py-3 px-4">Mijoz</th>
              <th className="py-3 px-3">Filial</th>
              <th className="py-3 px-4">Tarkibi</th>
              <th className="py-3 px-3">To‘lov</th>
              <th className="py-3 px-4">Kuryer</th>
              <th className="py-3 px-3">Holat</th>
              <th className="py-3 px-4 text-right rounded-r-lg">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container/60 font-body-md text-body-md text-on-surface">
            {loading && !data && (
              <tr>
                <td colSpan={9} className="py-8 text-center text-on-surface-variant">
                  Yuklanmoqda…
                </td>
              </tr>
            )}
            {data?.orders.length === 0 && (
              <tr>
                <td colSpan={9} className="py-8 text-center text-on-surface-variant">
                  Buyurtma topilmadi
                </td>
              </tr>
            )}
            {data?.orders.map((o) => {
              const items = o.items.map((i) => `${i.qty}x ${i.name}`).join(', ');
              const paid = o.paymentStatus === 'PAID';
              return (
                <tr key={o.id} className="hover:bg-surface-container/40 transition-colors">
                  <td className="py-3 px-4 font-label-md text-label-md font-bold text-primary whitespace-nowrap">#{o.code}</td>
                  <td className="py-3 px-3 text-on-surface-variant font-price-md">{hhmm(o.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-on-surface">{o.customerName}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{formatPhone(o.customerPhone)}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-sm text-label-sm whitespace-nowrap">
                      {o.branch.name.replace(' filiali', '')}
                    </span>
                  </td>
                  <td className="py-3 px-4 max-w-[220px] truncate" title={items}>
                    <span className="font-medium text-on-surface">{items}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center gap-1 font-label-sm text-label-sm font-semibold whitespace-nowrap ${paid ? 'text-primary-container' : 'text-secondary'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${paid ? 'bg-primary-container' : 'bg-secondary'}`}></span>
                      {paymentLabel[o.paymentMethod]} ({paid ? 'To‘langan' : 'Kutilmoqda'})
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {o.courier ? (
                      <span className="flex items-center gap-1.5 font-label-sm text-label-sm font-semibold whitespace-nowrap">
                        <Icon name="moped" className="text-[16px] text-secondary" />
                        {o.courier.fullName.split(' ')[0]}
                      </span>
                    ) : (
                      <span className="font-label-sm text-label-sm text-secondary">{o.type === 'DELIVERY' ? 'Biriktirilmagan' : '—'}</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <StatusPill status={o.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      className="px-3 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-label-sm font-bold transition-colors"
                      type="button"
                      onClick={() => setOpenId(o.id)}
                    >
                      Batafsil
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-body-sm text-body-sm text-on-surface-variant">
        <span>
          {error ? <span className="text-error">{error}</span> : `Jami ${data?.total ?? 0} ta buyurtma • har 20 soniyada yangilanadi`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high font-label-sm text-label-sm font-bold disabled:opacity-40"
          >
            Oldingi
          </button>
          <span className="font-label-sm text-label-sm font-bold text-on-surface tabular-nums">
            {page} / {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high font-label-sm text-label-sm font-bold disabled:opacity-40"
          >
            Keyingi
          </button>
        </div>
      </div>

      {open && <OrderDrawer order={open} onClose={() => setOpenId(null)} onChanged={replace} />}
    </div>
  );
}
