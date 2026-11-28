import { usePageMeta } from '../lib/usePageMeta';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import LogoMark from '../components/ui/Logo';
import { ApiError } from '../api/client';
import { homeFor, useAuth } from '../state/auth';

/** Xodimlar uchun kirish (admin, menejer, oshpaz, ofitsiant, kuryer). */
export default function LoginPage() {
  usePageMeta({ title: 'Xodimlar kabineti', noindex: true });
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [phone, setPhone] = useState('+998 ');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  if (user) return <Navigate to={from ?? homeFor(user.role)} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const u = await login(phone, password);
      navigate(from ?? homeFor(u.role), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Kirib bo‘lmadi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-space-sm mb-space-lg">
          <LogoMark />
          <span className="font-title text-title text-primary tracking-tight">SHARSHARA.UZ</span>
        </Link>
        <form onSubmit={submit} className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-md flex flex-col gap-space-md" noValidate>
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">Xodimlar kabineti</span>
            <h1 className="font-headline-md text-headline-md text-primary mt-1">Tizimga kirish</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Admin, menejer, oshxona va kuryerlar uchun.</p>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="login-phone" className="font-label-md text-label-md text-on-surface">
              Telefon raqami
            </label>
            <input
              id="login-phone"
              type="tel"
              inputMode="tel"
              autoComplete="username"
              className="w-full h-12 px-3 rounded-xl bg-surface-container text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="login-password" className="font-label-md text-label-md text-on-surface">
              Parol
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPwd ? 'text' : 'password'}
                autoComplete="current-password"
                className="w-full h-12 pl-3 pr-11 rounded-xl bg-surface-container text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label={showPwd ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
              >
                <Icon name={showPwd ? 'visibility_off' : 'visibility'} className="text-[20px]" />
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="flex items-center gap-1.5 text-error font-label-md text-label-md">
              <Icon name="error" className="text-[18px]" /> {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || !password}
            className="h-12 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-bold flex items-center justify-center gap-2 hover:bg-primary transition-colors disabled:opacity-60"
          >
            <Icon name={busy ? 'progress_activity' : 'login'} className={`text-[20px] ${busy ? 'animate-spin' : ''}`} />
            {busy ? 'Tekshirilmoqda…' : 'Kirish'}
          </button>
        </form>
        <p className="text-center mt-space-md font-body-sm text-body-sm text-on-surface-variant">
          Mijozmisiz?{' '}
          <Link to="/menyu" className="text-secondary font-semibold hover:underline">
            Menyuga o‘tish
          </Link>
        </p>
      </div>
    </main>
  );
}
