import { useState } from 'react';
import Icon from '../ui/Icon';
import { api, ApiError } from '../../api/client';
import { useApi } from '../../api/useApi';
import type { MenuResponse } from '../../api/types';
import { useAuth } from '../../state/auth';

/** Oshxona stop-listi: taomni "tugagan" deb belgilash / qaytarish (menu.manage). */
export default function StopListCard() {
  const { can } = useAuth();
  const menu = useApi<MenuResponse>('/api/menu');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const editable = can('menu.manage');
  const dishes = menu.data?.dishes ?? [];
  const soldOut = dishes.filter((d) => d.soldOut);

  const toggle = async (id: string, value: boolean) => {
    setBusy(id);
    setError(null);
    try {
      await api(`/api/admin/dishes/${id}`, { method: 'PATCH', body: { soldOut: value } });
      menu.mutate((m) => ({ ...m, dishes: m.dishes.map((d) => (d.id === id ? { ...d, soldOut: value } : d)) }));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Saqlab bo‘lmadi');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="no_meals" className="text-secondary text-[22px]" />
          <h2 className="font-headline-sm text-headline-sm text-primary font-bold">Oshxona Stop-listi</h2>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold ${
            soldOut.length ? 'bg-error-container text-on-error-container' : 'bg-primary-fixed text-on-primary-fixed'
          }`}
        >
          {soldOut.length ? `${soldOut.length} ta tugagan` : 'Hammasi mavjud'}
        </span>
      </div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        Tugagan taomlar mijoz menyusida “Mavjud emas” bo‘lib ko‘rinadi va ularga buyurtma qabul qilinmaydi.
      </p>
      {error && (
        <p role="alert" className="text-error font-label-md text-label-md">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-2 max-h-80 overflow-y-auto">
        {dishes.map((d) => (
          <li key={d.id} className={`flex items-center justify-between gap-2 p-2.5 rounded-lg ${d.soldOut ? 'bg-error-container/40' : 'bg-surface-container-low'}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <img src={d.image} alt="" className="w-9 h-9 rounded-md object-cover shrink-0" loading="lazy" />
              <span className="font-body-md text-body-md text-on-surface font-semibold truncate">{d.name}</span>
            </div>
            {editable ? (
              <button
                type="button"
                role="switch"
                aria-checked={!d.soldOut}
                aria-label={`${d.name}: ${d.soldOut ? 'tugagan' : 'mavjud'}`}
                disabled={busy === d.id}
                onClick={() => void toggle(d.id, !d.soldOut)}
                className={`shrink-0 px-3 py-1 rounded-lg font-label-sm text-label-sm font-bold transition-colors disabled:opacity-60 ${
                  d.soldOut ? 'bg-error text-on-error hover:bg-on-error-container' : 'bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed-dim'
                }`}
              >
                {d.soldOut ? 'Tugagan' : 'Mavjud'}
              </button>
            ) : (
              <span className="font-label-sm text-label-sm text-on-surface-variant">{d.soldOut ? 'Tugagan' : 'Mavjud'}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
