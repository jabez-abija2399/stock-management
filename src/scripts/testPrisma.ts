import { PrismaClient } from "../../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Testing Prisma database connection...\n');
  
  // Test Categories
  const categories = await prisma.category.findMany();
  console.log('📂 Categories:', categories.length);
  console.log(categories);
  
  // Test Warehouses
  const warehouses = await prisma.warehouse.findMany();
  console.log('\n🏢 Warehouses:', warehouses.length);
  console.log(warehouses);
  
  // Test Users (should be empty)
  const users = await prisma.user.findMany();
  console.log('\n👥 Users:', users.length);
  console.log(users);
}

main();
