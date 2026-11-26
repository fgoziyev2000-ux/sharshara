import { useEffect } from 'react';
import Icon from './Icon';

export type ToastData = {
  kind: 'success' | 'error';
  title: string;
  message: string;
};

type Props = ToastData & {
  onClose: () => void;
  onRetry?: () => void;
  /** Avtomatik yopilish (ms). Xatolik toastlari o'zi yopilmaydi. */
  duration?: number;
};

export default function Toast({ kind, title, message, onClose, onRetry, duration = 5000 }: Props) {
  const isError = kind === 'error';

  useEffect(() => {
    if (isError) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [isError, duration, onClose]);

  return (
    <div
      className="fixed top-20 right-6 z-[60] w-full max-w-md bg-surface-container-lowest rounded-xl shadow-lg border border-surface-container-high overflow-hidden flex flex-col"
      role="alert"
    >
      <div className="relative flex items-start gap-3.5 p-4 pl-5">
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${isError ? 'bg-error' : 'bg-emerald-600'}`}></div>
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
            isError ? 'bg-error-container text-error' : 'bg-primary-fixed text-emerald-700'
          }`}
        >
          <Icon name={isError ? 'error' : 'check_circle'} className="text-[20px]" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-title text-title text-on-surface font-bold text-[15px] leading-snug">{title}</h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-snug">{message}</p>
          {isError && (
            <div className="mt-3 flex items-center gap-2">
              <button
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-error-container hover:bg-error/20 text-error font-label-sm text-label-sm font-bold transition-colors"
                type="button"
                onClick={onRetry}
              >
                <Icon name="refresh" className="text-[16px]" />
                <span>Qayta urinish</span>
              </button>
              <button
                className="px-2.5 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm transition-colors"
                type="button"
                onClick={onClose}
              >
                Bekor qilish
              </button>
            </div>
          )}
        </div>
        <button
          aria-label="Yopish"
          className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0"
          type="button"
          onClick={onClose}
        >
          <Icon name="close" className="text-[18px]" />
        </button>
      </div>
      <div className="h-1 w-full bg-surface-container-low">
        <div className={`h-full w-3/4 rounded-r-full ${isError ? 'bg-error' : 'bg-emerald-600'}`}></div>
      </div>
    </div>
  );
}
