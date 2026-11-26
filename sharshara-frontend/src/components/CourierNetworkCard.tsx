import Icon from './ui/Icon';
import type { NetworkStatus } from '../state/network';

type Props = { status: NetworkStatus; onClose: () => void; cachedOps?: number };

/** Kuryer ish joyidagi ixcham tarmoq holati kartasi. */
export default function CourierNetworkCard({ status, onClose, cachedOps = 2 }: Props) {
  if (status === 'online') return null;

  if (status === 'offline') {
    return (
      <div role="status" className="flex flex-col gap-2 p-3 bg-tertiary-fixed text-on-tertiary-fixed rounded-xl border border-secondary/20 shadow-sm animate-pulse">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-secondary"></span>
            </span>
            <div className="flex items-center gap-1.5 font-title text-title text-secondary font-bold">
              <Icon name="wifi_off" className="text-[18px]" />
              <span>Oflayn rejim — Tarmoq uzilgan</span>
            </div>
          </div>
          <span className="font-label-sm text-label-sm bg-secondary text-on-secondary px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
            <Icon name="sync" className="text-[12px] animate-spin" /> Ulanish...
          </span>
        </div>
        <div className="flex items-center justify-between text-body-sm text-on-surface-variant font-medium pt-1 border-t border-secondary/15">
          <span className="flex items-center gap-1">
            <Icon name="cloud_off" className="text-[15px] text-secondary" /> GPS va buyurtma lokal saqlanmoqda
          </span>
          <span className="font-label-sm text-label-sm bg-surface-container-lowest/80 text-secondary px-2 py-0.5 rounded font-bold">
            {cachedOps} ta kesh operatsiya
          </span>
        </div>
      </div>
    );
  }

  return (
    <div role="status" className="flex flex-col gap-2 p-3 bg-primary-container text-on-primary rounded-xl border border-primary-fixed/20 shadow-sm relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-fixed opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary-fixed"></span>
          </span>
          <div className="flex items-center gap-1.5 font-title text-title text-primary-fixed font-bold">
            <Icon name="cloud_done" className="text-[20px]" />
            <span>Aloqa tiklandi — Tizim onlayn!</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
            <Icon name="check" className="text-[13px]" /> 100% Sinxronlandi
          </span>
          <button aria-label="Yopish" className="text-on-primary/80 hover:text-on-primary p-0.5 rounded" type="button" onClick={onClose}>
            <Icon name="close" className="text-[16px]" />
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between text-body-sm text-on-primary-container font-medium pt-1 border-t border-primary-fixed/20">
        <span className="flex items-center gap-1">
          <Icon name="sync_saved_locally" className="text-[16px] text-primary-fixed" /> Lokal keshdagi {cachedOps} ta operatsiya
          muvaffaqiyatli sinxronlandi
        </span>
        <span className="font-label-sm text-label-sm bg-primary/40 text-primary-fixed px-2 py-0.5 rounded font-bold">Server bilan bog'liq</span>
      </div>
      <div className="absolute bottom-0 left-0 h-0.5 bg-primary-fixed/60 w-full animate-pulse"></div>
    </div>
  );
}
