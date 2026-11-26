import { useState } from 'react';
import Icon from '../ui/Icon';
import { unitPriceOf, type MenuDish } from '../../data/menu';
import { formatSom, useCart } from '../../state/cart';

type Props = { dish: MenuDish; onClose: () => void; onAdded: (name: string) => void };

/**
 * "Faol tanlov tafsiloti" paneli: porsiya, qo'shimchalar, izoh va miqdor.
 * Ota komponent `key={dish.id}` beradi, shuning uchun taom almashganda holat qaytadan boshlanadi.
 */
export default function DishCustomizer({ dish, onClose, onAdded }: Props) {
  const { addLine } = useCart();
  const [portionId, setPortionId] = useState(dish.portions[0].id);
  const [addonIds, setAddonIds] = useState<string[]>(dish.defaultAddons ?? []);
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);

  const unitPrice = unitPriceOf(dish, portionId, addonIds);
  const portion = dish.portions.find((p) => p.id === portionId) ?? dish.portions[0];
  const chosenAddons = (dish.addons ?? []).filter((a) => addonIds.includes(a.id));

  const toggleAddon = (id: string) => setAddonIds((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  const handleAdd = () => {
    const sortedAddons = [...addonIds].sort();
    addLine({
      dishId: dish.id,
      name: dish.name,
      image: dish.image,
      portionId,
      addonIds: sortedAddons,
      unitPrice,
      qty,
      optionKey: sortedAddons.length ? `${portionId}+${sortedAddons.join(',')}` : portionId,
      details: [portion.label, chosenAddons.length ? `+ ${chosenAddons.map((a) => a.label).join(', ')}` : '']
        .filter(Boolean)
        .join(' • '),
      note: note.trim() || undefined,
    });
    onAdded(dish.name);
    setQty(1);
    setNote('');
  };

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-md flex flex-col gap-space-md">
      <div className="flex items-start justify-between gap-space-xs">
        <div>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">Faol Tanlov Tafsiloti</span>
          <h3 className="font-headline-sm text-headline-sm text-primary tracking-tight mt-0.5">{dish.name}</h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{dish.short}</p>
        </div>
        <button aria-label="Tanlovni yopish" className="text-outline hover:text-on-surface p-1 rounded-lg" type="button" onClick={onClose}>
          <Icon name="close" className="text-[20px]" />
        </button>
      </div>

      <fieldset>
        <legend className="font-label-md text-label-md text-primary font-bold block mb-2">Porsiya tanlang:</legend>
        <div className="grid grid-cols-1 gap-2">
          {dish.portions.map((p) => {
            const active = p.id === portionId;
            return (
              <label
                key={p.id}
                className={`flex items-center justify-between p-3 rounded-xl bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors ${
                  active ? 'ring-2 ring-primary' : ''
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    className="w-4 h-4 accent-primary cursor-pointer"
                    name={`portion-${dish.id}`}
                    type="radio"
                    checked={active}
                    onChange={() => setPortionId(p.id)}
                  />
                  <span className={`font-body-md text-body-md text-on-surface ${active ? 'font-semibold' : ''}`}>{p.label}</span>
                </span>
                <span className={`font-price-md text-price-md ${active ? 'text-primary' : 'text-on-surface-variant'}`}>{formatSom(p.price)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {dish.addons && dish.addons.length > 0 && (
        <fieldset>
          <legend className="font-label-md text-label-md text-primary font-bold block mb-2">Qo‘shimchalar:</legend>
          <div className="flex flex-col gap-2">
            {dish.addons.map((a) => (
              <label
                key={a.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low/60 hover:bg-surface-container-low cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2">
                  <input
                    className="w-4 h-4 rounded accent-primary cursor-pointer"
                    type="checkbox"
                    checked={addonIds.includes(a.id)}
                    onChange={() => toggleAddon(a.id)}
                  />
                  <span className="font-body-sm text-body-sm text-on-surface">{a.label}</span>
                </span>
                <span className="font-label-md text-label-md text-primary font-semibold">+{formatSom(a.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <label className="font-label-md text-label-md text-primary font-bold block mb-1.5" htmlFor="orderNote">
          Maxsus istaklar:
        </label>
        <textarea
          className="w-full p-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm placeholder:text-outline-variant focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          id="orderNote"
          placeholder="Izoh (masalan: piyoz kamroq solinsin, yog‘sizroq qismidan bo‘lsin...)"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between pt-1 gap-2">
        <div className="flex items-center bg-surface-container-low rounded-xl p-1">
          <button
            aria-label="Kamaytirish"
            className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-40"
            type="button"
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
          >
            <Icon name="remove" className="text-[16px]" />
          </button>
          <span className="w-10 text-center font-title text-title text-primary tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button
            aria-label="Ko‘paytirish"
            className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors"
            type="button"
            onClick={() => setQty((q) => q + 1)}
          >
            <Icon name="add" className="text-[16px]" />
          </button>
        </div>
        <button
          className="flex-1 h-11 rounded-xl bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
          type="button"
          onClick={handleAdd}
        >
          <Icon name="add_shopping_cart" className="text-[18px]" />
          <span>Savatga • {formatSom(unitPrice * qty)}</span>
        </button>
      </div>
    </div>
  );
}
