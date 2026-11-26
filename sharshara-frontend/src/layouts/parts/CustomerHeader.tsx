import { Link, NavLink } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import LogoMark from '../../components/ui/Logo';
import { AVATAR_URL, customerNav } from '../../data/navigation';
import { formatSom, useCart } from '../../state/cart';

const linkBase = 'px-3 py-2 rounded-lg transition-colors whitespace-nowrap';
const linkActive = 'bg-primary-container text-on-primary font-bold shadow-sm';
const linkIdle = 'font-label-md text-label-md text-on-surface-variant hover:text-on-surface';

export default function CustomerHeader() {
  const { count, subtotal } = useCart();

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md shrink-0">
          <Link to="/" className="flex items-center gap-space-sm">
            <LogoMark />
            <span className="font-title text-title text-primary tracking-tight">SHARSHARA.UZ</span>
          </Link>
          <button
            className="hidden xl:flex items-center gap-space-xs bg-surface-container px-3 py-1.5 rounded-full text-on-surface hover:bg-surface-container-high transition-colors"
            type="button"
          >
            <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
            <span className="font-label-sm text-label-sm">Toshkent, Chilonzor filiali</span>
            <Icon name="expand_more" className="text-[16px] text-on-surface-variant" />
          </button>
        </div>

        <nav className="hidden lg:flex items-center gap-1 overflow-x-auto py-1">
          {customerNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-space-sm shrink-0">
          <button
            className="hidden 2xl:flex items-center gap-space-xs bg-surface-container-low px-3 py-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors max-w-[220px]"
            type="button"
          >
            <Icon name="location_on" className="text-[18px] text-secondary" />
            <span className="font-label-sm text-label-sm truncate">Mirzo Ulug‘bek, Buyuk Ipak Yo‘li 42</span>
          </button>
          <button
            aria-label="Qidiruv"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
            type="button"
          >
            <Icon name="search" className="text-[20px]" />
          </button>
          <button
            aria-label="Bildirishnomalar"
            className="relative w-10 h-10 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
            type="button"
          >
            <Icon name="notifications" className="text-[20px]" />
            <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-secondary-container text-on-secondary font-label-sm text-[10px] leading-4 flex items-center justify-center font-bold">
              3
            </span>
          </button>
          <Link
            to="/savat"
            className="flex items-center gap-space-xs bg-secondary-container text-on-secondary px-3 py-2 rounded-xl hover:bg-secondary transition-colors shadow-sm"
          >
            <Icon name="shopping_bag" className="text-[18px]" />
            <span className="font-price-md text-price-md whitespace-nowrap">
              {count} ta • {formatSom(subtotal)}
            </span>
          </Link>
          <div className="flex items-center gap-space-xs pl-space-xs">
            <img alt="Profil" className="w-8 h-8 rounded-full object-cover" src={AVATAR_URL} />
            <div className="hidden md:flex flex-col text-left">
              <span className="font-label-sm text-label-sm text-on-surface font-bold leading-tight">Abdulla K.</span>
              <span className="font-label-sm text-[10px] text-on-surface-variant leading-tight">Boshqaruvchi</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
