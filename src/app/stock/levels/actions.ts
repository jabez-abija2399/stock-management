"use server"

import { prisma } from "@/lib/db"
import { getUserWithRole, NOT_ALLOWED } from "@/lib/auth/guard"
import { revalidatePath } from "next/cache"

export async function updateStockLevel(stockId: string, minLevel: number | null) {
  if (!(await getUserWithRole("STAFF"))) return NOT_ALLOWED;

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

import { recordStockAdjustment } from "@/lib/stock-operations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function submitStockAdjustment(
  productId: string,
  warehouseId: string,
  newQuantity: number,
  reason: string
) {
  if (!(await getUserWithRole("STAFF"))) return NOT_ALLOWED;

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return { success: false, error: "Unauthorized" };

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return { success: false, error: "User not found" };

  try {
    await recordStockAdjustment({
      productId,
      warehouseId,
      newQuantity,
      reason,
      userId: user.id
    });

    revalidatePath("/stock/levels");
    revalidatePath("/products");
    return { success: true };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Failed to adjust stock" };
  }
}