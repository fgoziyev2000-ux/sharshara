import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import Toast, { type ToastData } from '../../components/ui/Toast';
import AddStaffModal from '../../components/admin/AddStaffModal';
import { useApi } from '../../api/useApi';
import { roleLabel, type Permission, type Role, type StaffUser } from '../../api/types';
import { useAuth } from '../../state/auth';
import { formatPhone, initials } from '../../lib/format';

type RolesResponse = { permissions: Permission[]; roles: { role: Role; users: number; permissions: Permission[] }[] };

const branchName: Record<string, string> = { chilonzor: 'Chilonzor', yunusobod: 'Yunusobod', mirobod: 'Mirobod' };
const roleTone: Record<Role, string> = {
  ADMIN: 'bg-primary-container text-on-primary',
  MANAGER: 'bg-primary-fixed text-on-primary-fixed',
  WAITER: 'bg-surface-container-high text-on-surface',
  COOK: 'bg-tertiary-fixed text-on-tertiary-fixed',
  COURIER: 'bg-secondary-fixed text-on-secondary-fixed',
};
const tabs: { id: 'all' | Role | 'office'; label: string; match: (u: StaffUser) => boolean }[] = [
  { id: 'all', label: 'Barcha xodimlar', match: () => true },
  { id: 'office', label: 'Admin & Menejerlar', match: (u) => u.role === 'ADMIN' || u.role === 'MANAGER' },
  { id: 'COOK', label: 'Oshxona', match: (u) => u.role === 'COOK' },
  { id: 'WAITER', label: 'Zal & Kassa', match: (u) => u.role === 'WAITER' },
  { id: 'COURIER', label: 'Kuryerlar', match: (u) => u.role === 'COURIER' },
];

function StatCard({ label, value, hint, icon }: { label: string; value: string | number; hint: string; icon: string }) {
  return (
    <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{label}</span>
        <span className="w-9 h-9 rounded-xl bg-primary-fixed/50 text-primary-container flex items-center justify-center">
          <Icon name={icon} className="text-[20px]" />
        </span>
      </div>
      <div className="mt-4 font-headline-lg text-headline-lg text-primary tabular-nums">{value}</div>
      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{hint}</p>
    </div>
  );
}

export default function StaffPage() {
  const { user: me, can } = useAuth();
  const users = useApi<StaffUser[]>('/api/admin/users');
  const roles = useApi<RolesResponse>('/api/admin/roles');
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('all');
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState('');
  const [status, setStatus] = useState<'' | 'active' | 'inactive'>('');
  const [editing, setEditing] = useState<StaffUser | null | 'new'>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const manage = can('staff.manage');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchTab = tabs.find((t) => t.id === tab)!.match;
    return (users.data ?? []).filter(
      (u) =>
        matchTab(u) &&
        (!branch || u.branchId === branch) &&
        (!status || (status === 'active' ? u.isActive : !u.isActive)) &&
        (!q || `${u.fullName} ${u.phone} ${u.email ?? ''}`.toLowerCase().includes(q)),
    );
  }, [users.data, tab, query, branch, status]);

  const all = users.data ?? [];
  const [lastWeek] = useState(() => Date.now() - 7 * 86_400_000);

  return (
    <main className="relative pt-16 bg-surface min-h-screen">
      {editing && (
        <AddStaffModal
          user={editing === 'new' ? null : editing}
          isSelf={editing !== 'new' && editing.id === me?.id}
          onClose={() => setEditing(null)}
          onSaved={(u, created) => {
            users.mutate((d) => (created ? [...d, u] : d.map((x) => (x.id === u.id ? u : x))));
            roles.reload();
            setEditing(null);
            setToast({
              kind: 'success',
              title: created ? 'Yangi xodim qo‘shildi' : 'O‘zgarishlar saqlandi',
              message: `${u.fullName} — ${roleLabel[u.role]}. Huquqlar darhol tatbiq etildi.`,
            });
          }}
        />
      )}
      {toast && <Toast {...toast} onClose={closeToast} />}

      <div className="p-6 md:p-8 space-y-8 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Admin tizimi • Foydalanuvchilar va xavfsizlik
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Foydalanuvchilar va Rollar Boshqaruvi</h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">Tizim xodimlari, rollar matritsasi va filiallar bo‘yicha mas’ullar.</p>
          </div>
          <div className="flex items-center flex-wrap gap-3">
            <Link
              to="/admin/xodimlar/rollar"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md shadow-sm"
            >
              <Icon name="tune" className="text-[19px]" /> Rollar sozlamalari
            </Link>
            {manage && (
              <button
                type="button"
                onClick={() => setEditing('new')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary hover:bg-on-secondary-fixed-variant text-on-secondary font-label-md text-label-md shadow-md active:scale-95 transition-all"
              >
                <Icon name="person_add" className="text-[20px]" /> Yangi xodim qo‘shish
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Jami xodimlar" value={`${all.length} nafar`} hint={`${all.filter((u) => u.isActive).length} nafari faol`} icon="groups" />
          <StatCard label="Smenadagi kuryerlar" value={`${all.filter((u) => u.role === 'COURIER' && u.onShift).length} nafar`} hint="Hozir buyurtma qabul qilmoqda" icon="two_wheeler" />
          <StatCard label="Rollar soni" value={`${roles.data?.roles.length ?? '—'} ta`} hint="Admin, menejer, oshpaz, ofitsiant, kuryer" icon="badge" />
          <StatCard label="Yangi profillar" value={`${all.filter((u) => new Date(u.createdAt).getTime() > lastWeek).length} ta`} hint="Oxirgi 7 kunda qo‘shilgan" icon="person_add" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-8 bg-surface-container-lowest rounded-2xl shadow-sm p-5 flex flex-col gap-4">
            <div className="flex flex-wrap gap-2" role="tablist">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-2 rounded-xl font-label-md text-label-md transition-all ${
                    tab === t.id ? 'bg-primary-container text-on-primary font-bold shadow-sm' : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {t.label} ({all.filter(t.match).length})
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" />
                <input
                  aria-label="Xodimlardan qidirish"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Ism, telefon yoki e-mail..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <select aria-label="Filial" className="px-3 py-2 rounded-xl bg-surface-container-low font-label-md text-label-md" value={branch} onChange={(e) => setBranch(e.target.value)}>
                <option value="">Barcha filiallar</option>
                {Object.entries(branchName).map(([id, n]) => (
                  <option key={id} value={id}>
                    {n}
                  </option>
                ))}
              </select>
              <select aria-label="Holati" className="px-3 py-2 rounded-xl bg-surface-container-low font-label-md text-label-md" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                <option value="">Barcha holatlar</option>
                <option value="active">Faol</option>
                <option value="inactive">Bloklangan</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-l-lg">Xodim</th>
                    <th className="py-3 px-3">Telefon</th>
                    <th className="py-3 px-3">Asosiy rol</th>
                    <th className="py-3 px-3">Filial</th>
                    <th className="py-3 px-3">Holati</th>
                    <th className="py-3 px-4 text-right rounded-r-lg">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container/60 font-body-md text-body-md">
                  {users.loading && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-on-surface-variant">
                        Yuklanmoqda…
                      </td>
                    </tr>
                  )}
                  {users.error && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-error">
                        {users.error}
                      </td>
                    </tr>
                  )}
                  {users.data && list.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-on-surface-variant">
                        Xodim topilmadi
                      </td>
                    </tr>
                  )}
                  {list.map((u) => (
                    <tr key={u.id} className={`hover:bg-surface-container/40 ${u.isActive ? '' : 'opacity-60'}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-label-sm text-label-sm font-bold shrink-0">
                            {initials(u.fullName)}
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold text-on-surface truncate">
                              {u.fullName} {u.id === me?.id && <span className="font-label-sm text-label-sm text-secondary">(siz)</span>}
                            </p>
                            <p className="font-body-sm text-body-sm text-on-surface-variant truncate">{u.email ?? u.vehicle ?? '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-body-sm text-body-sm whitespace-nowrap">{formatPhone(u.phone)}</td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold whitespace-nowrap ${roleTone[u.role]}`}>{roleLabel[u.role]}</span>
                      </td>
                      <td className="py-3 px-3 font-body-sm text-body-sm">{u.branchId ? branchName[u.branchId] : 'Markaziy'}</td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1.5 font-label-sm text-label-sm font-bold ${u.isActive ? 'text-[#236B32]' : 'text-error'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-[#236B32]' : 'bg-error'}`}></span>
                          {u.isActive ? (u.role === 'COURIER' ? (u.onShift ? 'Smenada' : 'Faol') : 'Faol') : 'Bloklangan'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {manage ? (
                          <button
                            type="button"
                            aria-label={`${u.fullName} — tahrirlash`}
                            onClick={() => setEditing(u)}
                            className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary"
                          >
                            <Icon name="edit" className="text-[18px]" />
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {list.length} / {all.length} xodim ko‘rsatilmoqda
            </p>
          </section>

          <aside className="xl:col-span-4 bg-surface-container-lowest rounded-2xl shadow-sm p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title text-primary font-bold flex items-center gap-2">
                <Icon name="shield_person" className="text-[20px]" /> Rollar Matritsasi
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-[11px] font-bold">{roles.data?.roles.length ?? 0} faol</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Har bir rol uchun ruxsatlar soni va shu roldagi faol xodimlar.</p>
            {roles.data?.roles.map((r) => (
              <Link
                key={r.role}
                to={`/admin/xodimlar/rollar?rol=${r.role}`}
                className="p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between"
              >
                <div>
                  <p className="font-body-md text-body-md font-bold text-on-surface">{roleLabel[r.role]}</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {r.permissions.length} / {roles.data?.permissions.length ?? 0} ruxsat
                  </p>
                </div>
                <span className="font-label-sm text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-container-high">{r.users} kishi</span>
              </Link>
            ))}
          </aside>
        </div>
      </div>
    </main>
  );
}
