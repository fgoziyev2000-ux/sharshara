export type DishCategory = 'osh' | 'somsa' | 'shashlik' | 'lagmon';

export type Dish = {
  id: string;
  name: string;
  description: string;
  category: DishCategory;
  price: number;
  portion: string;
  time: string;
  image: string;
  imageAlt: string;
  badge: { label: string; icon?: string; className: string };
};

/** Bosh sahifadagi "Mashhur taomlar" (Stitch dizaynidan). Keyinchalik API'dan keladi. */
export const popularDishes: Dish[] = [
  {
    id: 'toy-oshi',
    name: 'Toshkent To‘y Oshi (Devzira)',
    description: 'Sarxil qo‘y go‘shti, bedana tuxumi, qazi bo‘laklari, no‘xat va mayiz bilan damlangan maxsus osh.',
    category: 'osh',
    price: 52_000,
    portion: '1 porsiya',
    time: '25-30 daq',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAGX9yAoAIDdz-BkzbUfJnvO8BQNey_QYIj189BT0uoau0jONAW_0nc7cJN3XznD6Obz1F3iTrSo4B1R-NjrbiS0iFZngkko5LHMU8JuGg6GgOswYPcp5S_CeG8VWaVBKmwlepzmiVKItBLhYgGe5EsOVlig2QMVqBDkeamwi0zkeQq0K8wDu5DVtq6gD7JNnQdyGjVSZlsIcsTipoSuCFgosXjCg4rtAUVhffnl-M',
    imageAlt: 'Sabzi, qo‘y go‘shti, qazi va bedana tuxumi bilan bezatilgan Toshkent to‘y oshi',
    badge: { label: 'Bestseller', className: 'bg-primary-container/90 text-on-primary' },
  },
  {
    id: 'gijduvon-somsa',
    name: 'G‘ijduvon Tandir Somsasi',
    description: 'Mayin qatlama xamir, maydalangan sarxil mol go‘shti, dumbali piyoz va milliy xushbo‘y ziravorlar.',
    category: 'somsa',
    price: 16_000,
    portion: '1 dona (160g)',
    time: '15-20 daq',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCm3WwAzy5d1QydyxjPcQDey2l0X1y5SfH0P7HpaG_BBnxSIGA_JLAp0eE7-xDOyxk-ilNFIdQo5i-Ta8YGhOg22eYV7ZiKaPlV1HwGklel8Bctyq-UXJ8xOWLmgslzYdRI655Eulrdbnb_vl1iQhO3NnOvmLqB0YJzBKBQ0BeUZbhhwaxsGnGkMq5eYPv3A92l3n-Gfq07h_uJmMyHVfTGPAcx4GZTyuxiE3t70Zk',
    imageAlt: 'Qizarib pishgan qatlama G‘ijduvon tandir somsasi',
    badge: { label: 'Issiq taom', icon: 'whatshot', className: 'bg-secondary-container/90 text-on-secondary' },
  },
  {
    id: 'qoy-shashlik',
    name: 'Samarqandcha Qo‘y Shashlik',
    description: 'Cho‘g‘da pishirilgan mayin lahm go‘sht, sirkali qizil piyoz va yumshoq tandir lavashi bilan.',
    category: 'shashlik',
    price: 28_000,
    portion: '1 six (140g)',
    time: '20 daq',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBBVsrF4RptEFI7cWd5vcWBTOfC7GdMCfWAP7BysoFTVQkZiGddczFbkeeBWlG8YuFms9bbfl6AXCamjGQ35clrqGleyxWULDYn_ulYonpLLAXcugmhGuvG_6VZCwW5_KDyza6uAgS0N4Ghg-e1jWkFmMUIDG60ZIVt-ntoVOqBRV1ERsjrBetvJM26h3itFln9Q31W3Z9VqhpDfg3X_w49PLASrlcLtP54o4AHsT8',
    imageAlt: 'Lavash ustida sirkali piyoz bilan Samarqandcha qo‘y shashlik',
    badge: { label: 'Mangal', className: 'bg-primary-fixed text-primary-container font-bold' },
  },
  {
    id: 'uygur-lagmon',
    name: 'Klassik Uyg‘ur Lag‘moni',
    description: 'Qo‘lda cho‘zilgan yangi xamir, sharbatli mol go‘shti bo‘laklari va xushbo‘y sabzavotli sous.',
    category: 'lagmon',
    price: 46_000,
    portion: 'Katta kosa (450g)',
    time: '25 daq',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCHMsA_T3ov2byVhvtmqH3cp_MbOBxVLwl7qqjmkJQuygnb18G32efgXW8wj3Cli6G99Hq4yDVqTTQ_fP9pNIkHNsttniEzT93J1zSq2Syy5TqEQvrHAtdnIASM6FP2ko7e1VZSUM3gwcwsN51imb6AKIixA9CjEae-IagMfHKP7HYVazT7_pIAVueh8GJxo5RuvwiuiBWKS8GpvSVHlCHKWGZD30cLSmGiEe8PE4I',
    imageAlt: 'Mol go‘shti va sabzavotli sous bilan qo‘lda cho‘zilgan uyg‘ur lag‘moni',
    badge: { label: 'An’anaviy', className: 'bg-surface-container-highest text-on-surface-variant' },
  },
];

export const dishFilters: { id: DishCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Hammasi' },
  { id: 'osh', label: 'Oshlar' },
  { id: 'somsa', label: 'Somsa' },
  { id: 'shashlik', label: 'Shashlik' },
];
