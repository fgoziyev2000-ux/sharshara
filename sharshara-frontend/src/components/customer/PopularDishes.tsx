import { useState } from 'react';
import DishCard from './DishCard';
import { dishFilters, popularDishes, type DishCategory } from '../../data/dishes';

export default function PopularDishes() {
  const [filter, setFilter] = useState<DishCategory | 'all'>('all');
  const dishes = filter === 'all' ? popularDishes : popularDishes.filter((d) => d.category === filter);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-xs">
        <div>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">Mijozlar mehrini qozongan</span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">Mashhur taomlar</h2>
        </div>
        <div className="flex items-center gap-space-xs overflow-x-auto pb-1" role="tablist">
          {dishFilters.map((f) => {
            const active = f.id === filter;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full font-label-md text-label-md transition-colors ${
                  active
                    ? 'bg-primary-container text-on-primary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {dishes.map((dish) => (
          <DishCard key={dish.id} dish={dish} />
        ))}
      </div>
    </>
  );
}
