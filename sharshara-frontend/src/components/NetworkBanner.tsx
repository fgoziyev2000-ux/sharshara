import Icon from './ui/Icon';
import type { NetworkStatus } from '../state/network';

type Props = { status: NetworkStatus; onClose: () => void; pendingOps?: number };

/** Admin panel uchun to'liq kenglikdagi tarmoq holati banneri (oflayn / aloqa tiklandi). */
export default function NetworkBanner({ status, onClose, pendingOps = 3 }: Props) {
  if (status === 'online') return null;

  if (status === 'offline') {
    return (
      <div role="status" className="w-full bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white shadow-md border-b border-amber-500/40 relative z-30 transition-all duration-300">
        <div className="max-w-[1600px] mx-auto px-6 md:px-8 py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="relative flex items-center justify-center shrink-0 w-9 h-9 rounded-xl bg-black/20 text-white">
              <Icon name="wifi_off" className="text-[20px]" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-red-400 opacity-60"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 shadow-sm"></span>
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase bg-white/20 text-white backdrop-blur-sm shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
                OFFLINE REJIM
              </span>
              <p className="text-body-sm text-[13px] text-amber-50 font-medium truncate sm:whitespace-normal">
                Internet aloqasi uzildi. Tizim oflayn rejimda ishlamoqda — kiritilgan o‘zgarishlar lokal keshda saqlanadi va
                aloqa tiklangach avtomatik sinxronlanadi.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/25 text-amber-100 font-label-sm text-[11px] font-semibold border border-white/10">
              <Icon name="inventory_2" className="text-[14px]" />
              <span>Lokal saqlangan: {pendingOps} ta amal</span>
            </span>
            <button
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-amber-900 font-label-sm text-label-sm font-bold shadow-sm hover:bg-amber-50 active:scale-95 transition-all"
              type="button"
              title="Tarmoq bilan qayta ulanish tekshirilmoqda"
              onClick={() => window.location.reload()}
            >
              <Icon name="sync" className="text-[16px] animate-spin text-amber-700" />
              <span>Qayta ulanishni tekshirish</span>
            </button>
            <button aria-label="Yopish" className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors" type="button" onClick={onClose}>
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
        </div>
        <div className="w-full h-1 bg-black/20 overflow-hidden relative">
          <div className="h-full w-1/3 bg-gradient-to-r from-amber-300 via-white to-amber-200 animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.7)]"></div>
        </div>
      </div>
    );
  }

  return (
    <div role="status" className="w-full bg-primary-container text-white shadow-md border-b border-primary/20 relative z-30 transition-all banner-auto-dismiss">
      <div className="max-w-[1600px] mx-auto px-6 md:px-8 py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="relative flex items-center justify-center shrink-0 w-9 h-9 rounded-xl bg-emerald-600/30 text-primary-fixed border border-primary-fixed/20">
            <Icon name="cloud_done" className="text-[20px]" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-fixed opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary-fixed"></span>
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase bg-primary-fixed text-on-primary-fixed shrink-0">
              <Icon name="check_circle" className="text-[14px]" />
              ONLINE REJIM
            </span>
            <p className="text-body-sm text-[13px] text-white font-medium truncate sm:whitespace-normal">
              Internet aloqasi tiklandi! Oflayn rejimda lokal keshda saqlangan barcha ma'lumotlar va {pendingOps} ta operatsiya
              muvaffaqiyatli server bilan sinxronlashtirildi.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/20 text-primary-fixed font-label-sm text-[11px] font-semibold border border-white/10">
            <Icon name="sync" className="text-[14px]" />
            <span>
              Sinxronizatsiya: 100% ({pendingOps}/{pendingOps})
            </span>
          </span>
          <span className="text-[12px] text-primary-fixed-dim font-body-sm hidden md:inline">Oxirgi sinxronlanish: Hozirgina</span>
          <button aria-label="Yopish" className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors" type="button" onClick={onClose}>
            <Icon name="close" className="text-[18px]" />
          </button>
        </div>
      </div>
      <div className="banner-progress-bar"></div>
    </div>
  );
}
