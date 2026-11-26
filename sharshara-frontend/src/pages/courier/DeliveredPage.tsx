import { Link, useParams } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import { useApi } from '../../api/useApi';
import { paymentLabel, type CourierDashboard, type StaffOrder } from '../../api/types';
import { formatSom } from '../../state/cart';
import { formatPhone, hhmm, initials } from '../../lib/format';

/** "Yetkazildi" ekrani: topshirilgan buyurtma, daromad va keyingi qadam. */
export default function DeliveredPage() {
  const { id } = useParams();
  const { data: o, error } = useApi<StaffOrder>(id ? `/api/courier/orders/${id}` : null);
  const dash = useApi<CourierDashboard>('/api/courier/dashboard');
  const next = dash.data?.queue[0];

  if (error) {
    return (
      <main className="pt-24 px-gutter text-center text-on-surface-variant">
        {error}.{' '}
        <Link to="/kuryer" className="text-secondary font-bold">
          Orqaga
        </Link>
      </main>
    );
  }
  if (!o) return <main className="pt-24 px-gutter"><div className="h-48 rounded-xl bg-surface-container-lowest animate-pulse"></div></main>;

  const start = o.events.find((e) => e.status === 'RECEIVED')?.createdAt ?? o.createdAt;
  const end = o.events.find((e) => e.status === 'DELIVERED')?.createdAt ?? o.updatedAt;
  const minutes = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60_000);
  const saved = 35 - minutes;

  return (
    <main className="flex flex-col relative w-full pt-20 pb-24 bg-surface min-h-screen">
      <div className="flex flex-col w-full px-gutter space-y-space-md pb-6">
        <div className="relative overflow-hidden rounded-xl bg-primary-container text-on-primary p-space-md shadow-md">
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-secondary-container/20 blur-2xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="relative flex items-center justify-center w-16 h-16 mb-space-sm">
              <span className="absolute inline-flex h-full w-full rounded-full bg-primary-fixed/20 animate-ping opacity-60"></span>
              <div className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center shadow-lg">
                <Icon name="check_circle" filled className="text-primary text-[32px]" />
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest/15 text-primary-fixed font-label-sm text-label-sm uppercase tracking-wider mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary-container"></span> Topshirildi
            </span>
            <h1 className="font-headline-md text-headline-md text-surface-container-lowest font-bold tracking-tight">Buyurtma muvaffaqiyatli topshirildi!</h1>
            <p className="font-body-md text-body-md text-on-primary-container mt-1">
              Buyurtma raqami: <span className="font-bold text-surface-container-lowest">#{o.code}</span>
            </p>
            <div className="flex items-center justify-center gap-2 mt-3 bg-surface-container-lowest/10 px-3 py-1.5 rounded-lg">
              <Icon name="timer" className="text-primary-fixed text-[18px]" />
              <span className="font-label-md text-label-md text-primary-fixed">{hhmm(end)} da yakunlandi</span>
              <span className="text-surface-container-lowest/40 text-xs">•</span>
              <span className={`font-label-md text-label-md font-bold ${saved >= 0 ? 'text-secondary-fixed' : 'text-surface-container-lowest'}`}>
                {saved >= 0 ? `${minutes} daqiqada (+${saved} daq tejaldi)` : `${minutes} daqiqada`}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
          <div className="flex items-center justify-between pb-space-sm">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center">
                <Icon name="account_balance_wallet" filled className="text-primary-container text-[20px]" />
              </div>
              <div>
                <h2 className="font-title text-title text-on-surface font-bold">Kuryer daromadi</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Ushbu reysdan</p>
              </div>
            </div>
            <span className="font-headline-sm text-headline-sm text-primary font-bold">+{formatSom(o.deliveryFee)}</span>
          </div>
          <div className="mt-2 rounded-lg bg-surface-container-low p-3 flex items-center justify-between">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Bugun jami:</span>
            <span className="font-price-md text-price-md text-primary">
              {dash.data ? `${formatSom(dash.data.today.earnings)} • ${dash.data.today.delivered} ta reys` : '—'}
            </span>
          </div>
          <p className="mt-space-sm pt-2 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
            <Icon name="check_circle_outline" className="text-primary-container text-[18px]" />
            {o.paymentMethod === 'CASH'
              ? `Naqd pul olindi: ${formatSom(o.total)} — kassaga topshiring`
              : `${paymentLabel[o.paymentMethod]} orqali (${formatSom(o.total)}) — naqd pul olinmadi`}
          </p>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center font-bold text-primary text-xs">{initials(o.customerName)}</div>
            <div>
              <span className="font-title text-title text-on-surface block font-bold leading-tight">{o.customerName}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{formatPhone(o.customerPhone)}</span>
            </div>
          </div>
          <a aria-label="Mijozga qo'ng'iroq qilish" className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-primary" href={`tel:${o.customerPhone}`}>
            <Icon name="call" className="text-[18px]" />
          </a>
        </div>

        <Link
          to="/kuryer"
          className="w-full h-[52px] rounded-xl bg-secondary-container text-on-secondary font-label-md text-label-md flex items-center justify-center gap-2 shadow-md hover:bg-secondary active:scale-[0.98] transition-all"
        >
          {next ? `Navbatdagi buyurtmaga o‘tish (#${next.code})` : 'Ish joyiga qaytish'}
          <Icon name="arrow_forward" className="text-[20px]" />
        </Link>
      </div>
    </main>
  );
}
