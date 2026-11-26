/** Menyu katalogi (Stitch "menyu_taom_tanlash" ekranidan). Keyinchalik API'dan keladi. */

export type MenuCategoryId = 'osh' | 'tandir' | 'kabob' | 'suyuq' | 'salat' | 'ichimlik';

export type MenuOption = { id: string; label: string; price: number };

export type MenuDish = {
  id: string;
  name: string;
  /** Panel sarlavhasi ostidagi qisqa matn */
  short: string;
  description: string;
  category: MenuCategoryId;
  unit: string;
  prepMinutes: number;
  prepLabel?: string;
  image: string;
  imageAlt: string;
  badge?: { label: string; tone: 'hit' | 'recommended' };
  soldOut?: boolean;
  spicy?: boolean;
  diet?: boolean;
  /** Birinchisi — standart porsiya */
  portions: MenuOption[];
  addons?: MenuOption[];
  /** Standart holatda belgilangan qo'shimchalar */
  defaultAddons?: string[];
};

export const menuCategories: { id: MenuCategoryId; label: string }[] = [
  { id: 'osh', label: 'Milliy Oshlar' },
  { id: 'tandir', label: 'Tandir & Pishiriqlar' },
  { id: 'kabob', label: 'Kavkaz & Milliy Kaboblar' },
  { id: 'suyuq', label: 'Suyuq Taomlar' },
  { id: 'salat', label: 'Salat va Gazaklar' },
  { id: 'ichimlik', label: 'Ichimliklar' },
];

export const menuDishes: MenuDish[] = [
  {
    id: 'qazili-osh',
    name: 'Maxsus Samarqandcha Qazili Osh',
    short: 'Lazer guruch, no‘xat, mayiz va sarxil sabzi bilan damlangan',
    description:
      'Lazer guruchi, saralangan lahm mol go‘shti, sarg‘ish sabzi, no‘xat, mayiz va uy sharoitida tayyorlangan maxsus qazi bo‘laklari.',
    category: 'osh',
    unit: '1 porsiya',
    prepMinutes: 25,
    prepLabel: '20-25 daqiqa',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDO_Bcz6OKbAjr1OPGOUQkcRqFU4NEtW-0_qheACJMvTH2kDxPxXNlPJd4c7W5C7vHUlEUulrUd5Zv_h6ncIXYDkZVT-duu7CLe5IdNSOEdQeyAGrugF5VAD1X_Vxa2EJZ0Vs-AQSWiX9ItDXMnOxdHdiSejykGxjZN4bWB7c4FSz6SGcHgBMovccdnHchbhv6Lq24bkdXyW7GPHfe5BkfrDEFbUnqzpfIzzfsmLZA',
    imageAlt: 'Qazi, bedana tuxumi va sabzi bilan Samarqandcha osh lagan ustida',
    badge: { label: 'Filial Xiti', tone: 'hit' },
    portions: [
      { id: 'standart', label: 'Standart (1 porsiya)', price: 62_000 },
      { id: 'katta', label: 'Katta (1.5 porsiya)', price: 88_000 },
    ],
    addons: [
      { id: 'qazi', label: 'Qo‘shimcha Qazi tilimi', price: 12_000 },
      { id: 'bedana', label: 'Bedana tuxumi (2 dona)', price: 4_000 },
      { id: 'achchiq-chuchuk', label: 'Achchiq-chuchuk salati', price: 9_000 },
      { id: 'suzma', label: 'Suzma (qatiqli gazak)', price: 7_000 },
    ],
    defaultAddons: ['qazi', 'achchiq-chuchuk'],
  },
  {
    id: 'gijduvon-somsa',
    name: 'Tandir G‘ijduvon Somsasi',
    short: 'Tandirda qarsildoq pishirilgan qo‘zichoq go‘shtli somsa',
    description: 'Maydalangan shirador qo‘zichoq go‘shti, piyoz, dumg‘aza yog‘i va tandirda qarsildoq pishirilgan xamir qatlami.',
    category: 'tandir',
    unit: '1 dona',
    prepMinutes: 15,
    prepLabel: '15 daqiqa',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuALl8w6yKx_VmVx1XU0KIXHkyCFuDyumRc9ELapa7eL2g-vi2S1byOHHyedGrqcgI2Vw2U1nSYz3sk7hxAPQAVihmxanm0twggXKMD1NQ5_F8w6QJfXhaAB2ut8woc3E96EYRInjpjMviqgtEWvWNmneSD35dnHwDZQyaZ-frg6s_95ljCBnPjamJpa94Xcnnfu95fMM6vnGqT9d-dX_W2t8VzoVWplp4BkoX4q-1s',
    imageAlt: 'Sedana sepilgan qizarib pishgan G‘ijduvon tandir somsasi',
    badge: { label: 'Tavsiya etiladi', tone: 'recommended' },
    portions: [{ id: 'standart', label: '1 dona', price: 16_000 }],
    addons: [{ id: 'sous', label: 'Pomidorli sous', price: 3_000 }],
  },
  {
    id: 'chuchvara',
    name: 'Toshkentcha Chuchvara Sho‘rva',
    short: 'Qo‘lda tugilgan mitti chuchvaralar, suyak qaynatmasi bilan',
    description: 'Qo‘lda tugilgan nozik go‘shtli mitti chuchvaralar, toza suyak qaynatmasi, qatiq va yangi ko‘katlar bilan.',
    category: 'suyuq',
    unit: '0.8 porsiya',
    prepMinutes: 20,
    prepLabel: '18-20 daqiqa',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCL1_ADV1eMBcxmX_3Ma0W1fQBkrpozacRPCI5vgYCC246SUq_pI1DaUYQCgRWtyxSYxgQpNvBrOv7S1yACQM_V03VaY0CtIkLuSICZZ_gnxQeLa1dZ216Lphx8Bl1Tp9vyk2otP35KSfGbEUS1-HTLtzg7lAJ4QVL1aoyl3LfqFnBpuEKkYXXr_BJLqzSZvprnaha8oMn6LCQZxJktjFQ7T_uXUoNIy9pT14hoWJ0',
    imageAlt: 'Ko‘kat va qatiq bilan Toshkentcha chuchvara sho‘rva',
    diet: true,
    portions: [
      { id: 'standart', label: 'Standart (0.8 porsiya)', price: 38_000 },
      { id: 'katta', label: 'Katta (1.2 porsiya)', price: 52_000 },
    ],
    addons: [{ id: 'qatiq', label: 'Qo‘shimcha qatiq', price: 4_000 }],
  },
  {
    id: 'qiyma-kabob',
    name: 'Kavkazcha Qiyma Kabob',
    short: 'Ko‘mirda qovurilgan qo‘y go‘shti qiymasi',
    description: 'Mangalda ko‘mirda qovurilgan mayin qo‘y go‘shti qiymasi, ziravorli marinadlangan piyoz va lavash noni.',
    category: 'kabob',
    unit: '1 six',
    prepMinutes: 25,
    prepLabel: '25 daqiqa',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCekAnTXAoJngzYor4FvGPTJNATnYUFzeuehQx-fECCicPqTc6tc0zQaOtguFg1FE3Ze95f5n7rlLCb6SP2lVlXOUdfpQFASHEQD3b01q5fAxOMpGP5GO2Ng1b52ymgqzr1unE_ZQt8D2KoZrm4mmdo3a1DGcTxndJAZOvkI2OW1gIq6IH-3u_rADj0Gtpe67GICETsABSjXFLf3kP_b0VGfCAkv0tXH4sztERyznc',
    imageAlt: 'Sirkali piyoz va lavash bilan ko‘mirda pishgan qiyma kabob',
    badge: { label: 'Filial Xiti', tone: 'hit' },
    spicy: true,
    portions: [{ id: 'standart', label: '1 six', price: 24_000 }],
    addons: [
      { id: 'lavash', label: 'Qo‘shimcha lavash', price: 3_000 },
      { id: 'piyoz', label: 'Sumakli piyoz', price: 2_000 },
    ],
  },
  {
    id: 'qozon-kabob',
    name: 'Buxorocha Qozon Kabob',
    short: 'Qarsildoq dumba, qo‘zi qovurg‘asi va kartoshka',
    description: 'Qozonda qovurilgan qarsildoq dumba va mayin qo‘zi qovurg‘alari, qizargan kartoshka bilan. Bugun tugagan.',
    category: 'kabob',
    unit: '1 porsiya',
    prepMinutes: 30,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAeG72T6yYKUqekeFkrq2pVB7WlKStfaNEeh2cYFklfszRMZX2AAT_wcvoBrMundo36ys0yjTudRb63hFqzxnyhPizifs-if4KDY1ut0zlVVIsBoesoPCFe_BN3YM3PKidcmxWlBK6Zr6e9Ptppw1c8GCmUD3eI4XrlRgzUHTPyp2OMEzAEv0qQaLidQ9cw4vBaM6-KSXUDQTVy1GFlSY02yi8kMxPCtiBqJYv7jaQ',
    imageAlt: 'Kartoshka bilan qozonda qovurilgan qo‘zi qovurg‘alari',
    soldOut: true,
    portions: [{ id: 'standart', label: '1 porsiya', price: 74_000 }],
  },
  {
    id: 'achchiq-chuchuk',
    name: 'Yangi Achchiq-Chuchuk Salati',
    short: 'Pomidor, piyoz, rayhon va achchiq qalampir',
    description: 'Yozgi shirin pomidorlar, yupqa to‘g‘ralgan piyoz, rayhon va ozgina achchiq qalampir uyg‘unligi.',
    category: 'salat',
    unit: '1 idish',
    prepMinutes: 10,
    prepLabel: '10 daqiqa',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBghqlwp0jLaJJNMT0IFJNfE5SPMGv_aI4VaUN_W0-SmYJZdnmW_ywD8xMg-UMdPKjhcHyOFu2l3Jkk9P5NyWcwTvYHlY6E4kdc-y-E43XtToMkG1crmxalJh2Px0iZ6amThrMG3hdJW5dgavrQmzD3IdrxkVHTmBdxWWGeuRO22Rtx-Uk2WOxjxOijuHLOPKPm-fdw2faJH0k6gx9pqFrwzBLMGaRw7-yrNpDvaNI',
    imageAlt: 'Yupqa to‘g‘ralgan pomidor va piyozli achchiq-chuchuk salati',
    spicy: true,
    diet: true,
    portions: [{ id: 'standart', label: '1 idish', price: 16_000 }],
  },
  {
    id: 'rayhonli-limonad',
    name: 'Rayhonli Limonad (1L)',
    short: 'Muzdek, tabiiy rayhon va limon',
    description: 'Binafsha rayhon, limon tilimlari va yalpiz bilan tayyorlangan muzdek tabiiy limonad.',
    category: 'ichimlik',
    unit: '1 litr',
    prepMinutes: 5,
    prepLabel: '5 daqiqa',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDoBqIucZRfpUz9kUKLwDgE4Yf3ILrYFQL_twxol4V6H-ECH8y3rH6toyzkdkqM6X1UX_ssRwamMj1ZP69b_OaR6DS_zHdFEunbBMyLyBdxzvJcDknDA7LntPWDD0rD-tlvKCSkXhWUt0rlMNZkHrIrDxQ1psgzSvS55zip4eZRmQH3igdRuTa83Q6r_VCwbOS_3f5mRXRBAUZZORI7LNuX2Q-RoPCw-us754zXus8',
    imageAlt: 'Muz va limon tilimlari solingan rayhonli limonad ko‘zasi',
    diet: true,
    portions: [
      { id: 'standart', label: '1 litr', price: 18_000 },
      { id: 'stakan', label: '1 stakan (0.4L)', price: 9_000 },
    ],
  },
];

export type QuickFilterId = 'notSpicy' | 'diet' | 'fast' | 'hit';

export const quickFilters: { id: QuickFilterId; emoji: string; label: string; test: (d: MenuDish) => boolean }[] = [
  { id: 'notSpicy', emoji: '🌶️', label: 'Achchiq emas', test: (d) => !d.spicy },
  { id: 'diet', emoji: '🌿', label: 'Parhez taomlar', test: (d) => !!d.diet },
  { id: 'fast', emoji: '⏱️', label: '20 daqiqagacha', test: (d) => d.prepMinutes <= 20 },
  { id: 'hit', emoji: '🔥', label: 'Filial xiti', test: (d) => d.badge?.tone === 'hit' },
];

export type SortId = 'popular' | 'priceAsc' | 'priceDesc' | 'fast';

export const sortOptions: { id: SortId; label: string }[] = [
  { id: 'popular', label: 'Saralash: Ommabopligi bo‘yicha' },
  { id: 'priceAsc', label: 'Narx: Arzonroqdan qimmatroqqa' },
  { id: 'priceDesc', label: 'Narx: Qimmatroqdan arzonroqqa' },
  { id: 'fast', label: 'Tayyorlash: Tez tayyorlanadigan' },
];

/** Tanlangan porsiya + qo'shimchalar bo'yicha bitta dona narxi */
export function unitPriceOf(dish: MenuDish, portionId: string, addonIds: string[]) {
  const portion = dish.portions.find((p) => p.id === portionId) ?? dish.portions[0];
  const addons = (dish.addons ?? []).filter((a) => addonIds.includes(a.id));
  return portion.price + addons.reduce((s, a) => s + a.price, 0);
}
