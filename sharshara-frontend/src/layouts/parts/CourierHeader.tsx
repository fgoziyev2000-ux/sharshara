import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import { useAuth } from '../../state/auth';
import { initials } from '../../lib/format';

const branchName: Record<string, string> = { chilonzor: 'Chilonzor filiali', yunusobod: 'Yunusobod filiali', mirobod: 'Mirobod filiali' };

export default function CourierHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  if (!user) return null;

  return (
    <header className="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 px-gutter flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-label-sm text-label-sm text-secondary tracking-wider uppercase font-bold">Kuryer ilovasi</span>
          <div className="flex items-center gap-1 mt-0.5">
            <Icon name="storefront" className="text-primary-container text-[16px]" />
            <span className="font-title text-title text-primary">{user.branchId ? branchName[user.branchId] : 'Barcha filiallar'}</span>
          </div>
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label="Profil menyusi"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-md text-label-md font-bold"
          >
            {initials(user.fullName)}
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 w-56 bg-surface-container-lowest rounded-xl shadow-lg p-2 flex flex-col">
              <span className="px-3 py-2 font-label-md text-label-md text-on-surface font-bold">{user.fullName}</span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/kirish');
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-error font-label-md text-label-md hover:bg-error-container"
              >
                <Icon name="logout" className="text-[18px]" /> Chiqish
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
