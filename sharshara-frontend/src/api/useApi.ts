import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from './client';

type State<T> = { data: T | null; error: string | null; loading: boolean };

/**
 * GET so'rovi uchun hook. `path` null bo'lsa so'rov yuborilmaydi.
 * `refreshMs` berilsa — shu oraliqda fon yangilanishi (jonli doskalar uchun).
 */
export function useApi<T>(path: string | null, refreshMs?: number) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: !!path });
  const [tick, setTick] = useState(0);
  const hasData = useRef(false);

  useEffect(() => {
    if (!path) return;
    const ctrl = new AbortController();
    api<T>(path, { signal: ctrl.signal })
      .then((data) => {
        hasData.current = true;
        setState({ data, error: null, loading: false });
      })
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        // Fon yangilanishidagi xato eski ma'lumotni o'chirmaydi
        setState((s) => ({ data: s.data, error: e instanceof ApiError ? e.message : 'Ma’lumotni yuklab bo‘lmadi', loading: false }));
      });
    return () => ctrl.abort();
  }, [path, tick]);

  useEffect(() => {
    if (!path || !refreshMs) return;
    const t = setInterval(() => setTick((n) => n + 1), refreshMs);
    return () => clearInterval(t);
  }, [path, refreshMs]);

  const reload = useCallback(() => setTick((n) => n + 1), []);
  /** Optimistik yangilash: serverdan javob kelganda mahalliy ma'lumotni almashtirish */
  const mutate = useCallback((fn: (d: T) => T) => setState((s) => (s.data ? { ...s, data: fn(s.data) } : s)), []);

  return { ...state, reload, mutate };
}
