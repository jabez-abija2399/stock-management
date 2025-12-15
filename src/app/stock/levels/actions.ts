"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function updateStockLevel(stockId: string, minLevel: number | null) {
  try {
    await prisma.stock.update({
      where: { id: stockId },
      data: { minLevel }
    });
    
    revalidatePath("/stock/levels");
    revalidatePath("/products");
    revalidatePath("/"); // Update dashboard alerts too
    
    return { success: true };
  } catch (error) {
    console.error("Failed to update stock level:", error);
    return { success: false, error: "Failed to update" };
  }
}