import { useEffect, useState, type FormEvent } from 'react';
import Icon from '../ui/Icon';
import { api, ApiError } from '../../api/client';
import { roleLabel, type Role, type StaffUser } from '../../api/types';

type Props = {
  /** Tahrirlash uchun xodim; berilmasa — yangi xodim */
  user?: StaffUser | null;
  /** Joriy foydalanuvchining o'zi bo'lsa rol/holatni o'zgartirib bo'lmaydi */
  isSelf?: boolean;
  onClose: () => void;
  onSaved: (u: StaffUser, created: boolean) => void;
};

const branches = [
  { id: '', label: 'Barcha filiallar (markaziy ofis)' },
  { id: 'chilonzor', label: 'Chilonzor filiali' },
  { id: 'yunusobod', label: 'Yunusobod filiali' },
  { id: 'mirobod', label: 'Mirobod filiali' },
];

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-surface-container text-on-surface font-body-md text-body-md placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container';
const labelCls = 'block font-label-md text-label-md font-semibold text-on-surface mb-1.5';

/** Yangi xodim qo'shish / tahrirlash modali. */
export default function AddStaffModal({ user, isSelf, onClose, onSaved }: Props) {
  const editing = !!user;
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    phone: user?.phone ?? '+998 ',
    email: user?.email ?? '',
    role: (user?.role ?? 'WAITER') as Role,
    branchId: user?.branchId ?? 'chilonzor',
    vehicle: user?.vehicle ?? '',
    password: '',
    isActive: user?.isActive ?? true,
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing && form.password.length < 8) return setError('Parol kamida 8 belgi bo‘lishi kerak');
    setBusy(true);
    setError(null);
    const body = {
      fullName: form.fullName.trim(),
      phone: form.phone,
      email: form.email.trim() || undefined,
      role: form.role,
      branchId: form.branchId || null,
      vehicle: form.role === 'COURIER' ? form.vehicle.trim() || undefined : undefined,
      ...(form.password ? { password: form.password } : {}),
      ...(editing && !isSelf ? { isActive: form.isActive } : {}),
    };
    if (editing && isSelf) delete (body as Partial<typeof body>).role;
    try {
      const saved = editing
        ? await api<StaffUser>(`/api/admin/users/${user.id}`, { method: 'PATCH', body })
        : await api<StaffUser>('/api/admin/users', { body });
      onSaved(saved, !editing);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Saqlab bo‘lmadi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="staff-modal-title">
      <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm" onClick={onClose}></div>
      <form
        onSubmit={submit}
        className="relative bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-high/80 w-full max-w-[680px] overflow-hidden z-10 flex flex-col my-auto"
        noValidate
      >
        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-surface-container-high/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Icon name={editing ? 'manage_accounts' : 'person_add'} className="text-[24px] text-secondary" />
              <h2 id="staff-modal-title" className="font-headline-sm text-headline-sm text-on-surface font-bold">
                {editing ? 'Xodimni tahrirlash' : 'Yangi xodim qo‘shish'}
              </h2>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Profil, filial va rolni belgilash. Huquqlar roldan olinadi.</p>
          </div>
          <button aria-label="Yopish" className="w-9 h-9 rounded-xl flex items-center justify-center text-on-surface-variant hover:bg-surface-container" type="button" onClick={onClose}>
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>

        <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="sf-name" className={labelCls}>
              F.I.Sh. *
            </label>
            <input id="sf-name" className={inputCls} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Masalan: Jamshid Usmonov" required />
          </div>
          <div>
            <label htmlFor="sf-phone" className={labelCls}>
              Telefon raqami *
            </label>
            <input id="sf-phone" type="tel" inputMode="tel" className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="sf-email" className={labelCls}>
              E-mail <span className="text-on-surface-variant font-normal">(ixtiyoriy)</span>
            </label>
            <input id="sf-email" type="email" className={inputCls} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="xodim@sharshara.uz" />
          </div>
          <div>
            <label htmlFor="sf-role" className={labelCls}>
              Asosiy rol *
            </label>
            <select id="sf-role" className={inputCls} value={form.role} disabled={isSelf} onChange={(e) => set('role', e.target.value as Role)}>
              {(Object.keys(roleLabel) as Role[]).map((r) => (
                <option key={r} value={r}>
                  {roleLabel[r]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sf-branch" className={labelCls}>
              Biriktirilgan filial
            </label>
            <select id="sf-branch" className={inputCls} value={form.branchId} onChange={(e) => set('branchId', e.target.value)}>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
          {form.role === 'COURIER' && (
            <div className="md:col-span-2">
              <label htmlFor="sf-vehicle" className={labelCls}>
                Transport
              </label>
              <input id="sf-vehicle" className={inputCls} value={form.vehicle} onChange={(e) => set('vehicle', e.target.value)} placeholder="Spark • 01 A 777 BA" />
            </div>
          )}
          <div className="md:col-span-2">
            <label htmlFor="sf-password" className={labelCls}>
              {editing ? 'Yangi parol (o‘zgartirmaslik uchun bo‘sh qoldiring)' : 'Boshlang‘ich parol * (kamida 8 belgi)'}
            </label>
            <input
              id="sf-password"
              type="password"
              autoComplete="new-password"
              className={inputCls}
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              minLength={8}
            />
          </div>
          {editing && !isSelf && (
            <label className="md:col-span-2 flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-primary" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
              <span className="font-body-md text-body-md text-on-surface">Hisob faol (o‘chirilsa xodim tizimga kira olmaydi)</span>
            </label>
          )}
          {error && (
            <p role="alert" className="md:col-span-2 flex items-center gap-1.5 text-error font-label-md text-label-md">
              <Icon name="error" className="text-[18px]" /> {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-surface-container-low border-t border-surface-container-high/60">
          <button className="px-5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold" type="button" onClick={onClose}>
            Bekor qilish
          </button>
          <button
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary hover:bg-on-secondary-fixed-variant text-on-secondary font-label-md text-label-md font-bold shadow-md active:scale-95 transition-all disabled:opacity-60"
            type="submit"
            disabled={busy}
          >
            <Icon name={busy ? 'progress_activity' : 'how_to_reg'} className={`text-[20px] ${busy ? 'animate-spin' : ''}`} />
            {editing ? 'Saqlash' : 'Xodimni saqlash va faollashtirish'}
          </button>
        </div>
      </form>
    </div>
  );
}
