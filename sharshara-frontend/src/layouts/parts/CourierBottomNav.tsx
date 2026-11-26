import { NavLink } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import { courierNav } from '../../data/navigation';

export default function CourierBottomNav() {
  return (
    <nav className="fixed bottom-0 w-full z-50 pb-safe bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(20,62,44,0.06)]">
      <div className="flex justify-around items-center h-20 px-space-xs">
        {courierNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 w-16 h-14 transition-colors ${
                isActive ? 'text-secondary font-bold' : 'text-on-surface-variant'
              }`
            }
          >
            <Icon name={item.icon} className="text-[24px]" />
            <span className="font-label-sm text-label-sm">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
