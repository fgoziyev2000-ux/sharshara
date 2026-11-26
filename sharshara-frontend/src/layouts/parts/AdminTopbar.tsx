import Icon from '../../components/ui/Icon';
import { useAuth } from '../../state/auth';
import { initials } from '../../lib/format';

type Props = { title: string; badge?: string };

export default function AdminTopbar({ title, badge }: Props) {
  const { user } = useAuth();
  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-8">
      <div className="flex items-center gap-space-sm">
        <span className="font-title text-title text-primary">{title}</span>
        {badge && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-[11px] bg-primary-fixed text-on-primary-fixed">{badge}</span>
        )}
      </div>
      {user && (
        <div className="flex items-center gap-space-xs">
          <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-label-sm text-label-sm font-bold">
            {initials(user.fullName)}
          </span>
          <span className="font-label-sm text-label-sm text-on-surface font-semibold hidden md:inline">{user.fullName}</span>
          <Icon name="verified_user" className="text-[18px] text-primary hidden md:inline" />
        </div>
      )}
    </header>
  );
}
