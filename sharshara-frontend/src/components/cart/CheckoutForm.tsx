import Icon from '../ui/Icon';
import type { CheckoutData, CheckoutErrors } from './checkout';
import type { PaymentMethod } from '../../api/types';

const payments: { id: PaymentMethod; label: string; hint: string; icon: string }[] = [
  { id: 'PAYME', label: 'Payme', hint: 'Avtomatik', icon: 'credit_card' },
  { id: 'CLICK', label: 'Click', hint: 'Tezkor', icon: 'touch_app' },
  { id: 'UZUM', label: 'Uzum Bank', hint: 'Keshbek 3%', icon: 'account_balance_wallet' },
  { id: 'CASH', label: 'Kuryerga', hint: 'Naqd / Karta', icon: 'handshake' },
];

const branches = [
  { id: 'chilonzor', name: 'Chilonzor filiali' },
  { id: 'yunusobod', name: 'Yunusobod filiali' },
  { id: 'mirobod', name: 'Mirobod filiali' },
];

const inputCls =
  'w-full bg-surface-container px-3 py-2.5 rounded-xl font-body-md text-body-md text-on-surface font-medium placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary';

type Props = { value: CheckoutData; onChange: (v: CheckoutData) => void; errors: CheckoutErrors };

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-label-sm text-label-sm text-on-surface-variant">
        {label}
      </label>
      {children}
      {error && (
        <span id={`${id}-err`} className="font-label-sm text-label-sm text-error">
          {error}
        </span>
      )}
    </div>
  );
}

export default function CheckoutForm({ value, onChange, errors }: Props) {
  const set = <K extends keyof CheckoutData>(k: K) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });
  const err = (k: keyof CheckoutData) => (errors[k] ? `${inputCls} ring-2 ring-error` : inputCls);
  const aria = (k: keyof CheckoutData) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `co-${k}-err` : undefined });

  return (
    <>
      <div className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm">
        <div className="flex items-center justify-between pb-space-sm">
          <div className="flex items-center gap-space-xs">
            <Icon name="pin_drop" className="text-secondary-container text-[20px]" />
            <h2 className="font-headline-sm text-headline-sm text-primary">Yetkazib berish manzili</h2>
          </div>
          <select
            aria-label="Filial"
            className="bg-surface-container-high rounded-lg px-2 py-1 font-label-sm text-label-sm text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
            value={value.branchId}
            onChange={set('branchId')}
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm pt-space-xs">
          <Field id="co-district" label="Shahar & Tuman">
            <input id="co-district" className={inputCls} value={value.district} onChange={set('district')} autoComplete="address-level2" />
          </Field>
          <Field id="co-street" label="Ko‘cha va uy *" error={errors.street}>
            <input
              id="co-street"
              className={err('street')}
              value={value.street}
              onChange={set('street')}
              placeholder="Buyuk Ipak Yo‘li ko‘chasi, 42-uy"
              autoComplete="street-address"
              {...aria('street')}
            />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-space-sm pt-space-sm">
          <Field id="co-apartment" label="Kvartira">
            <input id="co-apartment" className={`${inputCls} text-center`} value={value.apartment} onChange={set('apartment')} />
          </Field>
          <Field id="co-floor" label="Qavat">
            <input id="co-floor" className={`${inputCls} text-center`} value={value.floor} onChange={set('floor')} />
          </Field>
          <Field id="co-intercom" label="Domofon kodi">
            <input id="co-intercom" className={`${inputCls} text-center`} value={value.intercom} onChange={set('intercom')} />
          </Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm pt-space-sm">
          <Field id="co-name" label="Mijoz ismi *" error={errors.name}>
            <input id="co-name" className={err('name')} value={value.name} onChange={set('name')} autoComplete="name" placeholder="Jasur Rahimov" {...aria('name')} />
          </Field>
          <Field id="co-phone" label="Bog‘lanish telefoni *" error={errors.phone}>
            <input
              id="co-phone"
              className={err('phone')}
              value={value.phone}
              onChange={set('phone')}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
              {...aria('phone')}
            />
          </Field>
        </div>
        <div className="pt-space-sm">
          <Field id="co-note" label="Kuryer uchun eslatma">
            <textarea
              id="co-note"
              rows={2}
              className={`${inputCls} resize-none`}
              value={value.courierNote}
              onChange={set('courierNote')}
              placeholder="Masalan: shlakbaum oldida qo‘ng‘iroq qiling"
            />
          </Field>
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm">
        <div className="flex items-center justify-between pb-space-sm">
          <div className="flex items-center gap-space-xs">
            <Icon name="payments" className="text-secondary-container text-[20px]" />
            <h2 className="font-headline-sm text-headline-sm text-primary">To‘lov usuli</h2>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant">Xavfsiz tranzaksiya</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm pt-space-xs" role="radiogroup" aria-label="To‘lov usuli">
          {payments.map((p) => {
            const active = value.paymentMethod === p.id;
            return (
              <label key={p.id} className="cursor-pointer">
                <input
                  className="peer sr-only"
                  name="payment_method"
                  type="radio"
                  value={p.id}
                  checked={active}
                  onChange={() => onChange({ ...value, paymentMethod: p.id })}
                />
                <div
                  className={`p-3 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1.5 shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-primary ${
                    active ? 'bg-primary-container text-on-primary' : 'bg-surface-container-low'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      active ? 'bg-secondary-container text-on-secondary' : 'bg-surface-container-lowest text-primary'
                    }`}
                  >
                    <Icon name={p.icon} className="text-[18px]" />
                  </div>
                  <span className="font-label-md text-label-md font-bold">{p.label}</span>
                  <span className="font-label-sm text-[10px] opacity-80">{active ? 'Tanlangan' : p.hint}</span>
                </div>
              </label>
            );
          })}
        </div>
        {value.paymentMethod !== 'CASH' && (
          <p className="mt-space-sm font-body-sm text-body-sm text-on-surface-variant flex items-start gap-1.5">
            <Icon name="info" className="text-[16px] text-outline mt-px" />
            Onlayn to‘lov tizimi hali ulanmagan: buyurtma “to‘lov kutilmoqda” holatida yaratiladi.
          </p>
        )}
      </div>
    </>
  );
}
