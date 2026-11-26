import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from './client';
import type { MenuResponse } from './types';

type State = { data: MenuResponse | null; error: string | null; loading: boolean };

/** Menyuni backenddan yuklaydi; xatolikda qayta urinish funksiyasini beradi. */
export function useMenu() {
  const [state, setState] = useState<State>({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    api<MenuResponse>('/api/menu', { signal: ctrl.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        setState({ data: null, error: e instanceof ApiError ? e.message : 'Menyuni yuklab bo‘lmadi', loading: false });
      });
    return () => ctrl.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    setAttempt((a) => a + 1);
  }, []);

  return { ...state, retry };
}
