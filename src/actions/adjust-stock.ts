"use server"
import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth" // Use this for NextAuth v4
import { authOptions } from "@/lib/auth"    // Import your options
export async function adjustStock(stockId: string, newQuantity: number, reason: string) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) return { success: false, error: "Unauthorized" };


        // 1. Get current stock info
        const currentStock = await prisma.stock.findUnique({
            where: { id: stockId },
            include: { Product: true }
        });

        if (!currentStock) return { success: false, error: "Stock record not found" };

        const difference = newQuantity - currentStock.quantity;

        // 2. Perform transaction: Update Stock + Log Transaction
        await prisma.$transaction([
            prisma.stock.update({
                where: { id: stockId },
                data: { quantity: newQuantity }
            }),
            prisma.stockTransaction.create({
                data: {
                    type: "ADJUSTMENT",
                    productId: currentStock.productId,
                    quantity: Math.abs(difference),
                    notes: `Stocktake Correction: ${reason} (system was ${currentStock.quantity}, counted ${newQuantity})`,
                    userId: session.user.id,
                    // If difference is negative, it's effectively an 'OUT', if positive an 'IN'
                    // We mark it as ADJUSTMENT type but use notes to explain direction
                }
            })
        ]);

        revalidatePath("/stock/adjustment");
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Failed to adjust stock" };
    }
}