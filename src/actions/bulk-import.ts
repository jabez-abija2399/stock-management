"use server"

import { prisma } from "@/lib/db"

interface BulkProductData {
  name: string
  sku: string // Unique identifier
  quantity: number
  minLevel: number
  categoryName: string // e.g., "Electronics"
}

export async function importProducts(products: BulkProductData[]) {
  try {
    let successCount = 0;
    let errors = [];

    // We process one by one to handle categories safely
    // (Prisma createMany doesn't let us connect relations easily in one go)
    for (const item of products) {
      try {
        // 1. Find or Create Category
        // This ensures "Electronics" exists before linking to it
        let category = await prisma.category.findFirst({ where: { name: item.categoryName } });
        
        if (!category) {
          category = await prisma.category.create({ data: { name: item.categoryName } });
        }

        // 2. Create the Product
        await prisma.product.create({
          data: {
            name: item.name,
            sku: item.sku,
            quantity: item.quantity,
            minLevel: item.minLevel,
            categoryId: category.id,
            // You might want default values for others
          }
        });

        // 3. Optional: Create an Initial Stock Transaction for the history
        // If quantity > 0, we should record where it came from (Import)
        
        successCount++;
      } catch (err: any) {
        // If it fails (e.g., SKU already exists), log it but don't stop the whole process
        errors.push(`Failed to import ${item.name} (${item.sku}): ${err.message}`);
      }
    }

    return { success: true, count: successCount, errors };
  } catch (error) {
    console.error("Bulk Import Error:", error);
    return { success: false, error: "System failed to process import." };
  }
}