import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Icon from './ui/Icon';
import type { Permission, Role } from '../api/types';
import { homeFor, useAuth } from '../state/auth';

type Props = { children: ReactNode; roles?: Role[]; permission?: Permission };

/** Kirilmagan bo'lsa /kirish ga, roli/ruxsati to'g'ri kelmasa o'z bosh sahifasiga yo'naltiradi. */
export default function RequireAuth({ children, roles, permission }: Props) {
  const { user, loading, can } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-on-surface-variant gap-2" role="status">
        <Icon name="progress_activity" className="animate-spin text-[24px]" /> Yuklanmoqda…
      </div>
    );
  }
  if (!user) return <Navigate to="/kirish" replace state={{ from: location.pathname }} />;
  if ((roles && !roles.includes(user.role)) || (permission && !can(permission))) {
    const home = homeFor(user.role);
    return home === location.pathname ? <Forbidden /> : <Navigate to={home} replace />;
  }
  return <>{children}</>;
}

function Forbidden() {
  return (
    <main className="relative pt-16 min-h-screen flex items-center justify-center">
      <p className="font-body-md text-body-md text-on-surface-variant">Bu bo‘lim uchun ruxsatingiz yo‘q.</p>
    </main>
  );
}
