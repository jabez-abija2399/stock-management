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
    // Get the current user for the transaction history
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth"); 
    const session = await getServerSession(authOptions);

    let successCount = 0;
    const errors: string[] = [];

    // Get or Create a default warehouse
    let warehouse = await prisma.warehouse.findFirst();
    if (!warehouse) {
      warehouse = await prisma.warehouse.create({
        data: { name: "Main Warehouse", location: "Default Location" }
      });
    }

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
        const product = await prisma.product.create({
          data: {
            name: item.name,
            sku: item.sku,
            categoryId: category.id,
            warehouseId: warehouse.id, // Required by schema
          }
        });

        // 3. Create Stock record and Transaction
        const { recordStockIn } = await import("@/lib/stock-operations");
        
        if (item.quantity > 0) {
            await recordStockIn({
                productId: product.id,
                warehouseId: warehouse.id,
                quantity: item.quantity,
                userId: session?.user?.id || "system", // Fallback to 'system' if not logged in
                notes: "Initial bulk import"
            });
        } else {
            // Even if quantity is 0, we should create the stock record for minLevel
            await prisma.stock.create({
                data: {
                    productId: product.id,
                    warehouseId: warehouse.id,
                    quantity: 0,
                    minLevel: item.minLevel
                }
            });
        }

        // 4. Update minLevel if we used recordStockIn (since recordStockIn doesn't set it)
        if (item.quantity > 0 && item.minLevel !== undefined) {
            await prisma.stock.update({
                where: {
                    productId_warehouseId: {
                        productId: product.id,
                        warehouseId: warehouse.id
                    }
                },
                data: {
                    minLevel: item.minLevel
                }
            });
        }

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