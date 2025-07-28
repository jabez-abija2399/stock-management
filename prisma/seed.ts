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
