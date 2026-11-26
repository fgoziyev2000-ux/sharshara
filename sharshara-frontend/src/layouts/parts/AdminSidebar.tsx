import { NavLink, useNavigate } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import LogoMark from '../../components/ui/Logo';
import { adminNav } from '../../data/navigation';
import { roleLabel } from '../../api/types';
import { useAuth } from '../../state/auth';
import { initials } from '../../lib/format';

const itemBase = 'flex items-center px-3 py-2.5 rounded-xl transition-all';
const itemActive = 'bg-primary-container text-on-primary font-bold shadow-sm';
const itemIdle = 'font-label-md text-label-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface';

const branchName: Record<string, string> = { chilonzor: 'Chilonzor filiali', yunusobod: 'Yunusobod filiali', mirobod: 'Mirobod filiali' };

export default function AdminSidebar() {
  const { user, can, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-low z-50 flex flex-col pt-5 pb-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="px-6 mb-6 flex items-center gap-space-sm">
        <LogoMark />
        <span className="font-title text-title text-primary tracking-tight">SHARSHARA</span>
      </div>

      <div className="px-4 mb-4">
        <div className="w-full flex items-center gap-2 bg-surface-container-high px-3 py-2 rounded-xl">
          <span className="w-2 h-2 rounded-full bg-secondary-container"></span>
          <span className="flex flex-col flex-1 min-w-0">
            <span className="font-label-sm text-label-sm text-on-surface font-bold truncate">
              {user.branchId ? branchName[user.branchId] ?? user.branchId : 'Barcha filiallar'}
            </span>
            <span className="font-body-sm text-[11px] text-on-surface-variant">{roleLabel[user.role]}</span>
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto" aria-label="Boshqaruv bo‘limlari">
        {adminNav
          .filter((item) => !item.permission || can(item.permission))
          .map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `${itemBase} ${isActive ? itemActive : itemIdle}`}>
              <Icon name={item.icon} className="mr-3 text-[20px]" />
              {item.label}
            </NavLink>
          ))}
        <div className="pt-4 mt-4 border-t border-surface-container-high/60">
          <NavLink to="/" className={`${itemBase} ${itemIdle}`}>
            <Icon name="storefront" className="mr-3 text-[20px]" />
            Mijoz rejimiga o‘tish
          </NavLink>
        </div>
      </nav>

      <div className="px-4 pt-4 mt-auto border-t border-surface-container-high/60 flex items-center justify-between">
        <div className="flex items-center gap-space-xs min-w-0">
          <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-label-sm text-label-sm font-bold shrink-0">
            {initials(user.fullName)}
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-label-sm text-label-sm font-bold text-on-surface truncate">{user.fullName}</span>
            <span className="font-label-sm text-[10px] text-on-surface-variant">{roleLabel[user.role]}</span>
          </div>
        </div>
        <button
          aria-label="Chiqish"
          className="text-on-surface-variant hover:text-error transition-colors"
          type="button"
          onClick={() => {
            logout();
            navigate('/kirish');
          }}
        >
          <Icon name="logout" className="text-[18px]" />
        </button>
      </div>
    </aside>
  );
}
