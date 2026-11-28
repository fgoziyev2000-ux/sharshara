import { usePageMeta } from '../../lib/usePageMeta';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CartItemsCard from '../../components/cart/CartItemsCard';
import CartTotalsCard from '../../components/cart/CartTotalsCard';
import CheckoutForm from '../../components/cart/CheckoutForm';
import { emptyCheckout, type CheckoutData, type CheckoutErrors } from '../../components/cart/checkout';
import OrderTracker from '../../components/cart/OrderTracker';
import type { PublicOrder } from '../../api/types';

export default function CartPage() {
  usePageMeta({ title: 'Savat va buyurtma', noindex: true });
  const navigate = useNavigate();
  const [checkout, setCheckout] = useState<CheckoutData>(emptyCheckout);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [placed, setPlaced] = useState<{ order: PublicOrder; phone: string } | null>(null);

  const update = (v: CheckoutData) => {
    setCheckout(v);
    if (Object.keys(errors).length) setErrors({});
  };

  return (
    <main className="w-full pt-20 bg-surface min-h-screen">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-space-lg">
        <div className="flex flex-col w-full">
          {/* Top Context Header Bar */}
          <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between pb-space-lg gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[22px]">
                  receipt_long
                </span>
              </div>
              <div>
                <div className="flex items-center gap-space-xs">
                  <span className="font-headline-sm text-headline-sm text-primary">
                    Savat va Buyurtma Holati
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary font-label-sm text-label-sm font-bold uppercase tracking-wider">
                    Jonli rejim
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Toshkent bo‘ylab issiq milliy taomlar tezkor yetkazib berilmoqda
                </p>
              </div>
            </div>
            <div className="flex items-center gap-space-sm self-stretch md:self-auto">
              <div className="flex items-center gap-space-xs bg-surface-container px-3 py-1.5 rounded-xl text-on-surface-variant">
                <span className="w-2 h-2 rounded-full bg-secondary-container animate-ping"></span>
                <span className="font-label-md text-label-md text-on-surface font-semibold">
                  Faol buyurtma: #SH-4821
                </span>
              </div>
              <button className="flex items-center gap-space-xs px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors" type="button">
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  support_agent
                </span>
                <span className="font-label-md text-label-md">
                  Qo‘llab-quvvatlash
                </span>
              </button>
            </div>
          </div>
          {/* Main Asymmetric Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg w-full items-start">
            {/* LEFT COLUMN: Savat & Checkout Form (7 cols on Desktop) */}
            <div className="lg:col-span-7 flex flex-col gap-space-lg">
              {placed ? (
                <OrderTracker initial={placed.order} phone={placed.phone} onNewOrder={() => navigate('/menyu')} />
              ) : (
                <>
                  <CartItemsCard />
                  <CheckoutForm value={checkout} onChange={update} errors={errors} />
                  <CartTotalsCard
                    checkout={checkout}
                    onErrors={setErrors}
                    onPlaced={(order, phone) => {
                      setPlaced({ order, phone });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </>
              )}
            </div>
            {/* RIGHT COLUMN: Faol Buyurtma Holati & Real-vaqt Kuzatuvi (5 cols on Desktop) */}
            <div className="lg:col-span-5 flex flex-col gap-space-lg">
              {/* Primary Live Tracking Card */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-md relative overflow-hidden">
                {/* Live Order Badge & Number */}
                <div className="flex items-center justify-between pb-space-sm">
                  <div>
                    <span className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-wider block font-bold">
                      Jonli buyurtma
                    </span>
                    <h3 className="font-headline-md text-headline-md text-primary">
                      Buyurtma #SH-4821
                    </h3>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary font-label-sm text-label-sm font-bold flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-on-secondary animate-pulse"></span>
                      {" "}Kuryer yo‘lda
                    </span>
                    <span className="font-label-sm text-[11px] text-on-surface-variant mt-1">
                      Taxminiy vaqt: ~12:55
                    </span>
                  </div>
                </div>
                {/* Big Highlight Time Banner */}
                <div className="bg-surface-container-low rounded-xl p-space-sm flex items-center justify-between my-space-xs">
                  <div className="flex items-center gap-space-xs">
                    <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">
                        alarm
                      </span>
                    </div>
                    <div>
                      <span className="font-headline-sm text-headline-sm text-primary block leading-none font-bold">
                        11 daqiqa qoldi
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Taom issiq holatda yetkazilmoqda
                      </span>
                    </div>
                  </div>
                  <span className="font-price-lg text-price-lg text-secondary">
                    ~12:55
                  </span>
                </div>
                {/* Interactive Vector Map Widget with Animated Courier */}
                <div className="relative w-full h-64 rounded-xl overflow-hidden my-space-sm bg-surface-container shadow-inner">
                  {/* Stylized Map Canvas Background with SVG roads & landmarks */}
                  <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern height="20" id="grid" patternUnits="userSpaceOnUse" width="20">
                        <path d="M 20 0 L 0 0 0 20" fill="none" opacity="0.6" stroke="#dfe4df" strokeWidth="0.8"></path>
                      </pattern>
                      {/* Route Gradient */}
                      <linearGradient id="routeGrad" x1="0%" x2="100%" y1="0%" y2="100%">
                        <stop offset="0%" stopColor="#143e2c"></stop>
                        <stop offset="50%" stopColor="#fe6431"></stop>
                        <stop offset="100%" stopColor="#ae3100"></stop>
                      </linearGradient>
                    </defs>
                    {/* Map background filler */}
                    <rect fill="#ebefea" height="100%" width="100%"></rect>
                    <rect fill="url(#grid)" height="100%" width="100%"></rect>
                    {/* Stylized River / Canal (Oqtepa / Bo‘zsuv kanali) */}
                    <path d="M-10,40 C80,50 120,120 180,140 C240,160 300,210 420,220" fill="none" opacity="0.75" stroke="#c0edd3" strokeWidth="12"></path>
                    {/* Secondary City Avenues */}
                    <path d="M 0,90 Q 200,80 400,90" fill="none" stroke="#dfe4df" strokeWidth="6"></path>
                    <path d="M 140,0 L 150,240" fill="none" stroke="#dfe4df" strokeWidth="5"></path>
                    <path d="M 260,0 L 270,240" fill="none" stroke="#dfe4df" strokeWidth="5"></path>
                    <path d="M 0,180 L 400,160" fill="none" stroke="#dfe4df" strokeWidth="4"></path>
                    {/* Primary Active Delivery Route Path */}
                    <path className="opacity-90" d="M 50,170 C 110,170 110,90 200,90 C 270,90 310,60 350,60" fill="none" id="delivery-track" stroke="#fe6431" strokeDasharray="6 4" strokeLinecap="round" strokeWidth="4"></path>
                    {/* Restaurant Marker (Start: Chilonzor filiali) */}
                    <g transform="translate(50, 170)">
                      <circle fill="#143e2c" r="14"></circle>
                      <circle fill="#c0edd3" r="6"></circle>
                      <text fill="#002718" fontFamily="Manrope" fontSize="9" fontWeight="700" x="-25" y="24">
                        Chilonzor filiali
                      </text>
                    </g>
                    {/* Customer Destination Marker (End: Buyuk Ipak Yo‘li 42) */}
                    <g transform="translate(350, 60)">
                      <circle fill="#ae3100" r="16"></circle>
                      <circle fill="#ffffff" r="7"></circle>
                      <text fill="#3a0a00" fontFamily="Manrope" fontSize="10" fontWeight="700" x="-40" y="-12">
                        Mijoz manzili (42-uy)
                      </text>
                    </g>
                  </svg>
                  {/* Live Moving Courier Marker positioned on route */}
                  <div className="absolute left-[54%] top-[35%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                    <div className="relative">
                      <span className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary flex items-center justify-center shadow-lg border-2 border-white animate-bounce">
                        <span className="material-symbols-outlined text-[18px]">
                          two_wheeler
                        </span>
                      </span>
                      <span className="absolute -inset-1 rounded-full bg-secondary-container/40 animate-ping -z-10"></span>
                    </div>
                    <div className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded shadow mt-1 whitespace-nowrap">
                      Sherzod O. (1.4 km)
                    </div>
                  </div>
                  {/* Bottom map details overlay */}
                  <div className="absolute bottom-2 left-2 right-2 bg-surface/90 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center justify-between text-on-surface">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-secondary">
                        alt_route
                      </span>
                      <span className="font-label-sm text-[11px] font-semibold">
                        Marshrut: 8.6 km bo‘ylab eng qulay yo‘l
                      </span>
                    </div>
                    <span className="font-label-sm text-[11px] text-on-surface-variant">
                      Tirbandlik: O‘rtacha (3 ball)
                    </span>
                  </div>
                </div>
                {/* Step-by-Step Status Timeline */}
                <div className="mt-space-md">
                  <h4 className="font-label-md text-label-md text-primary font-bold uppercase tracking-wider mb-space-sm">
                    Holat bosqichlari
                  </h4>
                  <div className="flex flex-col gap-space-sm relative">
                    {/* Continuous line indicator */}
                    <div className="absolute left-3.5 top-2 bottom-4 w-0.5 bg-surface-container-high -z-0"></div>
                    {/* Step 1: Completed */}
                    <div className="flex items-start gap-space-sm relative z-10">
                      <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                        <span className="material-symbols-outlined text-[15px]">
                          check
                        </span>
                      </div>
                      <div className="flex-1 flex items-baseline justify-between">
                        <div>
                          <span className="font-title text-title text-on-surface text-[14px]">
                            Buyurtma qabul qilindi
                          </span>
                          <span className="font-body-sm text-[11px] text-on-surface-variant block">
                            Filial operatori tomonidan tasdiqlandi
                          </span>
                        </div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                          12:15
                        </span>
                      </div>
                    </div>
                    {/* Step 2: Completed */}
                    <div className="flex items-start gap-space-sm relative z-10">
                      <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                        <span className="material-symbols-outlined text-[15px]">
                          soup_kitchen
                        </span>
                      </div>
                      <div className="flex-1 flex items-baseline justify-between">
                        <div>
                          <span className="font-title text-title text-on-surface text-[14px]">
                            Oshxonada tayyorlandi
                          </span>
                          <span className="font-body-sm text-[11px] text-on-surface-variant block">
                            Oshpaz: Alisher U. (Bosh oshpaz)
                          </span>
                        </div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                          12:22
                        </span>
                      </div>
                    </div>
                    {/* Step 3: Completed */}
                    <div className="flex items-start gap-space-sm relative z-10">
                      <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                        <span className="material-symbols-outlined text-[15px]">
                          inventory_2
                        </span>
                      </div>
                      <div className="flex-1 flex items-baseline justify-between">
                        <div>
                          <span className="font-title text-title text-on-surface text-[14px]">
                            Kuryerga topshirildi
                          </span>
                          <span className="font-body-sm text-[11px] text-on-surface-variant block">
                            Termo-sumkada harorat 68°C saqlangan
                          </span>
                        </div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                          12:38
                        </span>
                      </div>
                    </div>
                    {/* Step 4: Active (In transit) */}
                    <div className="flex items-start gap-space-sm relative z-10">
                      <div className="w-7 h-7 rounded-full bg-secondary-container text-on-secondary flex items-center justify-center shrink-0 shadow-md ring-4 ring-secondary-container/20">
                        <span className="material-symbols-outlined text-[15px]">
                          electric_moped
                        </span>
                      </div>
                      <div className="flex-1 flex items-baseline justify-between">
                        <div>
                          <span className="font-title text-title text-secondary font-bold text-[14px]">
                            Kuryer yo‘lda (Yetib kelish: ~12:55)
                          </span>
                          <span className="font-body-sm text-[11px] text-on-surface block font-medium">
                            Navoiy ko‘chasidan o‘tib, Buyuk Ipak Yo‘liga kirdi
                          </span>
                        </div>
                        <span className="font-label-sm text-label-sm text-secondary font-bold font-mono">
                          12:44
                        </span>
                      </div>
                    </div>
                    {/* Step 5: Upcoming */}
                    <div className="flex items-start gap-space-sm relative z-10 opacity-45">
                      <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[15px]">
                          home
                        </span>
                      </div>
                      <div className="flex-1 flex items-baseline justify-between">
                        <div>
                          <span className="font-title text-title text-on-surface text-[14px]">
                            Yetkazildi
                          </span>
                          <span className="font-body-sm text-[11px] text-on-surface-variant block">
                            Mijoz qabul qiladi va kvitansiya beriladi
                          </span>
                        </div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">
                          ~12:55
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Biriktirilgan Kuryer Ma'lumotlari */}
                <div className="mt-space-lg p-space-sm rounded-xl bg-surface-container-low flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-bold">
                      Mas'ul Kuryer
                    </span>
                    <div className="flex items-center gap-1 text-secondary font-label-sm text-label-sm font-bold">
                      <span className="material-symbols-outlined text-[14px]">
                        star
                      </span>
                      <span>
                        4.9 (1,240 ta yetkazuv)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 shadow-sm bg-surface-container-highest">
                      <img className="w-full h-full object-cover" data-alt="Portrait of friendly professional young Uzbek delivery courier male wearing brand uniform smiling outdoor warm atmosphere natural daylight" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYonZSq9PbOgLqlGCJ8dnKtVJ196T7WL8IgRJIiZH7zhRwu_sYRu_63Mp46Sj3VvcGS6ba9F8FkPQZRTg5gJfvkjkL8yZCjB6tQA9ahzW_TxQ-yLV_sIIeZtynrMiicSAWucyUC5O1GoyKu3jRJgi0m24_5McxDubg6x6T5wHWov4WcOi5_1V-p-e7dSOUJ39GVSkJea76W3AjqrxPyGB0hEm802r-7gFoMu7xWn4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-title text-title text-on-surface truncate">
                        Sherzod Olimov
                      </h5>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        Chevrolet Spark •{" "}
                        <span className="bg-surface-container px-1.5 py-0.5 rounded font-mono font-bold text-[11px] text-on-surface">
                          01 A 777 BA
                        </span>
                      </p>
                      <p className="font-label-sm text-[11px] text-primary font-semibold mt-0.5">
                        +998 93 456 78 90
                      </p>
                    </div>
                  </div>
                  {/* Courier Quick Actions */}
                  <div className="grid grid-cols-2 gap-space-xs pt-1">
                    <a className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-primary-container text-on-primary hover:bg-primary font-label-md text-label-md transition-colors text-center shadow-sm" href="tel:+998934567890">
                      <span className="material-symbols-outlined text-[16px]">
                        call
                      </span>
                      <span>
                        Qo‘ng‘iroq qilish
                      </span>
                    </a>
                    <button className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors text-center" type="button">
                      <span className="material-symbols-outlined text-[16px] text-secondary">
                        sms
                      </span>
                      <span>
                        Xabar yozish
                      </span>
                    </button>
                  </div>
                </div>
                {/* Help Support Hotline Trigger */}
                <div className="mt-space-md pt-space-xs flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                      live_help
                    </span>
                    <span>
                      Buyurtma bo‘yicha savol bormi?
                    </span>
                  </div>
                  <button className="text-secondary hover:underline font-bold" type="button">
                    Sharshara Call-markazi: 1184
                  </button>
                </div>
              </div>
              {/* Quality Guarantee Card */}
              <div className="bg-surface-container-low rounded-xl p-space-md flex items-center gap-space-sm">
                <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]">
                    verified_user
                  </span>
                </div>
                <div>
                  <span className="font-label-md text-label-md text-primary font-bold block">
                    «Sharshara Sifat Kafolati»
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Agar taom issiq holatda yetib bormasa yoki ta'mi sizga yoqmasa, pulingizni 100% qaytaramiz yoki almashtirib beramiz.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
