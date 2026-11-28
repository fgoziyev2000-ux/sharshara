import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from './parts/AdminSidebar';
import AdminTopbar from './parts/AdminTopbar';
import NetworkBanner from '../components/NetworkBanner';
import { useNetworkStatus } from '../state/network';
import { usePageMeta } from '../lib/usePageMeta';

const titles: Record<string, string> = {
  '/admin': 'Boshqaruv Paneli',
  '/admin/menejer': 'Menejer & Oshxona',
  '/admin/xodimlar': 'Xodimlar & Rollar',
  '/admin/xodimlar/rollar': 'Rol ruxsatlari',
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [net, dismissNet] = useNetworkStatus();
  const title = titles[pathname] ?? 'Boshqaruv Paneli';
  usePageMeta({ title, noindex: true });

  return (
    <>
      <AdminSidebar />
      <AdminTopbar title={title} badge="Live Dispatch" />
      <div className="ml-64">
        {net !== 'online' && (
          <div className="fixed top-16 left-64 right-0 z-30">
            <NetworkBanner status={net} onClose={dismissNet} />
          </div>
        )}
        <Outlet />
      </div>
    </>
  );
}
