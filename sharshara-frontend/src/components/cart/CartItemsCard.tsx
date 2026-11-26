import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import { formatSom, useCart } from '../../state/cart';
import { ApiError } from '../../api/client';

/** "Buyurtma tarkibi" kartasi: savat qatorlari, miqdor boshqaruvi va promokod. */
export default function CartItemsCard() {
  const { lines, count, setQty, removeLine, promo, applyPromo, removePromo } = useCart();
  const [code, setCode] = useState(promo?.code ?? '');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const submitPromo = async () => {
    setChecking(true);
    try {
      await applyPromo(code);
      setPromoError(null);
    } catch (e) {
      setPromoError(e instanceof ApiError ? e.message : 'Promokodni tekshirib bo‘lmadi');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm">
      <div className="flex items-center justify-between pb-space-md">
        <div className="flex items-center gap-space-xs">
          <Icon name="shopping_basket" className="text-secondary-container text-[20px]" />
          <h2 className="font-headline-sm text-headline-sm text-primary">Buyurtma tarkibi</h2>
        </div>
        <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-full font-bold">{count} ta taom</span>
      </div>

      {lines.length === 0 ? (
        <div className="flex flex-col items-center gap-space-sm py-space-lg text-center">
          <div className="w-14 h-14 rounded-2xl bg-surface-container flex items-center justify-center text-outline">
            <Icon name="remove_shopping_cart" className="text-[28px]" />
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">Savatingiz hozircha bo‘sh.</p>
          <Link
            to="/menyu"
            className="px-5 py-2.5 rounded-xl bg-secondary-container hover:bg-secondary text-on-secondary font-label-md text-label-md font-bold transition-colors"
          >
            Menyuga o‘tish
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-space-sm">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-space-md p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors">
              <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 shadow-sm bg-surface-container">
                {l.image ? (
                  <img className="w-full h-full object-cover" src={l.image} alt="" loading="lazy" />
                ) : (
                  <Icon name="restaurant" className="w-full h-full flex items-center justify-center text-outline" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-space-xs">
                  <h3 className="font-title text-title text-on-surface truncate">{l.name}</h3>
                  <span className="font-price-md text-price-md text-primary shrink-0">{formatSom(l.unitPrice * l.qty)}</span>
                </div>
                <div className="flex items-center gap-space-xs mt-0.5 flex-wrap">
                  {l.details && (
                    <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-[10px]">{l.details}</span>
                  )}
                  {l.note && (
                    <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-label-sm text-[10px] truncate max-w-full">
                      Izoh: {l.note}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{formatSom(l.unitPrice)} / dona</span>
                  <div className="flex items-center gap-2">
                    <button
                      aria-label={`${l.name} — o‘chirish`}
                      className="text-outline hover:text-error transition-colors"
                      type="button"
                      onClick={() => removeLine(l.key)}
                    >
                      <Icon name="delete" className="text-[18px]" />
                    </button>
                    <div className="flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded-lg shadow-sm">
                      <button
                        aria-label={`${l.name} — kamaytirish`}
                        className="text-on-surface-variant hover:text-secondary-container transition-colors"
                        type="button"
                        onClick={() => setQty(l.key, l.qty - 1)}
                      >
                        <Icon name="remove" className="text-[16px]" />
                      </button>
                      <span className="font-label-md text-label-md px-1.5 font-bold tabular-nums" aria-live="polite">
                        {l.qty}
                      </span>
                      <button
                        aria-label={`${l.name} — ko‘paytirish`}
                        className="text-on-surface-variant hover:text-secondary-container transition-colors"
                        type="button"
                        onClick={() => setQty(l.key, l.qty + 1)}
                      >
                        <Icon name="add" className="text-[16px]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {lines.length > 0 && (
        <div className="mt-space-md pt-space-sm">
          <label className="font-label-md text-label-md text-on-surface block mb-1.5" htmlFor="promoCode">
            Promokod yoki vaucher
          </label>
          <form
            className="flex items-center gap-space-xs"
            onSubmit={(e) => {
              e.preventDefault();
              if (promo) {
                removePromo();
                setCode('');
              } else void submitPromo();
            }}
          >
            <div className="relative flex-1">
              <Icon name="sell" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-primary-container" />
              <input
                id="promoCode"
                className={`w-full bg-surface-container px-3 pl-10 py-2.5 rounded-xl font-label-md text-label-md text-on-surface font-bold outline-none focus:ring-2 focus:ring-primary uppercase ${
                  promoError ? 'ring-2 ring-error' : ''
                }`}
                type="text"
                placeholder="Masalan: SHARSHARA2024"
                value={code}
                readOnly={!!promo}
                aria-invalid={!!promoError}
                onChange={(e) => {
                  setCode(e.target.value);
                  setPromoError(null);
                }}
              />
              {promo && <Icon name="check_circle" className="absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-primary" />}
            </div>
            <button
              className="bg-primary-container text-on-primary px-4 py-2.5 rounded-xl font-label-md text-label-md hover:bg-primary transition-colors shrink-0 disabled:opacity-50"
              type="submit"
              disabled={checking || (!promo && !code.trim())}
            >
              {promo ? 'Bekor qilish' : checking ? 'Tekshirilmoqda…' : 'Qo‘llash'}
            </button>
          </form>
          {promo && (
            <div className="flex items-center gap-1.5 mt-2 text-primary font-label-sm text-label-sm">
              <Icon name="verified" className="text-[16px]" />
              <span>
                Promokod faollashtirildi: <strong>-{formatSom(promo.discount)}</strong> maxsus taom chegirmasi!
              </span>
            </div>
          )}
          {promoError && (
            <p className="flex items-center gap-1.5 mt-2 text-error font-label-sm text-label-sm" role="alert">
              <Icon name="error" className="text-[16px]" /> {promoError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
