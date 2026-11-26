/** Domen konstantalari: rollar, holatlar, ruxsatlar va holat o'tishlari. */

export const ROLES = ['ADMIN', 'MANAGER', 'WAITER', 'COOK', 'COURIER'] as const;
export type Role = (typeof ROLES)[number];

export const ORDER_STATUSES = ['RECEIVED', 'PREPARING', 'READY', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_TYPES = ['DELIVERY', 'DINE_IN', 'TAKEAWAY'] as const;
export const PAYMENT_METHODS = ['CLICK', 'PAYME', 'UZUM', 'CASH'] as const;

export const PERMISSIONS = [
  'orders.view',
  'orders.manage',
  'orders.cancel',
  'kitchen.update',
  'delivery.handle',
  'menu.manage',
  'staff.view',
  'staff.manage',
  'roles.manage',
  'reports.view',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

/** Boshlang'ich ruxsatlar matritsasi (admin keyin o'zgartira oladi). */
export const DEFAULT_PERMISSIONS: Record<Role, Permission[]> = {
  ADMIN: [...PERMISSIONS],
  MANAGER: ['orders.view', 'orders.manage', 'orders.cancel', 'kitchen.update', 'menu.manage', 'staff.view', 'reports.view'],
  WAITER: ['orders.view', 'orders.manage'],
  COOK: ['orders.view', 'kitchen.update'],
  COURIER: ['delivery.handle'],
};

/**
 * Holat o'tishlari: qaysi holatdan qaysiga va qaysi ruxsat bilan o'tish mumkin.
 * IN_TRANSIT -> DELIVERED kuryer marshrutlari orqali (delivery.handle) bajariladi.
 */
export const TRANSITIONS: Record<OrderStatus, Partial<Record<OrderStatus, Permission>>> = {
  RECEIVED: { PREPARING: 'kitchen.update', CANCELLED: 'orders.cancel' },
  PREPARING: { READY: 'kitchen.update', CANCELLED: 'orders.cancel' },
  READY: { IN_TRANSIT: 'delivery.handle', DELIVERED: 'orders.manage', CANCELLED: 'orders.cancel' },
  IN_TRANSIT: { DELIVERED: 'delivery.handle' },
  DELIVERED: {},
  CANCELLED: {},
};

export const DELIVERY_FEE = 10_000;
