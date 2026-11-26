import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import CourierNetworkCard from '../../components/CourierNetworkCard';
import OfferCard from '../../components/courier/OfferCard';
import { api, ApiError } from '../../api/client';
import { useApi } from '../../api/useApi';
import { paymentLabel, type CourierDashboard, type StaffOrder } from '../../api/types';
import { useNetworkStatus } from '../../state/network';
import { formatSom } from '../../state/cart';
import { formatPhone, hhmm } from '../../lib/format';

const mapsUrl = (provider: 'yandex' | 'google', address: string) =>
  provider === 'yandex'
    ? `https://yandex.uz/maps/?text=${encodeURIComponent(address)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export default function CourierPage() {
  const navigate = useNavigate();
  const [net, dismissNet] = useNetworkStatus();
  const dash = useApi<CourierDashboard>('/api/courier/dashboard', 15_000);
  const [busy, setBusy] = useState<string | null>(null);
  const [rejected, setRejected] = useState<string[]>([]);
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const d = dash.data;
  const active = d?.active ?? null;
  const offers = (d?.offers ?? []).filter((o) => !rejected.includes(o.id));
  const fullAddress = active ? [active.address, active.addressDetails].filter(Boolean).join(', ') : '';

  const run = async (key: string, fn: () => Promise<unknown>, ok?: string) => {
    setBusy(key);
    try {
      await fn();
      if (ok) showToast(ok);
      dash.reload();
    } catch (e) {
      showToast(e instanceof ApiError ? e.message : 'Amalni bajarib bo‘lmadi');
      dash.reload();
    } finally {
      setBusy(null);
    }
  };

  const toggleShift = () =>
    run(
      'shift',
      () => api('/api/courier/shift', { method: 'PATCH', body: { onShift: !d?.courier.onShift } }),
      d?.courier.onShift ? "Smena to'xtatildi. Tanaffus rejimi yoqildi." : 'Siz smenadasiz. Yangi buyurtmalar qabul qilinadi!',
    );

  const deliver = async (o: StaffOrder) => {
    setBusy('deliver');
    try {
      await api(`/api/courier/orders/${o.id}/deliver`, { method: 'POST' });
      navigate(`/kuryer/yetkazildi/${o.id}`);
    } catch (e) {
      showToast(e instanceof ApiError ? e.message : 'Tasdiqlab bo‘lmadi');
      setBusy(null);
    }
  };

  const rejectOffer = useCallback((id: string) => {
    setRejected((r) => [...r, id]);
    showToast("Taklif rad etildi — boshqa kuryerlarga ko'rsatiladi.");
  }, [showToast]);

  return (
    <main className="flex flex-col relative w-full pt-20 pb-24 bg-surface min-h-screen">
      <div className="flex flex-col w-full px-gutter space-y-4 pb-6">
        <CourierNetworkCard status={net} onClose={dismissNet} />
        {dash.error && !d && (
          <div role="alert" className="p-3 rounded-xl bg-error-container text-on-error-container font-label-md text-label-md flex items-center justify-between">
            {dash.error}
            <button type="button" onClick={dash.reload} className="underline">
              Qayta urinish
            </button>
          </div>
        )}
        {dash.loading && !d && <div className="h-40 rounded-xl bg-surface-container-lowest animate-pulse" aria-busy="true"></div>}

        {d && (
          <>
            {/* Smena va statistika */}
            <section className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
              <div className="flex items-center justify-between pb-3 gap-2">
                <div className="flex items-center gap-space-sm min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-primary-fixed shrink-0">
                    <Icon name="directions_car" className="text-[22px]" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline-sm text-headline-sm text-primary truncate">{d.courier.fullName.split(' ')[0]}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{d.courier.vehicle ?? 'Transport ko‘rsatilmagan'}</span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Smena holatini o'zgartirish"
                  aria-pressed={d.courier.onShift}
                  disabled={busy === 'shift'}
                  onClick={() => void toggleShift()}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full active:scale-95 transition-all shrink-0 ${d.courier.onShift ? 'bg-primary-fixed/40' : 'bg-surface-container-highest'}`}
                >
                  <span className="relative flex h-2.5 w-2.5">
                    {d.courier.onShift && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-container opacity-75"></span>}
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${d.courier.onShift ? 'bg-primary-container' : 'bg-outline'}`}></span>
                  </span>
                  <span className={`font-label-md text-label-md ${d.courier.onShift ? 'text-primary-container' : 'text-on-surface-variant'}`}>
                    {d.courier.onShift ? 'Onlayn' : 'Tanaffus'}
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 bg-surface-container-low rounded-lg p-2.5">
                {[
                  { icon: 'task_alt', label: 'Yetkazildi', value: `${d.today.delivered} ta` },
                  { icon: 'payments', label: 'Daromad', value: formatSom(d.today.earnings) },
                  { icon: 'list_alt', label: 'Navbatda', value: `${d.queue.length} ta` },
                ].map((s) => (
                  <div key={s.label} className="flex flex-col items-center justify-center text-center">
                    <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-0.5">
                      <Icon name={s.icon} className="text-[14px]" /> {s.label}
                    </span>
                    <span className="font-price-md text-price-md text-primary mt-0.5">{s.value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Joriy faol topshiriq */}
            <div className="flex items-center gap-2 pt-1">
              <span className="flex h-2 w-2 rounded-full bg-secondary-container"></span>
              <h2 className="font-title text-title text-on-surface">Joriy faol topshiriq</h2>
            </div>
            {active ? (
              <section className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-md space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-price-lg text-price-lg text-primary tracking-tight">#{active.code}</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      {hhmm(active.events.find((e) => e.status === 'IN_TRANSIT')?.createdAt ?? active.updatedAt)} da olingan • Issiq termoboksda
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-secondary-container text-on-secondary px-2.5 py-1 rounded-full shadow-sm">
                    <Icon name="moped" className="text-[16px] animate-bounce" />
                    <span className="font-label-sm text-label-sm tracking-wide">Yo‘lda</span>
                  </div>
                </div>

                <div className="bg-surface-container-low rounded-xl p-3 flex flex-col space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary-container text-primary-fixed flex items-center justify-center mt-0.5">
                      <Icon name="restaurant" className="text-[14px]" />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Filialdan olindi</span>
                      <span className="font-title text-title text-primary truncate">{active.branch.name}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-secondary-container text-on-secondary flex items-center justify-center mt-0.5 shadow-sm">
                      <Icon name="location_on" className="text-[15px]" />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="font-label-sm text-label-sm text-secondary uppercase font-bold">Yetkazish manzili</span>
                      <span className="font-title text-title text-on-surface font-bold leading-tight">{active.address}</span>
                      {active.addressDetails && <span className="font-body-md text-body-md text-on-surface-variant">{active.addressDetails}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-surface-container p-3 rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-on-primary font-headline-sm text-headline-sm shrink-0">
                      {active.customerName[0]}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-title text-on-surface truncate">{active.customerName}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{formatPhone(active.customerPhone)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      aria-label="Mijozga qo‘ng‘iroq qilish"
                      className="w-11 h-11 rounded-xl bg-primary-container text-primary-fixed flex items-center justify-center active:scale-90 transition-transform shadow-sm"
                      href={`tel:${active.customerPhone}`}
                    >
                      <Icon name="call" className="text-[20px]" />
                    </a>
                    <button
                      type="button"
                      aria-label="Xaritada ochish"
                      onClick={() => setNavigatorOpen(true)}
                      className="w-11 h-11 rounded-xl bg-surface-container-highest text-on-surface flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <Icon name="directions" className="text-[20px]" />
                    </button>
                  </div>
                </div>

                {active.courierNote && (
                  <div className="bg-tertiary-fixed/60 text-on-tertiary-fixed rounded-lg p-3 flex items-start gap-2.5">
                    <Icon name="info" className="text-secondary text-[20px] shrink-0 mt-0.5" />
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-wide">Mijoz eslatmasi</span>
                      <p className="font-body-md text-body-md text-on-surface mt-0.5 leading-snug">“{active.courierNote}”</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col bg-surface-container-low rounded-lg p-3 space-y-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold flex items-center gap-1">
                    <Icon name="lunch_dining" className="text-[16px]" /> Taomlar ro‘yxati ({active.items.length} xil)
                  </span>
                  {active.items.map((i) => (
                    <div key={i.id} className="flex justify-between items-center py-1 font-body-md text-body-md text-on-surface">
                      <span className="flex items-center gap-2">
                        <span className="min-w-5 h-5 px-1 rounded bg-primary-fixed-dim/50 text-on-primary-fixed font-label-sm text-label-sm flex items-center justify-center font-bold">
                          {i.qty}x
                        </span>
                        {i.name}
                      </span>
                      <span className="font-price-md text-price-md">{formatSom(i.unitPrice * i.qty, false)}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-2 border-t border-surface-container-high">
                    <span className={`flex items-center gap-1.5 font-label-md text-label-md font-bold ${active.paymentStatus === 'PAID' ? 'text-primary' : 'text-secondary'}`}>
                      <Icon name={active.paymentStatus === 'PAID' ? 'verified' : 'payments'} className="text-[18px]" />
                      {active.paymentStatus === 'PAID' ? `${paymentLabel[active.paymentMethod]} orqali to‘langan` : `Mijozdan olinadi (${paymentLabel[active.paymentMethod]})`}
                    </span>
                    <span className="font-price-md text-price-md text-on-surface font-bold">{formatSom(active.total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy === 'deliver'}
                  onClick={() => void deliver(active)}
                  className={`w-full py-3.5 px-4 rounded-xl text-on-secondary font-title text-title font-bold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all ${
                    busy === 'deliver' ? 'bg-primary-container' : 'bg-secondary-container hover:bg-secondary'
                  }`}
                >
                  <Icon name={busy === 'deliver' ? 'progress_activity' : 'task_alt'} className={`text-[24px] ${busy === 'deliver' ? 'animate-spin' : ''}`} />
                  {busy === 'deliver' ? 'Tasdiqlanmoqda...' : 'Mijozga topshirdim (Yetkazildi)'}
                </button>
              </section>
            ) : (
              <p className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm font-body-md text-body-md text-on-surface-variant text-center">
                Hozir yo‘ldagi buyurtma yo‘q. Navbatdagini filialdan oling yoki yangi taklifni qabul qiling.
              </p>
            )}

            {/* Navbat va takliflar */}
            <section className="flex flex-col space-y-3 pt-2">
              <h3 className="font-title text-title text-on-surface flex items-center gap-2">
                Navbatdagi buyurtmalar
                <span className="w-5 h-5 rounded-full bg-primary-container text-primary-fixed text-[11px] font-bold flex items-center justify-center">{d.queue.length}</span>
              </h3>
              {d.queue.map((o) => (
                <div key={o.id} className="flex flex-col bg-surface-container-lowest rounded-xl p-space-md shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-price-md text-price-md text-primary">#{o.code}</span>
                    <span
                      className={`flex items-center gap-1 font-label-sm text-label-sm px-2 py-0.5 rounded-full ${
                        o.status === 'READY' ? 'bg-[#EFF5FA] text-[#1A567E] font-bold' : 'text-tertiary-container bg-tertiary-fixed'
                      }`}
                    >
                      <Icon name={o.status === 'READY' ? 'room_service' : 'hourglass_top'} className="text-[14px]" />
                      {o.status === 'READY' ? 'Tayyor, olib keting' : 'Oshxonada'}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col min-w-0">
                      <span className="font-body-md text-body-md text-on-surface font-semibold truncate">
                        {o.branch.name} → {o.address}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        {o.items.reduce((s, i) => s + i.qty, 0)} ta taom • {formatSom(o.total)} ({paymentLabel[o.paymentMethod]})
                      </span>
                    </div>
                    <span className="font-price-md text-price-md text-primary shrink-0">+{formatSom(o.deliveryFee, false)}</span>
                  </div>
                  {o.status === 'READY' && (
                    <button
                      type="button"
                      disabled={!!busy || !!active}
                      title={active ? 'Avval joriy buyurtmani topshiring' : undefined}
                      onClick={() => void run(o.id, () => api(`/api/courier/orders/${o.id}/pickup`, { method: 'POST' }), `#${o.code} olib ketildi — yaxshi yo'l!`)}
                      className="self-end px-4 py-2 rounded-lg bg-primary-container text-primary-fixed font-label-sm text-label-sm font-bold flex items-center gap-1.5 active:scale-95 transition-all disabled:opacity-50"
                    >
                      <Icon name="storefront" className="text-[16px]" /> Filialdan olib ketdim
                    </button>
                  )}
                </div>
              ))}
              {d.courier.onShift ? (
                offers.map((o) => (
                  <OfferCard
                    key={o.id}
                    order={o}
                    busy={busy === o.id}
                    onReject={() => rejectOffer(o.id)}
                    onAccept={() => void run(o.id, () => api(`/api/courier/orders/${o.id}/accept`, { method: 'POST' }), `#${o.code} qabul qilindi va navbatga qo'shildi!`)}
                  />
                ))
              ) : (
                <p className="font-body-sm text-body-sm text-on-surface-variant text-center py-2">Yangi takliflarni olish uchun smenani yoqing.</p>
              )}
              {d.courier.onShift && d.queue.length === 0 && offers.length === 0 && (
                <p className="font-body-sm text-body-sm text-on-surface-variant text-center py-2">Hozircha yangi taklif yo‘q — sahifa o‘zi yangilanadi.</p>
              )}
            </section>
          </>
        )}

        <div
          role="status"
          className={`fixed bottom-24 left-4 right-4 bg-primary text-on-primary p-3 rounded-xl shadow-xl flex items-center justify-between transition-transform duration-300 transform z-50 ${toast ? 'translate-y-0' : 'translate-y-36 pointer-events-none'}`}
        >
          <span className="flex items-center gap-2.5 font-body-md text-body-md font-semibold">
            <Icon name="verified" className="text-primary-fixed text-[24px]" /> {toast}
          </span>
          <button type="button" aria-label="Yopish" onClick={() => setToast(null)} className="text-on-primary/80 hover:text-on-primary">
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>

        {navigatorOpen && active && (
          <div
            className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex flex-col justify-end p-4"
            onClick={(e) => e.target === e.currentTarget && setNavigatorOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Navigatorda ochish"
          >
            <div className="bg-surface-container-lowest rounded-2xl p-space-lg flex flex-col space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-headline-sm text-headline-sm text-primary">Navigatorda ochish</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Manzil: {fullAddress}</span>
                </div>
                <button type="button" aria-label="Yopish" onClick={() => setNavigatorOpen(false)} className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center">
                  <Icon name="close" className="text-[20px]" />
                </button>
              </div>
              {(['yandex', 'google'] as const).map((p) => (
                <a
                  key={p}
                  href={mapsUrl(p, fullAddress)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all"
                >
                  <span className="flex items-center gap-3">
                    <Icon name={p === 'yandex' ? 'explore' : 'map'} className={`text-[24px] ${p === 'yandex' ? 'text-secondary' : 'text-primary-container'}`} />
                    <span className="font-title text-title text-on-surface">{p === 'yandex' ? 'Yandex Xaritalar' : 'Google Xaritalar'}</span>
                  </span>
                  <Icon name="open_in_new" className="text-on-surface-variant" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
