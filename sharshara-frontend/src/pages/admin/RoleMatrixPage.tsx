import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import Toast, { type ToastData } from '../../components/ui/Toast';
import { api, ApiError } from '../../api/client';
import { useApi } from '../../api/useApi';
import { permissionLabel, roleLabel, type Permission, type Role } from '../../api/types';
import { useAuth } from '../../state/auth';

type RolesResponse = { permissions: Permission[]; roles: { role: Role; users: number; permissions: Permission[] }[] };

const groups: { title: string; icon: string; perms: Permission[] }[] = [
  { title: 'Buyurtmalar va kassa', icon: 'receipt_long', perms: ['orders.view', 'orders.manage', 'orders.cancel'] },
  { title: 'Oshxona va menyu', icon: 'skillet', perms: ['kitchen.update', 'menu.manage'] },
  { title: 'Yetkazib berish', icon: 'two_wheeler', perms: ['delivery.handle'] },
  { title: 'Xodimlar va xavfsizlik', icon: 'admin_panel_settings', perms: ['staff.view', 'staff.manage', 'roles.manage', 'reports.view'] },
];

/** Rol ruxsatlari matritsasi: rol tanlanadi, ruxsatlar belgilanadi va saqlanadi. */
export default function RoleMatrixPage() {
  const { can } = useAuth();
  const editable = can('roles.manage');
  const [params, setParams] = useSearchParams();
  const roles = useApi<RolesResponse>('/api/admin/roles');
  const selected = (params.get('rol') as Role) || 'MANAGER';
  const current = roles.data?.roles.find((r) => r.role === selected);
  // Tahrir qoralamasi: rol almashganda serverdagi holatdan qayta boshlanadi
  const [draft, setDraft] = useState<{ role: Role; perms: Permission[] } | null>(null);
  const perms = draft?.role === selected ? draft.perms : (current?.permissions ?? []);
  const dirty = !!current && [...perms].sort().join() !== [...current.permissions].sort().join();
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  const toggle = (p: Permission) => setDraft({ role: selected, perms: perms.includes(p) ? perms.filter((x) => x !== p) : [...perms, p] });

  const save = async () => {
    setSaving(true);
    try {
      await api(`/api/admin/roles/${selected}`, { method: 'PUT', body: { permissions: perms } });
      roles.mutate((d) => ({ ...d, roles: d.roles.map((r) => (r.role === selected ? { ...r, permissions: perms } : r)) }));
      setDraft(null);
      setToast({
        kind: 'success',
        title: 'Ruxsatlar muvaffaqiyatli saqlandi',
        message: `${roleLabel[selected]} roli uchun yangilangan huquqlar ${current?.users ?? 0} nafar xodim hisobiga darhol tatbiq etildi.`,
      });
    } catch (e) {
      setToast({
        kind: 'error',
        title: 'Ruxsatlarni saqlashda xatolik yuz berdi',
        message: e instanceof ApiError ? e.message : 'Server bilan bog‘lanib bo‘lmadi. O‘zgarishlar saqlanmadi.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="relative pt-16 bg-surface min-h-screen">
      {toast && <Toast {...toast} onClose={closeToast} onRetry={() => { closeToast(); void save(); }} />}
      <div className="p-6 md:p-8 max-w-[1100px] mx-auto w-full">
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-surface-container-high/60">
            <div>
              <div className="flex items-center gap-2">
                <Icon name="shield_person" className="text-[24px] text-secondary" />
                <h1 className="font-headline-sm text-headline-sm text-on-surface font-bold">Rol ruxsatlarini tahrirlash</h1>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Ruxsatlar shu roldagi barcha xodimlarga darhol tatbiq etiladi.
                {!editable && ' Sizda faqat ko‘rish huquqi bor.'}
              </p>
            </div>
            <Link to="/admin/xodimlar" aria-label="Orqaga" className="w-9 h-9 rounded-xl flex items-center justify-center text-on-surface-variant hover:bg-surface-container">
              <Icon name="close" className="text-[20px]" />
            </Link>
          </div>

          <div className="px-6 py-4 flex flex-wrap gap-2 bg-surface-container-low" role="tablist" aria-label="Rollar">
            {roles.data?.roles.map((r) => (
              <button
                key={r.role}
                role="tab"
                aria-selected={r.role === selected}
                type="button"
                onClick={() => setParams({ rol: r.role })}
                className={`px-3.5 py-2 rounded-xl font-label-md text-label-md flex items-center gap-2 transition-all ${
                  r.role === selected ? 'bg-primary-container text-on-primary font-bold shadow-sm' : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                }`}
              >
                {roleLabel[r.role]}
                <span className={`px-1.5 py-0.5 rounded font-label-sm text-[10px] ${r.role === selected ? 'bg-primary/40' : 'bg-surface-container-high'}`}>{r.users}</span>
              </button>
            ))}
          </div>

          {roles.loading && <p className="p-6 text-on-surface-variant">Yuklanmoqda…</p>}
          {roles.error && <p className="p-6 text-error">{roles.error}</p>}

          {current && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((g) => (
                <section key={g.title} className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-2">
                  <h2 className="font-title text-title text-primary flex items-center gap-2">
                    <Icon name={g.icon} className="text-[20px]" /> {g.title}
                  </h2>
                  {g.perms.map((p) => {
                    const locked = selected === 'ADMIN' && p === 'roles.manage';
                    return (
                      <label
                        key={p}
                        className={`flex items-start gap-3 p-2.5 rounded-lg bg-surface-container-lowest ${editable && !locked ? 'cursor-pointer hover:bg-surface-bright' : 'opacity-80'}`}
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 w-4 h-4 accent-primary"
                          checked={perms.includes(p)}
                          disabled={!editable || locked}
                          onChange={() => toggle(p)}
                        />
                        <span>
                          <span className="block font-body-md text-body-md font-semibold text-on-surface">{permissionLabel[p].label}</span>
                          <span className="block font-body-sm text-body-sm text-on-surface-variant">
                            {locked ? 'Admin o‘zini qulflab qo‘ymasligi uchun o‘chirib bo‘lmaydi' : permissionLabel[p].hint}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </section>
              ))}
            </div>
          )}

          {editable && current && (
            <div className="flex items-center justify-between gap-3 px-6 py-4 bg-surface-container-low border-t border-surface-container-high/60">
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                {perms.length} / {roles.data?.permissions.length} ruxsat belgilangan{dirty ? ' • saqlanmagan o‘zgarishlar bor' : ''}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!dirty || saving}
                  onClick={() => setDraft(null)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high font-label-md text-label-md font-semibold disabled:opacity-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="button"
                  disabled={!dirty || saving}
                  onClick={() => void save()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-on-secondary font-label-md text-label-md font-bold shadow-md disabled:opacity-50"
                >
                  <Icon name={saving ? 'progress_activity' : 'save'} className={`text-[18px] ${saving ? 'animate-spin' : ''}`} />
                  Ruxsatlarni saqlash
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
