import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, tokenStore } from '../api/client';
import type { Permission, StaffUser } from '../api/types';

type AuthState = {
  user: StaffUser | null;
  permissions: Permission[];
  /** Token tekshirilayotgan paytda true */
  loading: boolean;
  login: (phone: string, password: string) => Promise<StaffUser>;
  logout: () => void;
  can: (p: Permission) => boolean;
};

type AuthResponse = { token?: string; user: StaffUser; permissions: Permission[] };

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(() => !!tokenStore.get());

  useEffect(() => {
    if (!tokenStore.get()) return;
    api<AuthResponse>('/api/auth/me')
      .then((r) => {
        setUser(r.user);
        setPermissions(r.permissions);
      })
      .catch(() => tokenStore.set(null))
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(() => {
    tokenStore.set(null);
    setUser(null);
    setPermissions([]);
  }, []);

  // Token muddati o'tsa (401) — avtomatik chiqish
  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('sharshara:unauthorized', onUnauthorized);
    return () => window.removeEventListener('sharshara:unauthorized', onUnauthorized);
  }, [logout]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      permissions,
      loading,
      login: async (phone, password) => {
        const r = await api<AuthResponse>('/api/auth/login', { body: { phone, password } });
        tokenStore.set(r.token ?? null);
        setUser(r.user);
        setPermissions(r.permissions);
        return r.user;
      },
      logout,
      can: (p) => permissions.includes(p),
    }),
    [user, permissions, loading, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth AuthProvider ichida ishlatilishi kerak');
  return ctx;
}

/** Rolga qarab bosh sahifa */
// eslint-disable-next-line react-refresh/only-export-components
export const homeFor = (role: StaffUser['role']) =>
  role === 'COURIER' ? '/kuryer' : role === 'COOK' || role === 'WAITER' ? '/admin/menejer' : '/admin';
