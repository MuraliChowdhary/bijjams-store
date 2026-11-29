import { prisma, Role, StockStatus, MedicineStockStatus } from '../index';

async function main() {
  const passwordHash = await Bun.password.hash('Password123!', {
    algorithm: 'bcrypt',
    cost: 10,
  });

  // 1. Shared Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bijjamfarms.com' },
    update: {},
    create: {
      email: 'admin@bijjamfarms.com',
      passwordHash,
      fullName: 'Bijjam Admin',
      role: Role.ADMIN,
    },
  });

  const pharmacist = await prisma.user.upsert({
    where: { email: 'pharmacist@ecoplantix.com' },
    update: {},
    create: {
      email: 'pharmacist@ecoplantix.com',
      passwordHash,
      fullName: 'Dr. Kavya Pharmacist',
      role: Role.PHARMACIST,
    },
  });

  const ananya = await prisma.user.upsert({
    where: { email: 'ananya@example.com' },
    update: {},
    create: {
      email: 'ananya@example.com',
      passwordHash,
      fullName: 'Ananya Rao',
      role: Role.CUSTOMER,
    },
  });

  // Default Hyderabad Address for Ananya
  const existingAddr = await prisma.address.findFirst({
    where: { userId: ananya.id, city: 'Hyderabad' },
  });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        userId: ananya.id,
        type: 'SHIPPING',
        fullName: 'Ananya Rao',
        phone: '9876543210',
        addressLine1: 'Plot 42, Jubilee Hills Road No 10',
        city: 'Hyderabad',
        state: 'Telangana',
        postalCode: '500033',
        country: 'India',
        isDefault: true,
      },
    });
  }

  // 2. Membership Plans
  const plans = [
    { id: 'plan-3m', name: '3 Months', durationDays: 90, pricePaise: 14900, discountPct: 15 },
    { id: 'plan-6m', name: '6 Months', durationDays: 180, pricePaise: 24900, discountPct: 15 },
    { id: 'plan-12m', name: '12 Months', durationDays: 365, pricePaise: 49900, discountPct: 15 },
  ];
  for (const plan of plans) {
    await prisma.membership.upsert({
      where: { id: plan.id },
      update: { pricePaise: plan.pricePaise, discountPct: plan.discountPct, active: true },
      create: plan,
    });
  }

  // 3. Active Coupon TBIF10
  await prisma.coupon.upsert({
    where: { code: 'TBIF10' },
    update: { active: true, minOrderPaise: 300000, discountValue: 10 },
    create: {
      code: 'TBIF10',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderPaise: 300000,
      active: true,
    },
  });

  // 4. Organic Categories & Products
  const catGhee = await prisma.category.upsert({
    where: { name: 'A2 Ghee & Oils' },
    update: {},
    create: { name: 'A2 Ghee & Oils', description: 'Cultured A2 Bilona Ghee and cold-pressed oils' },
  });
  const catGrains = await prisma.category.upsert({
    where: { name: 'Heritage Grains & Flours' },
    update: {},
    create: { name: 'Heritage Grains & Flours', description: 'Stone-ground millets and Khapli wheat' },
  });
  const catHoney = await prisma.category.upsert({
    where: { name: 'Raw Honey & Preserves' },
    update: {},
    create: { name: 'Raw Honey & Preserves', description: 'Unprocessed forest honey and floral preserves' },
  });

  const organicProducts = [
    {
      id: 'org-ghee',
      name: 'A2 Gir Cow Cultured Ghee',
      description: 'Traditional Bilona-churned A2 ghee from free-grazing Gir cows.',
      categoryId: catGhee.id,
      stockStatus: StockStatus.IN_STOCK,
      concernTags: ['Immunity', 'Digestive'],
      farmDetails: 'Bhodani Regenerative Farm, Pune',
      variants: [
        { sku: 'GHEE-300G', weightLabel: '300g', pricePaise: 95000, stockQuantity: 25 },
        { sku: 'GHEE-500G', weightLabel: '500g', pricePaise: 155000, stockQuantity: 20 },
        { sku: 'GHEE-1KG', weightLabel: '1kg', pricePaise: 295000, stockQuantity: 15 },
      ],
    },
    {
      id: 'org-ragi',
      name: 'Sprouted Ragi Flour',
      description: 'Calcium-rich sprouted finger millet flour, easy to digest.',
      categoryId: catGrains.id,
      stockStatus: StockStatus.IN_STOCK,
      concernTags: ['Low GI', 'Digestive'],
      farmDetails: 'Zaheerabad Millet Collective, Telangana',
      variants: [
        { sku: 'RAGI-500G', weightLabel: '500g', pricePaise: 22000, stockQuantity: 40 },
        { sku: 'RAGI-1KG', weightLabel: '1kg', pricePaise: 41000, stockQuantity: 30 },
      ],
    },
    {
      id: 'org-khapli',
      name: 'Khapli Wheat Atta',
      description: 'Ancient Emmer wheat stone-ground for low glycemic index rotis.',
      categoryId: catGrains.id,
      stockStatus: StockStatus.IN_STOCK,
      concernTags: ['Low GI', 'Digestive'],
      farmDetails: 'Satara Organic Growers, Maharashtra',
      variants: [
        { sku: 'KHAPLI-1KG', weightLabel: '1kg', pricePaise: 26000, stockQuantity: 35 },
      ],
    },
    {
      id: 'org-honey',
      name: 'Multifloral Forest Honey',
      description: 'Raw, unheated wild forest honey rich in natural enzymes.',
      categoryId: catHoney.id,
      stockStatus: StockStatus.IN_STOCK,
      concernTags: ['Immunity'],
      farmDetails: 'Nallamala Forest Apiary, Andhra Pradesh',
      variants: [
        { sku: 'HONEY-300G', weightLabel: '300g', pricePaise: 45000, stockQuantity: 30 },
        { sku: 'HONEY-500G', weightLabel: '500g', pricePaise: 72000, stockQuantity: 25 },
      ],
    },
    {
      id: 'org-gulkand',
      name: 'Chaitri Rose Gulkand',
      description: 'Sun-cooked Damask rose petals with rock candy.',
      categoryId: catHoney.id,
      stockStatus: StockStatus.PRE_LAUNCH,
      concernTags: ['Digestive'],
      farmDetails: 'Pushkar Rose Farms, Rajasthan',
      variants: [
        { sku: 'GULKAND-300G', weightLabel: '300g', pricePaise: 38000, stockQuantity: 0 },
      ],
    },
    {
      id: 'org-bajra',
      name: 'Bajra Poha',
      description: 'Lightly flattened pearl millet flakes for quick nutritious breakfasts.',
      categoryId: catGrains.id,
      stockStatus: StockStatus.IN_STOCK,
      concernTags: ['Low GI'],
      farmDetails: 'Zaheerabad Millet Collective, Telangana',
      variants: [
        { sku: 'BAJRA-500G', weightLabel: '500g', pricePaise: 18000, stockQuantity: 50 },
      ],
    },
  ];

  for (const prod of organicProducts) {
    const { variants, ...productData } = prod;
    await prisma.organicProduct.upsert({
      where: { id: prod.id },
      update: productData,
      create: productData,
    });
    for (const v of variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: { pricePaise: v.pricePaise, stockQuantity: v.stockQuantity },
        create: { ...v, productId: prod.id },
      });
    }
  }

  // 5. Ecoplantix Medicines & FEFO Batches
  const now = new Date();
  const pastDate = new Date(now.getTime() - 30 * 86400000);
  const earlyFuture = new Date(now.getTime() + 60 * 86400000);
  const lateFuture = new Date(now.getTime() + 180 * 86400000);
  const mfdDate = new Date(now.getTime() - 180 * 86400000);

  const medicines = [
    {
      id: 'med-ashwa',
      name: 'Ashwagandha Root Extract',
      description: 'Standardized 5% withanolides for stress and vitality (OTC).',
      requiresPrescription: false,
      stockStatus: MedicineStockStatus.IN_STOCK,
      pricePaise: 49900,
    },
    {
      id: 'med-triphala',
      name: 'Triphala Digestive Tablets',
      description: 'Gentle overnight digestive support (OTC).',
      requiresPrescription: false,
      stockStatus: MedicineStockStatus.IN_STOCK,
      pricePaise: 29900,
    },
    {
      id: 'med-liver-rx',
      name: 'Herbal Liver Support Syrup',
      description: 'Clinical hepatoprotective formulation (Rx required).',
      requiresPrescription: true,
      stockStatus: MedicineStockStatus.IN_STOCK,
      pricePaise: 65000,
    },
    {
      id: 'med-joint-rx',
      name: 'Ayurvedic Joint Relief Formulation',
      description: 'Targeted anti-inflammatory botanicals (Rx required).',
      requiresPrescription: true,
      stockStatus: MedicineStockStatus.IN_STOCK,
      pricePaise: 85000,
    },
  ];

  for (const med of medicines) {
    await prisma.medicine.upsert({
      where: { id: med.id },
      update: med,
      create: med,
    });

    const batches = [
      {
        id: `${med.id}-batch-expired`,
        batchNumber: `${med.id.toUpperCase()}-EXP`,
        mfdDate,
        expiryDate: pastDate,
        stockQuantity: 10,
      },
      {
        id: `${med.id}-batch-early`,
        batchNumber: `${med.id.toUpperCase()}-EARLY`,
        mfdDate,
        expiryDate: earlyFuture,
        stockQuantity: 5,
      },
      {
        id: `${med.id}-batch-late`,
        batchNumber: `${med.id.toUpperCase()}-LATE`,
        mfdDate,
        expiryDate: lateFuture,
        stockQuantity: 20,
      },
    ];

    for (const b of batches) {
      await prisma.medicineBatch.upsert({
        where: { id: b.id },
        update: { stockQuantity: b.stockQuantity, expiryDate: b.expiryDate },
        create: { ...b, medicineId: med.id },
      });
    }
  }

  console.log('Seed completed:', {
    users: [admin.email, pharmacist.email, ananya.email],
    organicProducts: organicProducts.length,
    medicines: medicines.length,
  });
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
