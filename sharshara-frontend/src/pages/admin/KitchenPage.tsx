import { useState } from 'react';
import Icon from '../../components/ui/Icon';
import KitchenCard from '../../components/admin/KitchenCard';
import OrderDrawer from '../../components/admin/OrderDrawer';
import StopListCard from '../../components/admin/StopListCard';
import { SLA_MINUTES } from '../../components/admin/orderActions';
import { api, ApiError } from '../../api/client';
import { useApi } from '../../api/useApi';
import { statusLabel, type OrderStatus, type OrdersPage, type StaffOrder } from '../../api/types';
import { useAuth } from '../../state/auth';
import { formatPhone, minutesSince } from '../../lib/format';

type Branch = { id: string; name: string; isOpen: boolean };
type Courier = { id: string; fullName: string; phone: string; onShift: boolean; vehicle: string | null; branchId: string | null };

const columns: { status: OrderStatus; title: string; dot: string; empty: string }[] = [
  { status: 'RECEIVED', title: 'Yangi buyurtmalar', dot: 'bg-secondary-container', empty: 'Yangi buyurtma yo‘q' },
  { status: 'PREPARING', title: 'Tayyorlanmoqda', dot: 'bg-[#B25E00]', empty: 'Hozir hech narsa pishmayapti' },
  { status: 'READY', title: 'Kuryerga tayyor', dot: 'bg-[#1A567E]', empty: 'Tayyor buyurtma yo‘q' },
  { status: 'IN_TRANSIT', title: 'Yetkazilmoqda', dot: 'bg-[#C43F17]', empty: 'Yo‘ldagi buyurtma yo‘q' },
];

function Metric({ label, value, icon, accent }: { label: string; value: React.ReactNode; icon: string; accent?: boolean }) {
  return (
    <div className="bg-surface-container-lowest/10 backdrop-blur-sm rounded-xl p-space-sm flex items-center justify-between">
      <div>
        <div className="font-label-sm text-label-sm text-inverse-primary">{label}</div>
        <div className="font-headline-md text-headline-md font-bold mt-0.5 tabular-nums">{value}</div>
      </div>
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent ? 'bg-secondary-container/20 text-secondary-container' : 'bg-primary-fixed/20 text-primary-fixed'}`}
      >
        <Icon name={icon} className="text-[22px]" />
      </div>
    </div>
  );
}

export default function KitchenPage() {
  const { user, can } = useAuth();
  const branchId = user?.branchId ?? undefined;
  const orders = useApi<OrdersPage>('/api/staff/orders?status=RECEIVED,PREPARING,READY,IN_TRANSIT&pageSize=100', 10_000);
  const branches = useApi<Branch[]>('/api/branches');
  const couriers = useApi<Courier[]>(can('orders.manage') ? '/api/staff/couriers' : null, 30_000);
  const [openId, setOpenId] = useState<string | null>(null);
  const [branchBusy, setBranchBusy] = useState(false);
  const [branchError, setBranchError] = useState<string | null>(null);

  // Admin (filialsiz) uchun boshqariladigan filial tanlanadi; menejer — faqat o'z filiali
  const [pickedBranch, setPickedBranch] = useState('chilonzor');
  const branch = branches.data?.find((b) => b.id === (branchId ?? pickedBranch));
  const list = orders.data?.orders ?? [];
  const byStatus = (s: OrderStatus) => list.filter((o) => o.status === s).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const late = list.filter((o) => ['RECEIVED', 'PREPARING'].includes(o.status) && minutesSince(o.createdAt) >= SLA_MINUTES).length;
  const freeCouriers = (couriers.data ?? []).filter((c) => c.onShift && !list.some((o) => o.courierId === c.id && o.status === 'IN_TRANSIT'));
  const open = list.find((o) => o.id === openId) ?? null;

  const replace = (o: StaffOrder) =>
    orders.mutate((d) => ({ ...d, orders: d.orders.map((x) => (x.id === o.id ? o : x)).filter((x) => x.status !== 'DELIVERED' && x.status !== 'CANCELLED') }));

  const toggleBranch = async () => {
    if (!branch) return;
    if (branch.isOpen && !window.confirm(`${branch.name}ni vaqtincha to‘xtatasizmi? Yangi buyurtmalar qabul qilinmaydi.`)) return;
    setBranchBusy(true);
    setBranchError(null);
    try {
      const b = await api<Branch>(`/api/staff/branches/${branch.id}`, { method: 'PATCH', body: { isOpen: !branch.isOpen } });
      branches.mutate((all) => all.map((x) => (x.id === b.id ? { ...x, isOpen: b.isOpen } : x)));
    } catch (e) {
      setBranchError(e instanceof ApiError ? e.message : 'Holatni o‘zgartirib bo‘lmadi');
    } finally {
      setBranchBusy(false);
    }
  };

  return (
    <main className="relative pt-16 bg-surface min-h-screen">
      <div className="w-full px-8 py-space-lg">
        <div className="flex flex-col w-full">
          {/* Yuqori banner */}
          <div className="relative overflow-hidden rounded-xl bg-primary-container text-on-primary p-space-lg mb-space-lg shadow-sm">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-primary/60 to-transparent pointer-events-none"></div>
            <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-space-lg">
              <div className="flex flex-col gap-space-xs max-w-2xl">
                <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span> Jonli rejim
                </span>
                <h1 className="font-headline-lg text-headline-lg tracking-tight">
                  {branchId ? branch?.name : 'Barcha filiallar'} — Jonli Oshxona va Buyurtmalar Oqimi
                </h1>
                <p className="font-body-md text-body-md text-inverse-primary/90">Buyurtmalar har 10 soniyada avtomatik yangilanadi.</p>
              </div>
              {branch && can('orders.manage') && (
                <div className="flex flex-col items-start xl:items-end gap-1">
                  {!branchId && (
                    <select
                      aria-label="Boshqariladigan filial"
                      className="bg-surface-container-lowest/15 text-on-primary rounded-lg px-2 py-1 font-label-sm text-label-sm focus:outline-none focus:ring-2 focus:ring-primary-fixed"
                      value={pickedBranch}
                      onChange={(e) => setPickedBranch(e.target.value)}
                    >
                      {branches.data?.map((b) => (
                        <option key={b.id} value={b.id} className="text-on-surface">
                          {b.name} {b.isOpen ? '' : '(to‘xtatilgan)'}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    disabled={branchBusy}
                    onClick={() => void toggleBranch()}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-label-md text-label-md transition-all shadow-sm disabled:opacity-60 ${
                      branch.isOpen
                        ? 'bg-error-container text-on-error-container hover:bg-error hover:text-on-error'
                        : 'bg-surface-container-lowest text-primary hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon name={branch.isOpen ? 'pause_circle' : 'play_circle'} className="text-[18px]" />
                    {branch.isOpen ? `${branch.name}ni vaqtincha to‘xtatish` : `${branch.name}: qabulni qayta yoqish`}
                  </button>
                  {!branch.isOpen && <span className="font-label-sm text-label-sm text-secondary-fixed">Filial to‘xtatilgan: yangi buyurtma qabul qilinmaydi</span>}
                  {branchError && <span role="alert" className="font-label-sm text-label-sm text-secondary-fixed">{branchError}</span>}
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-sm mt-space-lg pt-space-md border-t border-primary/20">
              <Metric label="Ochiq buyurtmalar" value={`${list.length} ta`} icon="receipt_long" />
              <Metric label="Oshxonada" value={`${byStatus('RECEIVED').length + byStatus('PREPARING').length} ta`} icon="skillet" accent />
              <Metric label={`Kechikayotgan (${SLA_MINUTES}+ daq)`} value={<span className={late ? 'text-secondary-fixed' : 'text-primary-fixed'}>{late} ta</span>} icon="alarm_on" />
              <Metric label="Bo‘sh kuryerlar" value={couriers.data ? `${freeCouriers.length} nafar` : '—'} icon="two_wheeler" accent />
            </div>
          </div>

          {/* Kanban */}
          <div className="mb-space-xl">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-sm">
                <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight">Oshxona Navbati & Dispetcherlik</h2>
                <span className="px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant font-bold">
                  {list.length} buyurtma jarayonda
                </span>
              </div>
              {orders.error && (
                <span role="alert" className="font-label-sm text-label-sm text-error flex items-center gap-1">
                  <Icon name="cloud_off" className="text-[16px]" /> {orders.error}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md items-start">
              {columns.map((c) => {
                const items = byStatus(c.status);
                return (
                  <section key={c.status} className="flex flex-col bg-surface-container-low rounded-xl p-space-sm shadow-sm" aria-label={statusLabel[c.status]}>
                    <div className="flex items-center justify-between px-space-xs py-space-xs mb-space-xs">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`}></span>
                        <h3 className="font-title text-title text-on-surface">{c.title}</h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-md font-label-sm text-label-sm bg-surface-container-high text-on-surface font-bold">{items.length} ta</span>
                    </div>
                    <div className="space-y-space-sm">
                      {orders.loading && !orders.data && <div className="h-32 rounded-xl bg-surface-container-lowest animate-pulse"></div>}
                      {orders.data && items.length === 0 && (
                        <p className="py-6 text-center font-body-sm text-body-sm text-on-surface-variant">{c.empty}</p>
                      )}
                      {items.map((o) => (
                        <KitchenCard key={o.id} order={o} onChanged={replace} onOpen={() => setOpenId(o.id)} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>

          {/* Stop-list va kuryerlar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-start">
            <div className="lg:col-span-7">
              <StopListCard />
            </div>
            {couriers.data && (
              <div className="lg:col-span-5 bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline-sm text-headline-sm text-primary font-bold">Kuryerlar</h2>
                  <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
                    {couriers.data.filter((c) => c.onShift).length} smenada
                  </span>
                </div>
                <ul className="flex flex-col gap-2">
                  {couriers.data.map((c) => {
                    const busy = list.find((o) => o.courierId === c.id && o.status === 'IN_TRANSIT');
                    return (
                      <li key={c.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-low">
                        <div className="min-w-0">
                          <p className="font-body-md text-body-md text-on-surface font-semibold truncate">{c.fullName}</p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            {formatPhone(c.phone)}
                            {c.vehicle ? ` • ${c.vehicle}` : ''}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full font-label-sm text-label-sm font-bold ${
                            !c.onShift ? 'bg-surface-container-highest text-on-surface-variant' : busy ? 'bg-[#FDEEE9] text-[#C43F17]' : 'bg-[#EBF6EC] text-[#236B32]'
                          }`}
                        >
                          {!c.onShift ? 'Smenada emas' : busy ? `#${busy.code} yo‘lda` : 'Bo‘sh'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
      {open && <OrderDrawer order={open} onClose={() => setOpenId(null)} onChanged={replace} />}
    </main>
  );
}
