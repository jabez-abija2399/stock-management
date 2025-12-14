import { PrismaClient } from '../src/generated/prisma'
import { hash } from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create categories
  console.log('Creating categories...')
  await prisma.category.createMany({
    data: [
      { name: 'Medicines' },
      { name: 'Electronics' },
      { name: 'Groceries' },
      { name: 'Office Supplies' },
      { name: 'Hardware' },
    ],
    skipDuplicates: true,
  })

  // Create warehouses
  console.log('Creating warehouses...')
  await prisma.warehouse.createMany({
    data: [
      { name: 'Main Warehouse', location: 'City Center' },
      { name: 'Secondary Warehouse', location: 'Suburb' },
      { name: 'North Warehouse', location: 'North District' },
    ],
    skipDuplicates: true,
  })

  // Create suppliers
  console.log('Creating suppliers...')
  const supplier1 = await prisma.supplier.upsert({
    where: { id: 'supplier-1' },
    update: {},
    create: {
      id: 'supplier-1',
      name: 'MedSupply Co.',
      email: 'contact@medsupply.com',
      phone: '123-456-7890',
      address: '123 Medical Ave'
    }
  })

  const supplier2 = await prisma.supplier.upsert({
    where: { id: 'supplier-2' },
    update: {},
    create: {
      id: 'supplier-2',
      name: 'TechWorld Inc.',
      email: 'sales@techworld.com',
      phone: '098-765-4321',
      address: '456 Tech Street'
    }
  })

  // Create customers
  console.log('Creating customers...')
  await prisma.customer.createMany({
    data: [
      {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '555-0001',
        address: '789 Customer Lane'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '555-0002',
        address: '321 Buyer Road'
      },
    ],
    skipDuplicates: true,
  })

  // Create purchasers
  console.log('Creating purchasers...')
  await prisma.purchaser.createMany({
    data: [
      {
        name: 'Alice Johnson',
        email: 'alice@company.com',
        phone: '555-1001',
        department: 'Procurement'
      },
      {
        name: 'Bob Williams',
        email: 'bob@company.com',
        phone: '555-1002',
        department: 'Purchasing'
      },
    ],
    skipDuplicates: true,
  })

  // Create admin user
  console.log('Creating admin user...')
  const password = await hash('admin123', 10)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@example.com',
      password,
      role: 'SUPER_ADMIN',
      updatedAt: new Date(),
    }
  })

  // Get references
  const category = await prisma.category.findFirst()
  const warehouse = await prisma.warehouse.findFirst()
  const customer = await prisma.customer.findFirst()
  const purchaser = await prisma.purchaser.findFirst()

  if (category && warehouse) {
    // Create products
    console.log('Creating products...')
    const product1 = await prisma.product.upsert({
      where: { sku: 'ASP-001' },
      update: {},
      create: {
        name: 'Aspirin 500mg',
        sku: 'ASP-001',
        description: 'Pain relief medication, 100 tablets per bottle',
        categoryId: category.id,
        warehouseId: warehouse.id,
      }
    })

    const product2 = await prisma.product.upsert({
      where: { sku: 'LAP-001' },
      update: {},
      create: {
        name: 'Dell Laptop XPS 15',
        sku: 'LAP-001',
        description: 'High-performance laptop with 16GB RAM',
        categoryId: category.id,
        warehouseId: warehouse.id,
      }
    })

    const product3 = await prisma.product.upsert({
      where: { sku: 'BRD-001' },
      update: {},
      create: {
        name: 'Whole Wheat Bread',
        sku: 'BRD-001',
        description: 'Fresh baked whole wheat bread',
        categoryId: category.id,
        warehouseId: warehouse.id,
      }
    })

    // Create stock transactions (IN)
    console.log('Creating stock IN transactions...')
    await prisma.stockTransaction.createMany({
      data: [
        {
          type: 'IN',
          productId: product1.id,
          quantity: 100,
          unitCost: 4.50,
          totalCost: 450.00,
          supplierId: supplier1.id,
          purchaserId: purchaser?.id,
          userId: adminUser.id,
          batchNumber: 'BATCH-001',
          expiryDate: new Date('2026-12-31'),
          condition: 'Good',
        },
        {
          type: 'IN',
          productId: product2.id,
          quantity: 25,
          unitCost: 799.99,
          totalCost: 19999.75,
          supplierId: supplier2.id,
          purchaserId: purchaser?.id,
          userId: adminUser.id,
          condition: 'New',
        },
        {
          type: 'IN',
          productId: product3.id,
          quantity: 50,
          unitCost: 1.50,
          totalCost: 75.00,
          supplierId: supplier1.id,
          userId: adminUser.id,
          expiryDate: new Date('2025-01-15'),
          condition: 'Fresh',
        },
      ],
      skipDuplicates: true,
    })

    // Create stock transactions (OUT)
    console.log('Creating stock OUT transactions...')
    await prisma.stockTransaction.createMany({
      data: [
        {
          type: 'OUT',
          productId: product1.id,
          quantity: 10,
          reason: 'SALE',
          unitPrice: 5.99,
          totalValue: 59.90,
          customerId: customer?.id,
          invoiceId: 'INV-001',
          userId: adminUser.id,
          notes: 'Regular sale to customer',
        },
        {
          type: 'OUT',
          productId: product2.id,
          quantity: 2,
          reason: 'SALE',
          unitPrice: 899.99,
          totalValue: 1799.98,
          customerId: customer?.id,
          invoiceId: 'INV-002',
          userId: adminUser.id,
        },
        {
          type: 'OUT',
          productId: product3.id,
          quantity: 5,
          reason: 'DAMAGE',
          unitPrice: 2.49,
          totalValue: 12.45,
          userId: adminUser.id,
          notes: 'Damaged during transport',
        },
      ],
      skipDuplicates: true,
    })
  }

  console.log('✅ Database seeding complete!')
  console.log('📧 Admin login: admin@example.com / admin123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
