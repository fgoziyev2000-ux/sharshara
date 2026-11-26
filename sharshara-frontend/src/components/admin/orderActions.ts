import type { OrderStatus, Permission, StaffOrder } from '../../api/types';

/** Backenddagi TRANSITIONS bilan bir xil: holat -> mumkin bo'lgan keyingi holatlar va kerakli ruxsat. */
const TRANSITIONS: Record<OrderStatus, Partial<Record<OrderStatus, Permission>>> = {
  RECEIVED: { PREPARING: 'kitchen.update', CANCELLED: 'orders.cancel' },
  PREPARING: { READY: 'kitchen.update', CANCELLED: 'orders.cancel' },
  READY: { DELIVERED: 'orders.manage', CANCELLED: 'orders.cancel' },
  IN_TRANSIT: {},
  DELIVERED: {},
  CANCELLED: {},
};

/** Oshxona kechikish chegarasi (daqiqa) — undan oshsa karta qizil belgilanadi */
export const SLA_MINUTES = 25;

export const actionLabel: Partial<Record<OrderStatus, { label: string; icon: string }>> = {
  PREPARING: { label: 'Tayyorlashni boshlash', icon: 'skillet' },
  READY: { label: 'Tayyor', icon: 'room_service' },
  DELIVERED: { label: 'Topshirildi', icon: 'done_all' },
  CANCELLED: { label: 'Bekor qilish', icon: 'cancel' },
};

/** Xodim ushbu buyurtma uchun bajara oladigan holat o'tishlari. */
export function availableActions(order: StaffOrder, can: (p: Permission) => boolean): OrderStatus[] {
  return (Object.entries(TRANSITIONS[order.status]) as [OrderStatus, Permission][])
    .filter(([to, perm]) => can(perm) && !(to === 'DELIVERED' && order.type === 'DELIVERY'))
    .map(([to]) => to);
}
