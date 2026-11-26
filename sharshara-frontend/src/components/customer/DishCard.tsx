import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import type { Dish } from '../../data/dishes';
import { formatSom, useCart } from '../../state/cart';

export default function DishCard({ dish }: { dish: Dish }) {
  const { addLine } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1200);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <article className="flex flex-col rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group">
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-container">
        <img
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          src={dish.image}
          alt={dish.imageAlt}
          loading="lazy"
        />
        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-full backdrop-blur-sm font-label-sm text-label-sm font-semibold flex items-center gap-1 ${dish.badge.className}`}
        >
          {dish.badge.icon && <Icon name={dish.badge.icon} className="text-[14px]" />}
          {dish.badge.label}
        </span>
        <span className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-surface-container-lowest/90 backdrop-blur-sm text-on-surface font-label-sm text-label-sm flex items-center gap-1 shadow-sm">
          <Icon name="schedule" className="text-[14px] text-secondary" /> {dish.time}
        </span>
      </div>
      <div className="p-4 flex flex-col flex-1 justify-between gap-space-sm">
        <div>
          <h3 className="font-title text-title text-on-surface group-hover:text-primary transition-colors mb-1">{dish.name}</h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{dish.description}</p>
        </div>
        <div className="flex items-center justify-between pt-2">
          <div>
            <span className="block font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider">{dish.portion}</span>
            <span className="font-price-lg text-price-lg text-primary-container">{formatSom(dish.price)}</span>
          </div>
          <button
            aria-label={`${dish.name} — savatga qo‘shish`}
            className={`w-11 h-11 rounded-xl text-on-secondary flex items-center justify-center shadow-sm active:scale-95 transition-all ${
              added ? 'bg-primary-container' : 'bg-secondary-container hover:bg-secondary'
            }`}
            type="button"
            onClick={() => {
              addLine({ dishId: dish.id, name: dish.name, image: dish.image, portionId: 'standart', unitPrice: dish.price, details: dish.portion });
              setAdded(true);
            }}
          >
            <Icon name={added ? 'check' : 'add_shopping_cart'} className={`text-[20px] ${added ? 'animate-bounce' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
