/** Backend javob turlari (sharshara-backend/src/routes/public.ts bilan mos). */
import type { MenuCategoryId, MenuDish } from '../data/menu';

export type MenuResponse = {
  categories: { id: MenuCategoryId; label: string }[];
  dishes: MenuDish[];
};

export type OrderStatus = 'RECEIVED' | 'PREPARING' | 'READY' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'CLICK' | 'PAYME' | 'UZUM' | 'CASH';

export type CartItemPayload = { dishId: string; portionId?: string; addonIds: string[]; qty: number; note?: string };

export type QuoteResponse = {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promo: { code: string; discount: number } | null;
};

export type PublicOrder = {
  code: string;
  status: OrderStatus;
  type: string;
  branch: { id: string; name: string };
  createdAt: string;
  items: { name: string; details?: string; unitPrice: number; qty: number; note?: string }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'PENDING' | 'PAID';
  timeline: { status: OrderStatus; at: string }[];
  courier: { name: string; phone: string; vehicle: string | null } | null;
};

// ---------- Xodimlar ----------
export type Role = 'ADMIN' | 'MANAGER' | 'WAITER' | 'COOK' | 'COURIER';
export type Permission =
  | 'orders.view'
  | 'orders.manage'
  | 'orders.cancel'
  | 'kitchen.update'
  | 'delivery.handle'
  | 'menu.manage'
  | 'staff.view'
  | 'staff.manage'
  | 'roles.manage'
  | 'reports.view';

export type StaffUser = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: Role;
  branchId: string | null;
  isActive: boolean;
  onShift: boolean;
  vehicle: string | null;
  lastLoginAt: string | null;
  createdAt: string;
};

export const roleLabel: Record<Role, string> = {
  ADMIN: 'Administrator',
  MANAGER: 'Filial menejeri',
  WAITER: 'Ofitsiant / Kassir',
  COOK: 'Oshpaz',
  COURIER: 'Kuryer',
};

export const permissionLabel: Record<Permission, { label: string; hint: string }> = {
  'orders.view': { label: 'Buyurtmalarni ko‘rish', hint: 'Filial buyurtmalari ro‘yxati va tafsilotlari' },
  'orders.manage': { label: 'Buyurtmalarni boshqarish', hint: 'Kuryer biriktirish, zalda topshirish' },
  'orders.cancel': { label: 'Buyurtmani bekor qilish', hint: 'Mijoz buyurtmasini bekor qilish' },
  'kitchen.update': { label: 'Oshxona holatlari', hint: 'Tayyorlanmoqda / Tayyor deb belgilash' },
  'delivery.handle': { label: 'Yetkazib berish', hint: 'Kuryer ilovasi: qabul, olib ketish, topshirish' },
  'menu.manage': { label: 'Menyuni boshqarish', hint: 'Stop-list, narxlar, tayyorlanish vaqti' },
  'staff.view': { label: 'Xodimlarni ko‘rish', hint: 'Xodimlar ro‘yxati va rollar' },
  'staff.manage': { label: 'Xodimlarni boshqarish', hint: 'Qo‘shish, tahrirlash, bloklash' },
  'roles.manage': { label: 'Rollar matritsasi', hint: 'Rollar ruxsatlarini o‘zgartirish' },
  'reports.view': { label: 'Hisobotlar', hint: 'Tushum va samaradorlik ko‘rsatkichlari' },
};

export type StaffOrder = {
  id: string;
  code: string;
  branchId: string;
  branch: { id: string; name: string };
  type: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  address: string | null;
  addressDetails: string | null;
  courierNote: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: 'PENDING' | 'PAID';
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  courierId: string | null;
  courier: { id: string; fullName: string; phone: string; vehicle: string | null } | null;
  items: { id: number; name: string; details: string | null; unitPrice: number; qty: number; note: string | null }[];
  events: { id: number; status: OrderStatus; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
};

export type OrdersPage = { total: number; page: number; pageSize: number; orders: StaffOrder[] };

export type Stats = {
  revenue: number;
  revenueChangePct: number | null;
  orders: number;
  delivered: number;
  inProgress: number;
  avgCheck: number;
  avgDeliveryMinutes: number | null;
  byHour: { hour: number; revenue: number }[];
  byType: { type: string; count: number }[];
  branches: { id: string; name: string; orders: number; revenue: number; goal: number; goalPct: number | null }[];
};

export type CourierDashboard = {
  courier: { id: string; fullName: string; onShift: boolean; vehicle: string | null; branchId: string | null };
  active: StaffOrder | null;
  queue: StaffOrder[];
  offers: StaffOrder[];
  today: { delivered: number; earnings: number };
};

export const paymentLabel: Record<PaymentMethod, string> = { CLICK: 'Click', PAYME: 'Payme', UZUM: 'Uzum', CASH: 'Naqd' };

export const statusLabel: Record<OrderStatus, string> = {
  RECEIVED: 'Qabul qilindi',
  PREPARING: 'Tayyorlanmoqda',
  READY: 'Tayyor',
  IN_TRANSIT: 'Yo‘lda',
  DELIVERED: 'Yetkazildi',
  CANCELLED: 'Bekor qilindi',
};
