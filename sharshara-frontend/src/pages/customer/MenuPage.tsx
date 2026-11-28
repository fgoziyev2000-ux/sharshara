import { usePageMeta } from '../../lib/usePageMeta';
import { useCallback, useMemo, useState } from 'react';
import Icon from '../../components/ui/Icon';
import Toast from '../../components/ui/Toast';
import MenuDishCard from '../../components/menu/MenuDishCard';
import DishCustomizer from '../../components/menu/DishCustomizer';
import CartSummaryPanel from '../../components/menu/CartSummaryPanel';
import { quickFilters, sortOptions, type MenuCategoryId, type QuickFilterId, type SortId } from '../../data/menu';
import { useMenu } from '../../api/useMenu';

const pillActive = 'bg-primary-container text-on-primary shadow-sm';
const pillIdle = 'bg-surface-container text-on-surface hover:bg-surface-container-high';

export default function MenuPage() {
  usePageMeta({ title: 'Menyu va narxlar', description: 'SHARSHARA.UZ menyusi: oshlar, tandir somsa, kaboblar, suyuq taomlar, salatlar va ichimliklar — narxlari bilan. Onlayn buyurtma bering.' });
  const menu = useMenu();
  const menuDishes = useMemo(() => menu.data?.dishes ?? [], [menu.data]);
  const menuCategories = menu.data?.categories ?? [];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<MenuCategoryId | 'all'>('all');
  const [sort, setSort] = useState<SortId>('popular');
  const [filters, setFilters] = useState<QuickFilterId[]>([]);
  // undefined = hali tanlanmagan (birinchi mavjud taom ko'rsatiladi), null = panel yopilgan
  const [selectedId, setSelectedId] = useState<string | null | undefined>(undefined);
  const [addedName, setAddedName] = useState<string | null>(null);
  const closeToast = useCallback(() => setAddedName(null), []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = menuDishes.filter(
      (d) =>
        (category === 'all' || d.category === category) &&
        (!q || `${d.name} ${d.description}`.toLowerCase().includes(q)) &&
        filters.every((f) => quickFilters.find((qf) => qf.id === f)!.test(d)),
    );
    const price = (d: (typeof list)[number]) => d.portions[0].price;
    const sorted = [...list];
    if (sort === 'priceAsc') sorted.sort((a, b) => price(a) - price(b));
    if (sort === 'priceDesc') sorted.sort((a, b) => price(b) - price(a));
    if (sort === 'fast') sorted.sort((a, b) => a.prepMinutes - b.prepMinutes);
    // Tugagan taomlar doim oxirida
    return sorted.sort((a, b) => Number(!!a.soldOut) - Number(!!b.soldOut));
  }, [menuDishes, query, category, sort, filters]);

  const selected =
    selectedId === undefined
      ? (menuDishes.find((d) => !d.soldOut) ?? null)
      : (menuDishes.find((d) => d.id === selectedId && !d.soldOut) ?? null);
  const sectionTitle = category === 'all' ? 'Barcha taomlar' : (menuCategories.find((c) => c.id === category)?.label ?? '');

  const toggleFilter = (id: QuickFilterId) => setFilters((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));

  return (
    <main className="w-full pt-20 bg-surface min-h-screen">
      {addedName && (
        <Toast kind="success" title="Savatga qo‘shildi" message={`${addedName} savatingizga qo‘shildi.`} onClose={closeToast} duration={2500} />
      )}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-space-lg">
        <div className="flex flex-col w-full">
          {/* Sarlavha va filial holati */}
          <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-lg">
            <div>
              <div className="flex items-center gap-space-xs text-secondary mb-1">
                <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
                <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">Jonli Oshxona & Yetkazuv Faol</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">Oshxona Menyusi & Tezkor Buyurtma</h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Samarqand, Buxoro va Toshkent milliy taomlarining asl tayyorlanish an’analari
              </p>
            </div>
            <div className="flex items-center gap-space-sm bg-surface-container-low p-2 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary-container">
                <Icon name="timer" className="text-[22px]" />
              </div>
              <div>
                <span className="font-label-sm text-label-sm text-on-surface-variant block">O‘rtacha yetkazish</span>
                <span className="font-title text-title text-primary">28 - 35 daqiqa</span>
              </div>
            </div>
          </div>

          {/* Qidiruv, saralash va filtrlar */}
          <div className="flex flex-col gap-space-md mb-space-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-sm items-center">
              <div className="lg:col-span-8 relative">
                <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-outline text-[22px]" />
                <input
                  className="w-full h-12 pl-12 pr-10 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline-variant font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  aria-label="Menyudan qidirish"
                  placeholder="Taom nomi, tarkibi yoki toifasi bo‘yicha qidiring... (masalan: qazili osh, kabob, chuchvara)"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    aria-label="Qidiruvni tozalash"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                    type="button"
                    onClick={() => setQuery('')}
                  >
                    <Icon name="close" className="text-[18px]" />
                  </button>
                )}
              </div>
              <div className="lg:col-span-4 relative">
                <select
                  aria-label="Saralash"
                  className="w-full h-12 appearance-none pl-4 pr-10 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortId)}
                >
                  {sortOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <Icon name="sort" className="absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]" />
              </div>
            </div>

            <div className="flex items-center gap-space-xs overflow-x-auto pb-1" role="tablist" aria-label="Toifalar">
              {[{ id: 'all' as const, label: 'Barchasi' }, ...menuCategories].map((c) => {
                const active = category === c.id;
                const n = c.id === 'all' ? menuDishes.length : menuDishes.filter((d) => d.category === c.id).length;
                return (
                  <button
                    key={c.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`px-4 py-2.5 rounded-full font-label-md text-label-md shrink-0 flex items-center gap-1.5 transition-colors active:scale-95 ${active ? pillActive : pillIdle}`}
                  >
                    <span>{c.label}</span>
                    <span className={active ? 'bg-primary/40 text-[10px] px-2 py-0.5 rounded-full font-bold' : 'text-on-surface-variant text-[11px]'}>
                      {active ? n : `(${n})`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-space-xs flex-wrap">
              <span className="font-label-sm text-label-sm text-on-surface-variant mr-1">Tezkor filtr:</span>
              {quickFilters.map((f) => {
                const active = filters.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm flex items-center gap-1 transition-colors ${
                      active ? 'bg-secondary/10 text-secondary font-semibold' : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span aria-hidden="true">{f.emoji}</span> {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Taomlar (chapda) va tanlov + savat (o'ngda) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <div className="lg:col-span-8 flex flex-col gap-space-lg">
              <div className="flex items-center justify-between pb-space-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-secondary"></span>
                  <h2 className="font-headline-md text-headline-md text-primary tracking-tight">{sectionTitle}</h2>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">{visible.length} ta taom ko‘rsatilmoqda</span>
              </div>
              {menu.loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md" aria-busy="true" aria-label="Menyu yuklanmoqda">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm animate-pulse">
                      <div className="aspect-[4/3] rounded-xl bg-surface-container mb-3"></div>
                      <div className="h-5 w-2/3 rounded bg-surface-container mb-2"></div>
                      <div className="h-4 w-full rounded bg-surface-container-low"></div>
                    </div>
                  ))}
                </div>
              ) : menu.error ? (
                <div className="bg-surface-container-lowest rounded-2xl p-8 text-center flex flex-col items-center gap-3 shadow-sm" role="alert">
                  <Icon name="cloud_off" className="text-[32px] text-error" />
                  <p className="font-body-md text-body-md text-on-surface-variant">{menu.error}</p>
                  <button
                    type="button"
                    onClick={menu.retry}
                    className="px-4 py-2 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-semibold hover:bg-primary transition-colors"
                  >
                    Qayta urinish
                  </button>
                </div>
              ) : visible.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl p-8 text-center flex flex-col items-center gap-2 shadow-sm">
                  <Icon name="search_off" className="text-[32px] text-outline" />
                  <p className="font-body-md text-body-md text-on-surface-variant">Hech narsa topilmadi. Qidiruv yoki filtrlarni o‘zgartiring.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                  {visible.map((d) => (
                    <MenuDishCard key={d.id} dish={d} selected={d.id === selected?.id} onSelect={() => setSelectedId(d.id)} />
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 flex flex-col gap-space-md lg:sticky lg:top-24">
              {selected && (
                <DishCustomizer key={selected.id} dish={selected} onClose={() => setSelectedId(null)} onAdded={setAddedName} />
              )}
              <CartSummaryPanel />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
