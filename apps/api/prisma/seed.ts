import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create store
  const store = await prisma.store.upsert({
    where: { code: 'STORE001' },
    update: {},
    create: {
      code: 'STORE001',
      name: 'Main Store',
      address: '123 Wine Street',
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      postalCode: '94102',
      phone: '+1-555-0100',
      email: 'store@poswines.com',
    },
  });

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@poswines.com' },
    update: {},
    create: {
      email: 'admin@poswines.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      storeId: store.id,
    },
  });

  // Create cashier user
  const cashier = await prisma.user.upsert({
    where: { email: 'cashier@poswines.com' },
    update: {},
    create: {
      email: 'cashier@poswines.com',
      password: await bcrypt.hash('cashier123', 10),
      firstName: 'John',
      lastName: 'Cashier',
      role: UserRole.CASHIER,
      storeId: store.id,
    },
  });

  // Create categories
  const redWineCategory = await prisma.category.upsert({
    where: { id: 'red-wine-cat' },
    update: {},
    create: {
      id: 'red-wine-cat',
      name: 'Red Wine',
      description: 'Red wines from various regions',
    },
  });

  const whiteWineCategory = await prisma.category.upsert({
    where: { id: 'white-wine-cat' },
    update: {},
    create: {
      id: 'white-wine-cat',
      name: 'White Wine',
      description: 'White wines from various regions',
    },
  });

  // Create tax category
  const alcoholTaxCategory = await prisma.taxCategory.upsert({
    where: { name: 'Alcohol' },
    update: {},
    create: {
      name: 'Alcohol',
      description: 'Standard alcohol tax',
      taxRates: {
        create: [
          {
            name: 'Standard Tax',
            rate: 10,
            isExcise: false,
            isActive: true,
          },
          {
            name: 'Excise Tax',
            rate: 5,
            isExcise: true,
            isActive: true,
          },
        ],
      },
    },
  });

  // Create sample products
  await prisma.product.upsert({
    where: { sku: 'WINE-RED-001' },
    update: {},
    create: {
      sku: 'WINE-RED-001',
      barcode: '123456789001',
      name: 'Cabernet Sauvignon 2019',
      description: 'Premium red wine from Napa Valley',
      categoryId: redWineCategory.id,
      taxCategoryId: alcoholTaxCategory.id,
      basePrice: 25.00,
      sellingPrice: 35.00,
      alcoholContent: 13.5,
      volume: 750,
      unit: 'ml',
      minStockLevel: 10,
      maxStockLevel: 100,
      reorderPoint: 20,
      ageRestricted: true,
      minAge: 21,
    },
  });

  await prisma.product.upsert({
    where: { sku: 'WINE-WHITE-001' },
    update: {},
    create: {
      sku: 'WINE-WHITE-001',
      barcode: '123456789002',
      name: 'Chardonnay 2020',
      description: 'Elegant white wine from Sonoma',
      categoryId: whiteWineCategory.id,
      taxCategoryId: alcoholTaxCategory.id,
      basePrice: 20.00,
      sellingPrice: 28.00,
      alcoholContent: 12.5,
      volume: 750,
      unit: 'ml',
      minStockLevel: 10,
      maxStockLevel: 100,
      reorderPoint: 20,
      ageRestricted: true,
      minAge: 21,
    },
  });

  // Create sample customer
  await prisma.customer.upsert({
    where: { code: 'CUST001' },
    update: {},
    create: {
      code: 'CUST001',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      phone: '+1-555-0200',
      dateOfBirth: new Date('1990-01-01'),
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('\nTest credentials:');
  console.log('Admin: admin@poswines.com / admin123');
  console.log('Cashier: cashier@poswines.com / cashier123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
