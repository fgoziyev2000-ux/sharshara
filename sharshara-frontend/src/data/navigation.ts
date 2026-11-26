import type { Permission } from '../api/types';

export type NavItem = {
  to: string;
  label: string;
  icon: string;
  /** Faqat aynan shu yo'lda faol bo'lsin (ichki sahifalarda emas) */
  end?: boolean;
  /** Bu ruxsati bo'lmagan xodimga ko'rsatilmaydi */
  permission?: Permission;
};

/** Mijoz saytining yuqori menyusi (prototip davrida barcha rollarga tez o'tish uchun) */
export const customerNav: NavItem[] = [
  { to: '/', label: 'Bosh sahifa', icon: 'home', end: true },
  { to: '/menyu', label: 'Menyu & Buyurtma', icon: 'restaurant_menu' },
  { to: '/admin', label: 'Admin Boshqaruv', icon: 'admin_panel_settings', end: true },
  { to: '/admin/menejer', label: 'Menejer', icon: 'supervisor_account' },
  { to: '/admin/ofitsiant', label: 'Ofitsiant Zali', icon: 'table_restaurant' },
  { to: '/kuryer', label: 'Kuryer', icon: 'two_wheeler' },
  { to: '/admin/sifat', label: 'Sifat & Testlar', icon: 'fact_check' },
];

export const adminNav: NavItem[] = [
  { to: '/admin', label: 'Admin Boshqaruv', icon: 'admin_panel_settings', end: true, permission: 'reports.view' },
  { to: '/admin/menejer', label: 'Menejer & Oshxona', icon: 'supervisor_account', permission: 'orders.view' },
  { to: '/admin/xodimlar', label: 'Xodimlar & Rollar', icon: 'manage_accounts', permission: 'staff.view' },
  { to: '/admin/ofitsiant', label: 'Ofitsiant Zali', icon: 'table_restaurant' },
  { to: '/admin/sifat', label: 'Sifat & Testlar', icon: 'fact_check' },
];

/** Xarita/Daromad/Profil ekranlari hali chizilmagan — hozircha faqat buyurtmalar. */
export const courierNav: NavItem[] = [{ to: '/kuryer', label: 'Buyurtmalar', icon: 'moped' }];

export const AVATAR_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBbiQ4gft6Gk8YI8FHBq6cYz3-3uYs5y0d8n5OUGZ-rG3d5PKW6ag1CP2B8vaC52uoNsTMZggBqAd6pmbdt8mhMFXf6SPx1oyd6OYld18p1Tt9E0cTxSb1Bevp9IW6FEMpezEmloRBQhwJjIzElk2Dv6PgLzpUXHPyQVfDYsMuEXCWSUOIePhKzUXPEU_vfwK3gDSy98a0NWBxRgGw3bkbo4nW9FpPVXBzDicUKIUE';
