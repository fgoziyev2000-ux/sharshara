import { usePageMeta } from '../lib/usePageMeta';
import { Outlet } from 'react-router-dom';
import CourierHeader from './parts/CourierHeader';
import CourierBottomNav from './parts/CourierBottomNav';

/** Kuryer ilovasi — mobil birinchi, markazda tor ustun. */
export default function CourierLayout() {
  usePageMeta({ title: 'Kuryer ilovasi', noindex: true });
  return (
    <div className="bg-surface text-body-md flex flex-col min-h-screen">
      <CourierHeader />
      <Outlet />
      <CourierBottomNav />
    </div>
  );
}
