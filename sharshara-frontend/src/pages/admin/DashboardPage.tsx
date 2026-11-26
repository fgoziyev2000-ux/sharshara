import { useState } from 'react';
import Icon from '../../components/ui/Icon';
import OrdersTable from '../../components/admin/OrdersTable';
import StopListCard from '../../components/admin/StopListCard';
import { useApi } from '../../api/useApi';
import type { Stats } from '../../api/types';
import { useAuth } from '../../state/auth';
import { hhmm, num, uzDate } from '../../lib/format';

const branchOptions = [
  { id: '', label: 'Barcha filiallar (Chilonzor, Yunusobod, Mirobod)' },
  { id: 'chilonzor', label: 'Chilonzor filiali' },
  { id: 'yunusobod', label: 'Yunusobod filiali' },
  { id: 'mirobod', label: 'Mirobod filiali' },
];

const typeMeta: Record<string, { label: string; color: string; dot: string }> = {
  DELIVERY: { label: 'Yetkazib berish', color: '#143e2c', dot: 'bg-primary-container' },
  DINE_IN: { label: 'Zalda ovqatlanish', color: '#fe6431', dot: 'bg-secondary-container' },
  TAKEAWAY: { label: 'Olib ketish', color: '#d4a373', dot: 'bg-tertiary-fixed-dim' },
};

function Kpi({ title, icon, value, unit, footer, bar }: { title: string; icon: string; value: string; unit?: string; footer: React.ReactNode; bar: string }) {
  return (
    <div className="relative overflow-hidden bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">{title}</span>
        <span className="p-2 rounded-lg bg-surface-container text-primary-container">
          <Icon name={icon} className="text-[20px]" />
        </span>
      </div>
      <div className="mt-3 font-headline-lg text-headline-lg text-primary tracking-tight tabular-nums">
        {value} {unit && <span className="font-body-md text-body-md text-on-surface-variant font-normal">{unit}</span>}
      </div>
      <div className="mt-3 flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">{footer}</div>
      <div className={`absolute bottom-0 left-0 right-0 h-1 ${bar}`}></div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [branchId, setBranchId] = useState('');
  const { data: s, error, loading, reload } = useApi<Stats>(`/api/admin/stats${branchId ? `?branchId=${branchId}` : ''}`, 30_000);
  const [syncedAt, setSyncedAt] = useState(() => new Date());

  const maxHour = Math.max(1, ...(s?.byHour.map((h) => h.revenue) ?? [1]));
  const peak = s ? s.byHour.reduce((m, h) => (h.revenue > m.revenue ? h : m), s.byHour[0]) : null;
  const typeTotal = s?.byType.reduce((sum, t) => sum + t.count, 0) ?? 0;
  const C = 2 * Math.PI * 38;
  // Donut bo'laklari: har birining uzunligi va boshlanish nuqtasi
  const segments = (s?.byType ?? []).reduce<{ type: string; len: number; start: number }[]>((acc, t) => {
    const start = acc.length ? acc[acc.length - 1].start + acc[acc.length - 1].len : 0;
    return [...acc, { type: t.type, len: typeTotal ? (t.count / typeTotal) * C : 0, start }];
  }, []);
  const [today] = useState(() => uzDate(new Date()));

  return (
    <main className="relative pt-16 bg-surface min-h-screen">
      <div className="w-full px-8 py-space-lg">
        <div className="flex flex-col w-full gap-space-lg">
          {/* Sarlavha va filtrlar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl shadow-sm">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-space-xs">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">Operatsion Markaz</span>
                <span className="inline-flex w-1.5 h-1.5 rounded-full bg-secondary-container animate-pulse"></span>
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">Jonli sinxronizatsiya: {hhmm(syncedAt)}</span>
              </div>
              <h1 className="font-headline-md text-headline-md text-on-surface">Boshqaruv Paneli & Umumiy Ko‘rsatkichlar</h1>
            </div>
            <div className="flex flex-wrap items-center gap-space-sm">
              {isAdmin && (
                <div className="relative">
                  <Icon name="storefront" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant pointer-events-none" />
                  <select
                    aria-label="Filial"
                    className="appearance-none bg-surface-container pl-9 pr-8 py-2 rounded-xl font-label-md text-label-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                  >
                    {branchOptions.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                  <Icon name="expand_more" className="absolute right-2 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant pointer-events-none" />
                </div>
              )}
              <span className="flex items-center gap-1.5 bg-surface-container px-3 py-2 rounded-xl font-label-md text-label-md text-on-surface">
                <Icon name="calendar_today" className="text-[18px] text-on-surface-variant" />
                Bugun: {today}
              </span>
              <button
                type="button"
                onClick={() => {
                  reload();
                  setSyncedAt(new Date());
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-semibold hover:bg-primary transition-colors"
              >
                <Icon name="refresh" className="text-[18px]" /> Yangilash
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-error-container text-on-error-container font-label-md text-label-md">
              <Icon name="error" className="text-[18px]" /> {error}
            </p>
          )}

          {/* KPI kartalari */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md" aria-busy={loading}>
            <Kpi
              title="Bugungi tushum"
              icon="account_balance_wallet"
              value={s ? num(s.revenue) : '—'}
              unit="so‘m"
              bar="bg-gradient-to-r from-primary-container to-primary-fixed"
              footer={
                s?.revenueChangePct != null ? (
                  <>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded font-label-sm text-label-sm font-bold ${
                        s.revenueChangePct >= 0 ? 'text-primary-container bg-primary-fixed/60' : 'text-secondary bg-secondary-fixed/60'
                      }`}
                    >
                      <Icon name={s.revenueChangePct >= 0 ? 'trending_up' : 'trending_down'} className="text-[14px] mr-0.5" />
                      {s.revenueChangePct >= 0 ? '+' : ''}
                      {s.revenueChangePct}%
                    </span>
                    kechagiga nisbatan
                  </>
                ) : (
                  'Kechagi ma’lumot yo‘q'
                )
              }
            />
            <Kpi
              title="Buyurtmalar soni"
              icon="receipt_long"
              value={s ? String(s.orders) : '—'}
              unit="ta chek"
              bar="bg-gradient-to-r from-secondary-container to-secondary-fixed"
              footer={
                s && (
                  <>
                    <span className="font-semibold text-on-surface">{s.delivered}</span> yetkazildi •
                    <span className="font-semibold text-secondary">{s.inProgress}</span> jarayonda
                  </>
                )
              }
            />
            <Kpi
              title="O‘rtacha chek"
              icon="analytics"
              value={s ? num(s.avgCheck) : '—'}
              unit="so‘m"
              bar="bg-surface-container-high"
              footer="bugungi buyurtmalar bo‘yicha"
            />
            <Kpi
              title="Yetkazish vaqti"
              icon="timer"
              value={s?.avgDeliveryMinutes != null ? String(s.avgDeliveryMinutes) : '—'}
              unit="daqiqa"
              bar="bg-primary-container"
              footer={
                <>
                  Reja: <span className="font-semibold text-on-surface">35 daqiqa</span>
                  {s?.avgDeliveryMinutes != null && (
                    <span
                      className={`ml-auto px-2 py-0.5 rounded-full font-label-sm text-label-sm font-bold ${
                        s.avgDeliveryMinutes <= 35 ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-secondary-fixed text-on-secondary-fixed'
                      }`}
                    >
                      {s.avgDeliveryMinutes <= 35 ? 'A’lo natija' : 'Kechikmoqda'}
                    </span>
                  )}
                </>
              }
            />
          </div>

          {/* Grafiklar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
            <div className="lg:col-span-7 bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-primary font-bold">Soatlar Bo‘yicha Dinamika</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">10:00 dan 22:00 gacha tushum</p>
                </div>
                <div className="flex items-center gap-3 font-label-sm text-label-sm text-on-surface-variant">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-primary-container"></span>Tushum
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-secondary-container"></span>Pik
                  </span>
                </div>
              </div>
              <div className="flex items-end gap-2 h-56 border-b border-surface-container-high px-1" role="img" aria-label="Soatlik tushum grafigi">
                {s?.byHour.map((h) => {
                  const isPeak = peak && h.revenue > 0 && h.hour === peak.hour;
                  return (
                    <div key={h.hour} className="flex-1 h-full flex flex-col justify-end items-center group relative">
                      <span className="absolute -top-1 opacity-0 group-hover:opacity-100 transition-opacity bg-inverse-surface text-inverse-on-surface font-label-sm text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap -translate-y-full">
                        {num(h.revenue)} so‘m
                      </span>
                      <div
                        className={`w-full max-w-[28px] rounded-t-md transition-all ${isPeak ? 'bg-secondary-container' : 'bg-primary-container'}`}
                        style={{ height: `${Math.max(2, (h.revenue / maxHour) * 100)}%` }}
                      ></div>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-2 px-1 font-label-sm text-[11px] text-on-surface-variant">
                {s?.byHour.map((h) => (
                  <span key={h.hour} className={`flex-1 text-center ${peak?.hour === h.hour && h.revenue > 0 ? 'text-secondary font-bold' : ''}`}>
                    {h.hour}:00
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-primary font-bold">Buyurtma Turlari</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Kanal taqsimoti va ulushlari</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-surface-container font-label-sm text-label-sm font-bold">Jami: {typeTotal} ta</span>
              </div>
              <div className="flex items-center gap-space-md">
                <svg viewBox="0 0 100 100" className="w-36 h-36 shrink-0 -rotate-90" role="img" aria-label="Buyurtma turlari diagrammasi">
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#ebefea" strokeWidth="14" />
                  {segments.map((g) => (
                    <circle
                      key={g.type}
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke={typeMeta[g.type].color}
                      strokeWidth="14"
                      strokeDasharray={`${g.len} ${C - g.len}`}
                      strokeDashoffset={-g.start}
                    />
                  ))}
                </svg>
                <ul className="flex-1 flex flex-col gap-2">
                  {s?.byType.map((t) => (
                    <li key={t.type} className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                      <span className="flex items-center gap-2 font-body-md text-body-md">
                        <span className={`w-2.5 h-2.5 rounded-full ${typeMeta[t.type].dot}`}></span>
                        {typeMeta[t.type].label}
                      </span>
                      <span className="font-label-md text-label-md font-bold tabular-nums">
                        {typeTotal ? Math.round((t.count / typeTotal) * 100) : 0}% ({t.count})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Filiallar samaradorligi va stop-list */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-start">
            <div className="lg:col-span-7 bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-primary font-bold">Filiallar Samaradorligi</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Tushum va kunlik reja bajarilishi</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
                  {s?.branches.length ?? 0} ta filial
                </span>
              </div>
              {s?.branches.map((b) => (
                <div key={b.id} className="p-space-sm rounded-xl bg-surface-container-low flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-title text-title text-on-surface">
                      <Icon name="storefront" className="text-[18px] text-on-surface-variant" />
                      {b.name}
                      <span className="font-body-sm text-body-sm text-on-surface-variant">({b.orders} buyurtma)</span>
                    </span>
                    <span className="font-price-md text-price-md text-primary">{num(b.revenue)} so‘m</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-container-highest overflow-hidden">
                    <div className="h-full rounded-full bg-primary-container" style={{ width: `${Math.min(100, b.goalPct ?? 0)}%` }}></div>
                  </div>
                  <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                    <span>Reja: {num(b.goal)} so‘m</span>
                    <span className="font-bold text-on-surface">{b.goalPct ?? 0}% bajarildi</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-5">
              <StopListCard />
            </div>
          </div>

          <OrdersTable branchId={branchId || undefined} onChanged={reload} />
        </div>
      </div>
    </main>
  );
}
