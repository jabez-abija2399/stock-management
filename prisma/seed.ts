import { PrismaClient } from '../src/generated/prisma'

const prisma = new PrismaClient()

async function main() {
  await prisma.category.createMany({
    data: [
      { name: 'Medicines' },
      { name: 'Electronics' },
      { name: 'Groceries' },
      { name: 'yabets' },
      { name: 'Electronics' },
      { name: 'Groceries' },
      { name: 'yabets' },
    ],
    skipDuplicates: true,
  })

  await prisma.warehouse.createMany({
    data: [
      { name: 'Main Warehouse', location: 'City Center' },
      { name: 'Secondary Warehouse', location: 'Suburb' },
       { name: '3 Warehouse', location: 'City Center' },
      { name: '4 Warehouse', location: 'Suburb' },
    ],
    skipDuplicates: true,
  })

  // Create a supplier first
  const supplier = await prisma.supplier.create({
    data: {
      name: 'General Supplier',
      email: 'supplier@example.com',
      phone: '123-456-7890',
      address: '123 Main St'
    }
  })

  // Get the first category and warehouse for products
  const category = await prisma.category.findFirst()
  const warehouse = await prisma.warehouse.findFirst()

  if (category && warehouse) {
    await prisma.product.createMany({
      data: [
        { 
          name: 'Aspirin', 
          sku: 'ASP-001',
          price: 5.99, 
          quantity: 100,
          categoryId: category.id,
          supplierId: supplier.id,
          warehouseId: warehouse.id
        },
        { 
          name: 'Laptop', 
          sku: 'LAP-001',
          price: 899.99, 
          quantity: 25,
          categoryId: category.id,
          supplierId: supplier.id,
          warehouseId: warehouse.id
        },
        { 
          name: 'Bread', 
          sku: 'BRD-001',
          price: 2.49, 
          quantity: 50,
          categoryId: category.id,
          supplierId: supplier.id,
          warehouseId: warehouse.id
        },
      ],
      skipDuplicates: true,
    })
  }

  console.log('✅ Database seeding complete')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
