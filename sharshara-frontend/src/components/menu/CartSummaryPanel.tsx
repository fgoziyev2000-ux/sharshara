import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import { formatSom, useCart } from '../../state/cart';

/** Menyu sahifasining o'ng tomonidagi jonli savat xulosasi. */
export default function CartSummaryPanel() {
  const { lines, count, subtotal, deliveryFee, discount, total, setQty } = useCart();

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col gap-space-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="shopping_basket" className="text-secondary text-[22px]" />
          <h4 className="font-title text-title text-primary">Savatdagi Taomlar</h4>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary font-label-sm text-label-sm font-bold">{count} ta</span>
      </div>

      {lines.length === 0 ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant text-center py-4">
          Savat bo‘sh. Taom tanlang va “Savatga” tugmasini bosing.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low">
              <div className="min-w-0">
                <div className="font-body-md text-body-md text-primary font-bold truncate">{l.name}</div>
                {l.details && <div className="font-body-sm text-body-sm text-on-surface-variant truncate">{l.details}</div>}
              </div>
              <div className="text-right shrink-0">
                <span className="font-price-md text-price-md text-primary block">{formatSom(l.unitPrice * l.qty)}</span>
                <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant">
                  <button aria-label={`${l.name} — kamaytirish`} type="button" className="hover:text-secondary" onClick={() => setQty(l.key, l.qty - 1)}>
                    <Icon name="remove" className="text-[14px]" />
                  </button>
                  <span className="tabular-nums">{l.qty} dona</span>
                  <button aria-label={`${l.name} — ko‘paytirish`} type="button" className="hover:text-secondary" onClick={() => setQty(l.key, l.qty + 1)}>
                    <Icon name="add" className="text-[14px]" />
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-1.5 pt-1">
        <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant">
          <span>Oraliq jami:</span>
          <span className="font-price-md text-price-md text-on-surface">{formatSom(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between font-body-sm text-body-sm text-primary">
            <span>Chegirma:</span>
            <span className="font-price-md text-price-md">-{formatSom(discount)}</span>
          </div>
        )}
        <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant">
          <span>Yetkazib berish xizmati:</span>
          <span className="font-price-md text-price-md text-on-surface">{formatSom(deliveryFee)}</span>
        </div>
        <div className="flex justify-between items-center pt-2 mt-1">
          <div>
            <span className="font-label-sm text-label-sm text-on-surface-variant block uppercase tracking-wider">Umumiy to‘lov:</span>
            <span className="font-price-lg text-price-lg text-primary">{formatSom(total)}</span>
          </div>
          <span className="px-2 py-1 rounded bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm font-semibold">Tezkor yetkazish</span>
        </div>
      </div>

      {lines.length > 0 ? (
        <Link
          to="/savat"
          className="w-full h-12 rounded-xl bg-secondary-container hover:bg-secondary text-on-secondary font-label-md text-label-md font-bold flex items-center justify-between px-5 shadow-md hover:shadow-lg active:scale-[0.98] transition-all"
        >
          <span className="flex items-center gap-2">
            <Icon name="bolt" className="text-[20px]" />
            <span>Buyurtmani rasmiylashtirish</span>
          </span>
          <span className="font-price-md text-price-md">{formatSom(total)} →</span>
        </Link>
      ) : (
        <button disabled type="button" className="w-full h-12 rounded-xl bg-surface-container-high text-outline font-label-md text-label-md font-bold cursor-not-allowed">
          Buyurtmani rasmiylashtirish
        </button>
      )}
    </div>
  );
}
