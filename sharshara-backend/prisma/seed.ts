/**
 * Boshlang'ich ma'lumotlar: filiallar, menyu, xodimlar, ruxsatlar, promokod va demo buyurtmalar.
 * Qayta ishga tushirsa bo'ladi — avval hammasini tozalaydi.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/db.ts';
import { DEFAULT_PERMISSIONS, ROLES } from '../src/domain.ts';
import { menuCategories, menuDishes } from './seed-data/menu.ts';
import { popularDishes } from './seed-data/popular.ts';

const popularCategory: Record<string, string> = { osh: 'osh', somsa: 'tandir', shashlik: 'kabob', lagmon: 'suyuq' };

/** Masofaviy (Turso) baza — production deb hisoblanadi */
const isRemote = !(process.env.DATABASE_URL ?? '').startsWith('file:');

async function main() {
  if (isRemote) {
    const orders = await prisma.order.count().catch(() => 0);
    if (orders > 0 && process.env.SEED_FORCE !== '1') {
      throw new Error(`Production bazada ${orders} ta buyurtma bor. Seed hammasini o‘chiradi — davom etish uchun SEED_FORCE=1 bering.`);
    }
    if (!process.env.SEED_PASSWORD || process.env.SEED_PASSWORD === 'sharshara123' || process.env.SEED_PASSWORD.length < 10) {
      throw new Error('Production uchun SEED_PASSWORD kamida 10 belgili, demo paroldan farqli bo‘lishi kerak.');
    }
  }

  await prisma.orderEvent.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.dishOption.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.category.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.promo.deleteMany();

  await prisma.branch.createMany({
    data: [
      { id: 'chilonzor', name: 'Chilonzor filiali', address: 'Chilonzor 9-mavze, Qatortol ko‘chasi, 28A', headChef: 'Jamshid U.', deliveryEta: '25-35 daq', revenueGoal: 27_000_000 },
      { id: 'yunusobod', name: 'Yunusobod filiali', address: 'Amir Temur shoh ko‘chasi, 107B', headChef: 'Baxtiyor R.', deliveryEta: '30-40 daq', revenueGoal: 20_000_000 },
      { id: 'mirobod', name: 'Mirobod filiali', address: 'Nukus ko‘chasi, 46-uy', headChef: 'Otabek N.', deliveryEta: '20-30 daq', revenueGoal: 16_000_000 },
    ],
  });

  await prisma.category.createMany({ data: menuCategories.map((c, i) => ({ id: c.id, label: c.label, sort: i })) });

  let sort = 0;
  for (const d of menuDishes) {
    await prisma.dish.create({
      data: {
        id: d.id,
        name: d.name,
        short: d.short,
        description: d.description,
        categoryId: d.category,
        unit: d.unit,
        prepMinutes: d.prepMinutes,
        prepLabel: d.prepLabel,
        image: d.image,
        imageAlt: d.imageAlt,
        badgeTone: d.badge?.tone,
        badgeLabel: d.badge?.label,
        soldOut: !!d.soldOut,
        spicy: !!d.spicy,
        diet: !!d.diet,
        sort: sort++,
        portions: { create: d.portions.map((p, i) => ({ id: p.id, label: p.label, price: p.price, sort: i })) },
        addons: {
          create: (d.addons ?? []).map((a, i) => ({
            id: a.id,
            label: a.label,
            price: a.price,
            sort: i,
            defaultOn: (d.defaultAddons ?? []).includes(a.id),
          })),
        },
      },
    });
  }
  // Bosh sahifadagi "Mashhur taomlar" (menyuda yo'q bo'lganlari)
  for (const d of popularDishes) {
    if (await prisma.dish.findUnique({ where: { id: d.id } })) continue;
    await prisma.dish.create({
      data: {
        id: d.id,
        name: d.name,
        short: d.description.slice(0, 60),
        description: d.description,
        categoryId: popularCategory[d.category] ?? 'osh',
        unit: d.portion,
        prepMinutes: parseInt(d.time, 10) || 20,
        prepLabel: d.time,
        image: d.image,
        imageAlt: d.imageAlt,
        badgeLabel: d.badge.label,
        sort: sort++,
        portions: { create: [{ id: 'standart', label: d.portion, price: d.price }] },
      },
    });
  }

  await prisma.rolePermission.createMany({
    data: ROLES.flatMap((role) => DEFAULT_PERMISSIONS[role].map((permission) => ({ role, permission }))),
  });

  const password = process.env.SEED_PASSWORD ?? 'sharshara123';
  const hash = await bcrypt.hash(password, 10);
  // Production: faqat bitta admin (telefon ADMIN_PHONE dan). Qolgan xodimlarni admin paneldan qo'shasiz.
  const adminPhone = (process.env.ADMIN_PHONE ?? '').replace(/D/g, '');
  if (isRemote && !/^998d{9}$/.test(adminPhone)) throw new Error('Production uchun ADMIN_PHONE kerak (998XXXXXXXXX).');
  const demoStaff = [
    { fullName: 'Abdulla Karimov', phone: '+998901112233', email: 'abdulla@sharshara.uz', role: 'ADMIN', branchId: null },
    { fullName: 'Dilshodbek To‘xtasinov', phone: '+998935554433', email: 'dilshodbek@sharshara.uz', role: 'MANAGER', branchId: 'chilonzor' },
    { fullName: 'Nigora Yusupova', phone: '+998977890011', email: 'nigora@sharshara.uz', role: 'WAITER', branchId: 'mirobod' },
    { fullName: 'Jamshid Usmonov', phone: '+998901234500', email: null, role: 'COOK', branchId: 'chilonzor' },
    { fullName: 'Dilshod Tursunov', phone: '+998901234567', email: null, role: 'COURIER', branchId: 'chilonzor', vehicle: 'Spark • 01 A 777 BA', onShift: true },
    { fullName: 'Farrux Karimov', phone: '+998909876543', email: null, role: 'COURIER', branchId: 'yunusobod', vehicle: 'Damas • 01 B 123 CA' },
  ];
  const staff = isRemote
    ? [{ fullName: process.env.ADMIN_NAME || 'Administrator', phone: `+${adminPhone}`, email: null, role: 'ADMIN', branchId: null }]
    : demoStaff;
  const users: Record<string, string> = {};
  for (const s of staff) {
    const u = await prisma.user.create({ data: { ...s, passwordHash: hash } });
    users[s.phone] = u.id;
  }

  await prisma.promo.create({ data: { code: 'SHARSHARA2024', discount: 15_000 } });

  // Demo buyurtmalar (admin panel va kuzatuv uchun)
  const now = Date.now();
  const min = (m: number) => new Date(now - m * 60_000);
  const demo = [
    { code: 'SH-4821', branchId: 'chilonzor', status: 'IN_TRANSIT', name: 'Sardor Mirzayev', phone: '+998909876543', courier: '+998901234567', ago: 25, items: [['toy-oshi', 2], ['gijduvon-somsa', 2]] },
    { code: 'SH-4826', branchId: 'chilonzor', status: 'DELIVERED', name: 'Temur Vohidov', phone: '+998944567890', courier: '+998909876543', ago: 60, items: [['uygur-lagmon', 1]] },
    { code: 'SH-4827', branchId: 'mirobod', status: 'READY', name: 'Otabek Aliyev', phone: '+998977654321', courier: null, ago: 12, items: [['qiyma-kabob', 6]] },
    { code: 'SH-4828', branchId: 'yunusobod', status: 'PREPARING', name: 'Nilufar Karimova', phone: '+998939311234', courier: null, ago: 6, items: [['gijduvon-somsa', 4], ['chuchvara', 1]] },
    { code: 'SH-4829', branchId: 'chilonzor', status: 'RECEIVED', name: 'Sardor Mirzayev', phone: '+998909876543', courier: null, ago: 2, items: [['qazili-osh', 2], ['rayhonli-limonad', 1]] },
  ] as const;

  // Production bazaga soxta buyurtmalar yozilmaydi
  for (const o of isRemote ? [] : demo) {
    const items = [];
    for (const [dishId, qty] of o.items) {
      const dish = await prisma.dish.findUniqueOrThrow({ where: { id: dishId }, include: { portions: true } });
      const p = dish.portions[0];
      items.push({ dishId, name: dish.name, details: p.label, portionId: p.id, unitPrice: p.price, qty });
    }
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    const flow = ['RECEIVED', 'PREPARING', 'READY', 'IN_TRANSIT', 'DELIVERED'];
    const reached = flow.slice(0, flow.indexOf(o.status) + 1);
    await prisma.order.create({
      data: {
        code: o.code,
        branchId: o.branchId,
        status: o.status,
        customerName: o.name,
        customerPhone: o.phone,
        address: 'Mirzo Ulug‘bek tumani, Buyuk Ipak Yo‘li 42',
        paymentMethod: 'CLICK',
        paymentStatus: 'PAID',
        subtotal,
        deliveryFee: 10_000,
        total: subtotal + 10_000,
        courierId: o.courier ? users[o.courier] : null,
        createdAt: min(o.ago),
        items: { create: items },
        events: { create: reached.map((status, i) => ({ status, createdAt: min(o.ago - i * 4) })) },
      },
    });
  }

  console.log(isRemote ? "Seed tayyor (production): filiallar, menyu, xodimlar. Parol — SEED_PASSWORD." : `Seed tayyor. Xodimlar paroli: ${password} (admin: +998901112233)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
