import { statusLabel, type OrderStatus } from '../../api/types';

/** DESIGN.md "Order Status Token Mapping" bo'yicha ranglar. */
const tone: Record<OrderStatus, { bg: string; fg: string; dot: string; live?: boolean }> = {
  RECEIVED: { bg: 'bg-[#EBF3EF]', fg: 'text-[#1B4D36]', dot: 'bg-[#1B4D36]' },
  PREPARING: { bg: 'bg-[#FEF6EC]', fg: 'text-[#B25E00]', dot: 'bg-[#B25E00]', live: true },
  READY: { bg: 'bg-[#EFF5FA]', fg: 'text-[#1A567E]', dot: 'bg-[#1A567E]' },
  IN_TRANSIT: { bg: 'bg-[#FDEEE9]', fg: 'text-[#C43F17]', dot: 'bg-[#C43F17]', live: true },
  DELIVERED: { bg: 'bg-[#EBF6EC]', fg: 'text-[#236B32]', dot: 'bg-[#236B32]' },
  CANCELLED: { bg: 'bg-error-container', fg: 'text-on-error-container', dot: 'bg-error' },
};

export default function StatusPill({ status }: { status: OrderStatus }) {
  const t = tone[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold whitespace-nowrap ${t.bg} ${t.fg}`}>
      <span className="relative flex h-1.5 w-1.5">
        {t.live && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${t.dot}`}></span>}
        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${t.dot}`}></span>
      </span>
      {statusLabel[status]}
    </span>
  );
}
