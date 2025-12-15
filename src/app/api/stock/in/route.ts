/**
 * API Route: POST /api/stock/in
 * 
 * Purpose: Record incoming stock (purchases from suppliers)
 * Authentication: Required
 * Required Role: STAFF or higher
 * 
 * Uses stock-operations helper to atomically update both
 * StockTransaction (audit trail) and Stock (current levels)
 * 
 * Request Body:
 * {
 *   productId: string,
 *   quantity: number,
 *   unitCost: number,
 *   supplierId?: string,
 *   purchaserId?: string,
 *   batchNumber?: string,
 *   expiryDate?: string,
 *   condition?: string,
 *   notes?: string,
 * }
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { requireRole } from "@/lib/auth/roles";
import { recordStockIn } from "@/lib/stock-operations";

const stockInSchema = z.object({
    productId: z.string().min(1, "Product is required"),
    quantity: z.number().int().positive("Quantity must be positive"),
    unitCost: z.number().positive("Unit cost must be positive"),
    supplierId: z.string().optional().nullable(),
    purchaserId: z.string().optional().nullable(),
    batchNumber: z.string().optional().nullable(),
    expiryDate: z.string().optional().nullable(),
    condition: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
});

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        if (!requireRole(session, "STAFF")) {
            return NextResponse.json(
                { error: "You don't have permission to perform this action" },
                { status: 403 }
            );
        }

        const body = await req.json();

        // Convert empty strings to null
        if (body.supplierId === "") body.supplierId = null;
        if (body.purchaserId === "") body.purchaserId = null;
        if (body.batchNumber === "") body.batchNumber = null;
        if (body.expiryDate === "") body.expiryDate = null;
        if (body.condition === "") body.condition = null;
        if (body.notes === "") body.notes = null;

        const validation = stockInSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.errors[0].message },
                { status: 400 }
            );
        }

        const { productId, quantity, unitCost, supplierId, purchaserId, batchNumber, expiryDate, condition, notes } = validation.data;

        // Get product to retrieve warehouseId
        const product = await prisma.product.findUnique({
            where: { id: productId },
            select: { warehouseId: true }
        });

        if (!product) {
            return NextResponse.json(
                { error: "Product not found" },
                { status: 404 }
            );
        }

        const totalCost = quantity * unitCost;

        // Use stock-operations helper to atomically update both
        // StockTransaction and Stock tables
        const stockIn = await recordStockIn({
            productId,
            warehouseId: product.warehouseId,
            quantity,
            userId: session.user.id,
            supplierId: supplierId || undefined,
            purchaserId: purchaserId || undefined,
            unitCost,
            totalCost,
            condition: condition || undefined,
            batchNumber: batchNumber || undefined,
            expiryDate: expiryDate ? new Date(expiryDate) : undefined,
            notes: notes || undefined,
        });

        return NextResponse.json({
            success: true,
            message: "Stock recorded successfully",
            transaction: {
                id: stockIn.id,
                type: stockIn.type,
                quantity: stockIn.quantity,
                product: stockIn.Product.name,
                supplier: stockIn.Supplier?.name,
                date: stockIn.date,
            }
        });

    } catch (error) {
        console.error("Stock In Error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Internal Server Error"
            },
            { status: 500 }
        );
    }
}
