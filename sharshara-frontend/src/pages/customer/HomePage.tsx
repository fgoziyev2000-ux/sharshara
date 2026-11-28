import { usePageMeta } from '../../lib/usePageMeta';
import { Link } from 'react-router-dom';
import PopularDishes from '../../components/customer/PopularDishes';

export default function HomePage() {
  usePageMeta({ title: 'SHARSHARA.UZ', description: 'Toshkentda milliy taomlarni onlayn buyurtma qiling: to‘y oshi, tandir somsa, shashlik, lag‘mon. Tezkor yetkazib berish.' });
  return (
    <main className="w-full pt-20 bg-surface min-h-screen">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-space-lg">
        <div className="flex flex-col w-full gap-space-xl">
          {/* Hero Section */}
          <section className="relative w-full rounded-2xl overflow-hidden bg-primary text-on-primary shadow-xl">
            <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none"></div>
            <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-primary-fixed/10 blur-2xl pointer-events-none"></div>
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-space-lg p-6 lg:p-12 items-center">
              <div className="lg:col-span-7 flex flex-col gap-space-md">
                <div className="inline-flex items-center gap-space-xs px-3.5 py-1.5 rounded-full bg-surface-container-lowest/15 backdrop-blur-md text-primary-fixed w-fit shadow-sm">
                  <span className="material-symbols-outlined text-[18px] text-secondary-container">
                    auto_awesome
                  </span>
                  <span className="font-label-md text-label-md font-semibold tracking-wide">
                    {"An’anaviy retseptlar & Zamonaviy yetkazib berish"}
                  </span>
                </div>
                <h1 className="font-display text-display text-on-primary tracking-tight max-w-2xl">
                  Toshkentning eng lazzatli milliy taomlari —{" "}
                  <span className="text-secondary-container">
                    35 daqiqada
                  </span>
                  {" "}dasturxoningizda
                </h1>
                <p className="font-body-lg text-body-lg text-inverse-on-surface/90 max-w-xl">
                  Tandir somsa, to‘y oshi, Samarqand nonlari va sershira shashliklar. Chilonzor, Yunusobod va Mirobod filiallaridan qaynoq holatda yetkazish.
                </p>
                {/* Address Bar Pill */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-space-sm bg-surface-container-lowest/10 backdrop-blur-md p-2.5 sm:p-2 sm:pl-4 rounded-xl shadow-inner max-w-xl">
                  <div className="flex items-center gap-space-sm min-w-0">
                    <span className="material-symbols-outlined text-secondary-container shrink-0 text-[22px]">
                      location_on
                    </span>
                    <div className="min-w-0">
                      <span className="block font-label-sm text-[11px] text-inverse-on-surface/70 uppercase tracking-wider">
                        Yetkazib berish manzili
                      </span>
                      <span className="block font-body-md text-body-md text-on-primary font-medium truncate">
                        Mirzo Ulug‘bek tumani, Mustaqillik shoh ko‘chasi, 14-uy
                      </span>
                    </div>
                  </div>
                  <button className="shrink-0 px-3.5 py-2 rounded-lg bg-surface-container-lowest/20 hover:bg-surface-container-lowest/30 text-on-primary font-label-md text-label-md transition-all active:scale-95 text-center" type="button">
                    O‘zgartirish
                  </button>
                </div>
                {/* Action CTAs */}
                <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                  <a className="flex items-center gap-space-xs px-6 py-3.5 rounded-xl bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold shadow-lg shadow-secondary-container/25 transition-all transform active:scale-95" href="#mashhur-taomlar">
                    <span>
                      Menyuni ko‘rish
                    </span>
                    <span className="material-symbols-outlined text-[18px]">
                      restaurant_menu
                    </span>
                  </a>
                  <Link className="flex items-center gap-space-sm px-5 py-3.5 rounded-xl bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 text-on-primary font-label-md text-label-md font-semibold transition-all" to="/savat">
                    <span className="material-symbols-outlined text-[20px] text-primary-fixed">
                      near_me
                    </span>
                    <span>
                      Buyurtmani kuzatish
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container/30 text-secondary-fixed text-label-sm font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary-container animate-ping"></span>
                      {" "}1 ta faol
                    </span>
                  </Link>
                </div>
                {/* Hero Stats Row */}
                <div className="grid grid-cols-3 gap-space-sm pt-space-md max-w-lg">
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm font-bold text-on-primary">
                      35 daqiqa
                    </span>
                    <span className="font-label-sm text-label-sm text-inverse-on-surface/70">
                      O‘rtacha yetkazish
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm font-bold text-primary-fixed">
                      4.9 ★
                    </span>
                    <span className="font-label-sm text-label-sm text-inverse-on-surface/70">
                      12,400+ sharhlar
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm font-bold text-secondary-container">
                      100%
                    </span>
                    <span className="font-label-sm text-label-sm text-inverse-on-surface/70">
                      Halol sarxil go‘sht
                    </span>
                  </div>
                </div>
              </div>
              {/* Hero Visual Composition */}
              <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
                <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden shadow-2xl">
                  <img className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700" data-alt="Traditional steaming hot Tashkent wedding pilaf served on an authentic patterned Uzbek lagan plate. Tender lamb meat chunks, quail eggs, yellow winter carrots, whole garlic head, raisins, and aromatic devzira rice grains glistening under warm natural restaurant lighting, with a side bowl of fresh achichuk tomato salad and herbs." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCFpBwiI7f36tFrEEVTTqxDga5qqBk0yvBrLUwcSuaX2Qd9voHzowE82NkdlISfjhVFIW-r1HlK99sBxnDnGA0-T7BD_v6YNZoo4on6lNZffgfWG0eUw5Tp5R64k9fuRS1rujMUOg_ZbRyGP6Jk_0QnuUA2wSZ7bS5wlxVn3KYKmlwMsMlrxXMBWoLStdGNdniUMM5HbqDECZ8UQI-NYt6awsgWuZDl-bfQL-NHebk" />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4 bg-surface-container-lowest/90 backdrop-blur-md rounded-xl p-3.5 flex items-center justify-between shadow-lg text-on-surface">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-fixed/30 flex items-center justify-center text-primary-container">
                        <span className="material-symbols-outlined text-[24px]">
                          local_fire_department
                        </span>
                      </div>
                      <div>
                        <span className="block font-title text-title text-on-surface leading-tight">
                          Maxsus Qozon Oshi
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Har 20 daqiqada yangi damlanadi
                        </span>
                      </div>
                    </div>
                    <span className="font-price-md text-price-md text-secondary-container">
                      52 000 so‘m
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* Category Nav Carousel/Grid */}
          <section className="flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                  Katalog bo‘yicha tanlang
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">
                  Taomlar toifalari
                </h2>
              </div>
              <div className="hidden sm:flex items-center gap-space-xs">
                <button aria-label="Oldingi" className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors" type="button">
                  <span className="material-symbols-outlined text-[20px]">
                    chevron_left
                  </span>
                </button>
                <button aria-label="Keyingi" className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors" type="button">
                  <span className="material-symbols-outlined text-[20px]">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-space-md">
              {/* Cat 1 */}
              <Link className="group flex flex-col p-4 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left" to="/menyu">
                <div className="w-12 h-12 rounded-xl bg-primary-fixed/40 text-primary-container flex items-center justify-center mb-3 group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
                  <span className="material-symbols-outlined text-[28px]">
                    soup_kitchen
                  </span>
                </div>
                <span className="font-title text-title text-on-surface group-hover:text-secondary-container transition-colors">
                  Milliy Oshlar
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-1">
                  To‘y oshi, Devzira, Choyxona
                </span>
              </Link>
              {/* Cat 2 */}
              <Link className="group flex flex-col p-4 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left" to="/menyu">
                <div className="w-12 h-12 rounded-xl bg-secondary-fixed/40 text-secondary flex items-center justify-center mb-3 group-hover:bg-secondary-container group-hover:text-on-primary transition-colors">
                  <span className="material-symbols-outlined text-[28px]">
                    bakery_dining
                  </span>
                </div>
                <span className="font-title text-title text-on-surface group-hover:text-secondary-container transition-colors">
                  {"Tandir & Pishiriq"}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-1">
                  G‘ijduvon somsa, Patir
                </span>
              </Link>
              {/* Cat 3 */}
              <Link className="group flex flex-col p-4 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left" to="/menyu">
                <div className="w-12 h-12 rounded-xl bg-tertiary-fixed/50 text-tertiary-container flex items-center justify-center mb-3 group-hover:bg-tertiary-container group-hover:text-on-tertiary transition-colors">
                  <span className="material-symbols-outlined text-[28px]">
                    outdoor_grill
                  </span>
                </div>
                <span className="font-title text-title text-on-surface group-hover:text-secondary-container transition-colors">
                  {"Mangal & Shashlik"}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-1">
                  Qiyma, Lahm, Jigar, Qanot
                </span>
              </Link>
              {/* Cat 4 */}
              <Link className="group flex flex-col p-4 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left" to="/menyu">
                <div className="w-12 h-12 rounded-xl bg-primary-fixed/40 text-primary-container flex items-center justify-center mb-3 group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
                  <span className="material-symbols-outlined text-[28px]">
                    ramen_dining
                  </span>
                </div>
                <span className="font-title text-title text-on-surface group-hover:text-secondary-container transition-colors">
                  Suyuq Taomlar
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-1">
                  Ko‘za sho‘rva, Mastava
                </span>
              </Link>
              {/* Cat 5 */}
              <Link className="group flex flex-col p-4 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left" to="/menyu">
                <div className="w-12 h-12 rounded-xl bg-secondary-fixed/40 text-secondary flex items-center justify-center mb-3 group-hover:bg-secondary-container group-hover:text-on-primary transition-colors">
                  <span className="material-symbols-outlined text-[28px]">
                    skillet
                  </span>
                </div>
                <span className="font-title text-title text-on-surface group-hover:text-secondary-container transition-colors">
                  {"Lag‘mon & Qovurma"}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-1">
                  Cho‘zma lag‘mon, Say
                </span>
              </Link>
              {/* Cat 6 */}
              <Link className="group flex flex-col p-4 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left" to="/menyu">
                <div className="w-12 h-12 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center mb-3 group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
                  <span className="material-symbols-outlined text-[28px]">
                    nutrition
                  </span>
                </div>
                <span className="font-title text-title text-on-surface group-hover:text-secondary-container transition-colors">
                  {"Salat & Ichimlik"}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-1">
                  Achchiq-chuchuk, Kompot
                </span>
              </Link>
            </div>
          </section>
          {/* Mashhur Taomlar (Interactive Menu Grid) */}
          <section className="flex flex-col gap-space-md" id="mashhur-taomlar">
            <PopularDishes />
          </section>
          {/* Maxsus Takliflar & Aksiya Bannerlari */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
            {/* Big Promo: Family Set */}
            <div className="lg:col-span-8 rounded-2xl bg-primary-container text-on-primary p-6 sm:p-8 flex flex-col sm:flex-row justify-between gap-space-md relative overflow-hidden shadow-lg">
              <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-secondary-container/20 blur-2xl pointer-events-none"></div>
              <div className="flex flex-col justify-between z-10 max-w-md">
                <div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-container text-on-secondary font-label-sm text-label-sm font-bold uppercase tracking-wider mb-3">
                    15% Chegirma
                  </span>
                  <h3 className="font-headline-lg text-headline-lg text-on-primary">
                    «Oila jamlanmasi» maxsus to‘plami
                  </h3>
                  <p className="font-body-md text-body-md text-inverse-on-surface/90 mt-2">
                    4 kishilik to‘liq dasturxon: 1 kg Qozon To‘y oshi, 4 ta G‘ijduvon tandir somsasi, 2 porsiya Achchiq-chuchuk, Samarqand noni va 1 litr tog‘ kompoti.
                  </p>
                </div>
                <div className="flex items-center gap-space-md pt-space-md">
                  <div>
                    <span className="block font-label-sm text-label-sm text-inverse-on-surface/60 line-through">
                      220 000 so‘m
                    </span>
                    <span className="font-headline-md text-headline-md font-bold text-secondary-fixed">
                      189 000 so‘m
                    </span>
                  </div>
                  <button className="px-5 py-3 rounded-xl bg-secondary-container hover:bg-secondary text-on-secondary font-label-md text-label-md font-bold transition-all active:scale-95 shadow-md" type="button">
                    To‘plamni buyurtma qilish
                  </button>
                </div>
              </div>
              <div className="relative z-10 w-full sm:w-64 h-48 sm:h-auto rounded-xl overflow-hidden shadow-md shrink-0">
                <img className="w-full h-full object-cover" data-alt="Traditional Uzbek family banquet set with a huge bowl of steaming pilaf, four golden crisp meat samosas, traditional tomato achichuk salad, fresh tandoor flatbread, and a glass pitcher of mountain berry compote on an ornately embroidered tablecloth." src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-nRVnTmB-5KpwGG7kuyu3YBwEQEYo2IKUJboZ0GSDzNG3l9wPAVEmlsebTgN0CVNLOXoDKYqMnlGW2rD3eRnHq7TUHKQQO4lyt1_tWKRg6NUZoNyBRwdYaszM2I5VzvWz2ugOZ9038AaRG55_2DRDN8KAlqFnprS6tthi9ctOTFay2x_TatrFee3WWYSffjGOBfFv5of4J2oYTn2T3CeJcZsaFOpgR1uLPGiiUqo" />
              </div>
            </div>
            {/* Office Lunch Mini Promo */}
            <div className="lg:col-span-4 rounded-2xl bg-surface-container-high p-6 flex flex-col justify-between gap-space-md shadow-sm">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-fixed text-primary-container font-label-sm text-label-sm font-bold uppercase tracking-wider mb-2">
                  Tezkor tushlik
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Ofis lunch to‘plami
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                  Hafta davomida soat 12:00 dan 15:00 gacha har kungi issiq birinchi va ikkinchi taomlar to‘plami.
                </p>
              </div>
              <div className="flex items-end justify-between pt-space-xs">
                <div>
                  <span className="block font-label-sm text-label-sm text-on-surface-variant">
                    Boshlang‘ich narx:
                  </span>
                  <span className="font-headline-md text-headline-md font-bold text-secondary-container">
                    45 000 so‘mdan
                  </span>
                </div>
                <button className="px-4 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-semibold transition-colors" type="button">
                  Tanlash
                </button>
              </div>
            </div>
          </section>
          {/* Nima uchun SHARSHARA.UZ? (Benefits Block) */}
          <section className="flex flex-col gap-space-md py-space-md">
            <div className="text-center max-w-xl mx-auto">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                Bizning ustunliklarimiz
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">
                Nima uchun SHARSHARA.UZ?
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2">
                Dasturxoningizga faqat eng yaxshi xizmat va o‘zgarmas milliy ta’m kirib borishini ta’minlaymiz.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs">
              <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col items-start gap-space-sm">
                <div className="w-12 h-12 rounded-xl bg-secondary-fixed/50 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]">
                    publish
                  </span>
                </div>
                <h3 className="font-title text-title text-on-surface">
                  Issiqlikni saqlovchi termobokslar
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Taomlar maxsus 75°C doimiy haroratni ushlab turuvchi nemis texnologiyali termobokslarda yetkaziladi. Xuddi qozondan yangi olingandek qaynoq!
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col items-start gap-space-sm">
                <div className="w-12 h-12 rounded-xl bg-primary-fixed/50 text-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]">
                    verified
                  </span>
                </div>
                <h3 className="font-title text-title text-on-surface">
                  Halol va yangi mahsulotlar
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Kundalik so‘yilgan mahalliy qo‘y va mol go‘shtlari, Farg‘ona vodiysi devziralari va Samarqand ziravorlari bilan 100% Halol standart.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col items-start gap-space-sm">
                <div className="w-12 h-12 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]">
                    fmd_good
                  </span>
                </div>
                <h3 className="font-title text-title text-on-surface">
                  Real vaqtda kuryer xaritasi
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Buyurtmangiz oshxonadan chiqishi bilan kuryerning harakatlanish yo‘nalishini interaktiv xaritada jonli kuzatib boring.
                </p>
              </div>
            </div>
          </section>
          {/* Interactive Live Tracker / Branch Drawer Preview */}
          <section className="rounded-2xl bg-surface-container p-6 lg:p-8 flex flex-col lg:flex-row items-center justify-between gap-space-lg shadow-sm">
            <div className="flex items-start gap-space-md">
              <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">
                  electric_moped
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider">
                  Hozirda buyurtmangiz bormi?
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                  Faol buyurtma #SH-4821
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Holati:{" "}
                  <strong>
                    Kuryer yo‘lda
                  </strong>
                  {" "}(Chilonzor filialidan • Kutilayotgan vaqt: 14 daqiqa)
                </p>
              </div>
            </div>
            {/* Live Step Progress Bar */}
            <div className="w-full lg:w-96 flex flex-col gap-2">
              <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant font-medium">
                <span className="text-primary font-bold">
                  Tayyorlandi
                </span>
                <span className="text-secondary font-bold">
                  Yo‘lda (3.2 km)
                </span>
                <span>
                  Yetkazildi
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-variant overflow-hidden">
                <div className="h-full bg-secondary-container rounded-full w-2/3 transition-all duration-500"></div>
              </div>
            </div>
            <Link className="px-5 py-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-bright text-on-surface font-label-md text-label-md font-bold shadow-sm transition-colors whitespace-nowrap" to="/savat">
              Kuzatish oynasi
            </Link>
          </section>
          {/* Operational Info & Branches Grid */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            {/* Branch 1 */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-title text-title text-on-surface">
                    Chilonzor filiali
                  </span>
                  <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary-container font-semibold">
                    <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                    {" "}Ochiq
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                  Chilonzor 9-mavze, Qatortol ko‘chasi, 28A
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 mt-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Yetkazish: 25-35 daq
                </span>
                <span className="font-label-sm text-label-sm text-secondary font-medium">
                  Bosh oshpaz: Jamshid U.
                </span>
              </div>
            </div>
            {/* Branch 2 */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-title text-title text-on-surface">
                    Yunusobod filiali
                  </span>
                  <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary-container font-semibold">
                    <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                    {" "}Ochiq
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                  Amir Temur shoh ko‘chasi, 107B (Metro yaqinida)
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 mt-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Yetkazish: 30-40 daq
                </span>
                <span className="font-label-sm text-label-sm text-secondary font-medium">
                  Bosh oshpaz: Baxtiyor R.
                </span>
              </div>
            </div>
            {/* Branch 3 */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-title text-title text-on-surface">
                    Mirobod filiali
                  </span>
                  <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary-container font-semibold">
                    <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                    {" "}Ochiq
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                  Nukus ko‘chasi, 46-uy (Markaziy oshxona)
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 mt-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Yetkazish: 20-30 daq
                </span>
                <span className="font-label-sm text-label-sm text-secondary font-medium">
                  Bosh oshpaz: Otabek N.
                </span>
              </div>
            </div>
          </section>
          {/* Ordering Ecosystem Footer Strip */}
          <section className="rounded-2xl bg-surface-container-low p-6 flex flex-col md:flex-row items-center justify-between gap-space-md">
            <div className="flex flex-col sm:flex-row items-center gap-space-md text-center sm:text-left">
              <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">
                  call
                </span>
              </div>
              <div>
                <span className="block font-headline-sm text-headline-sm text-on-surface">
                  +998 71 200 44 88
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Yagona call-markaz • Har kuni: 10:00 dan 23:00 gacha
                </span>
              </div>
            </div>
            {/* Supported Payments */}
            <div className="flex items-center gap-space-sm flex-wrap justify-center">
              <span className="font-label-sm text-label-sm text-on-surface-variant mr-1">
                To‘lov turlari:
              </span>
              <span className="px-3 py-1 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md font-bold shadow-sm">
                Uzum Bank
              </span>
              <span className="px-3 py-1 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md font-bold shadow-sm">
                Payme
              </span>
              <span className="px-3 py-1 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md font-bold shadow-sm">
                Click
              </span>
              <span className="px-3 py-1 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md font-bold shadow-sm">
                Naqd pul
              </span>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
