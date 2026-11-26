import Icon from '../ui/Icon';
import type { MenuDish } from '../../data/menu';
import { formatSom } from '../../state/cart';

type Props = { dish: MenuDish; selected: boolean; onSelect: () => void };

const badgeTone = {
  hit: 'bg-secondary-container text-on-secondary',
  recommended: 'bg-primary-container text-on-primary',
};

export default function MenuDishCard({ dish, selected, onSelect }: Props) {
  if (dish.soldOut) {
    return (
      <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col justify-between relative opacity-75">
        <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-3 bg-surface-container">
          <img className="w-full h-full object-cover grayscale" src={dish.image} alt={dish.imageAlt} loading="lazy" />
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider font-bold shadow-sm">
            Tugagan
          </span>
        </div>
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-title text-title text-on-surface-variant">{dish.name}</h3>
            <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-[11px] whitespace-nowrap">
              {dish.unit}
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-outline line-clamp-2 mb-3">{dish.description}</p>
        </div>
        <div className="pt-2 flex items-center justify-between mt-auto">
          <div>
            <span className="font-label-sm text-label-sm text-outline block">Narxi</span>
            <span className="font-price-lg text-price-lg text-outline">{formatSom(dish.portions[0].price)}</span>
          </div>
          <button className="h-10 px-4 rounded-xl bg-surface-container-high text-outline cursor-not-allowed font-label-md text-label-md" disabled type="button">
            Mavjud emas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group bg-surface-container-lowest rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative ${
        selected ? 'ring-2 ring-primary' : ''
      }`}
    >
      <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-3 bg-surface-container">
        <img
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          src={dish.image}
          alt={dish.imageAlt}
          loading="lazy"
        />
        {dish.badge && (
          <span
            className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm uppercase tracking-wider font-bold shadow-sm ${badgeTone[dish.badge.tone]}`}
          >
            {dish.badge.label}
          </span>
        )}
        {dish.prepLabel && (
          <div className="absolute bottom-2.5 right-2.5 bg-surface/90 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1 text-on-surface font-label-sm text-label-sm">
            <Icon name="schedule" className="text-[14px] text-secondary" />
            <span>{dish.prepLabel}</span>
          </div>
        )}
      </div>
      <div>
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-title text-title text-primary group-hover:text-secondary transition-colors">{dish.name}</h3>
          <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-[11px] whitespace-nowrap">
            {dish.unit}
          </span>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mb-3">{dish.description}</p>
      </div>
      <div className="pt-2 flex items-center justify-between mt-auto">
        <div>
          <span className="font-label-sm text-label-sm text-on-surface-variant block">Narxi</span>
          <span className="font-price-lg text-price-lg text-primary">{formatSom(dish.portions[0].price)}</span>
        </div>
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          className={`h-10 px-4 rounded-xl font-label-md text-label-md flex items-center gap-1.5 active:scale-95 transition-all ${
            selected
              ? 'bg-primary text-on-primary shadow-sm'
              : 'bg-secondary-container text-on-secondary shadow-sm hover:bg-secondary'
          }`}
        >
          <Icon name={selected ? 'check' : 'add_shopping_cart'} className="text-[18px]" />
          <span>{selected ? 'Tanlangan' : 'Qo‘shish'}</span>
        </button>
      </div>
    </div>
  );
}
