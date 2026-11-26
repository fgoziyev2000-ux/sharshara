import { useEffect, useState } from 'react';

export type NetworkStatus = 'online' | 'offline' | 'restored';

/**
 * Brauzer tarmoq holatini kuzatadi.
 * `restored` — aloqa qayta tiklangandan keyingi qisqa holat (banner 5 soniya ko'rinadi).
 * Sinov uchun URL'ga `?net=offline` yoki `?net=restored` qo'shish mumkin.
 */
export function useNetworkStatus(): [NetworkStatus, () => void] {
  const [status, setStatus] = useState<NetworkStatus>(() => {
    const forced = new URLSearchParams(window.location.search).get('net');
    if (forced === 'offline' || forced === 'restored') return forced;
    return navigator.onLine ? 'online' : 'offline';
  });

  useEffect(() => {
    const goOffline = () => setStatus('offline');
    const goOnline = () => setStatus('restored');
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  useEffect(() => {
    if (status !== 'restored') return;
    const t = setTimeout(() => setStatus('online'), 5600);
    return () => clearTimeout(t);
  }, [status]);

  return [status, () => setStatus('online')];
}
