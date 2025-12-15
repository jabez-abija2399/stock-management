/**
 * API Route: POST /api/stock/out
 * 
 * Purpose: Record outgoing stock (sales, returns, damage, expired)
 * Authentication: Required
 * Required Role: STAFF or higher
 * 
 * Uses stock-operations helper to atomically update both
 * StockTransaction (audit trail) and Stock (current levels)
 * Prevents overselling by validating available stock
 * 
 * Request Body:
 * {
 *   productId: string,
 *   quantity: number,
 *   reason: "SALE" | "RETURN" | "DAMAGE" | "EXPIRED" | "OTHER",
 *   unitPrice: number,
 *   customerId?: string,
 *   invoiceId?: string,
 *   notes?: string,
 * }
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { requireRole } from "@/lib/auth/roles";
import { recordStockOut } from "@/lib/stock-operations";

const stockOutSchema = z.object({
    productId: z.string().min(1, "Product is required"),
    quantity: z.number().int().positive("Quantity must be positive"),
    reason: z.enum(["SALE", "RETURN", "DAMAGE", "EXPIRED", "OTHER"]),
    unitPrice: z.number().positive("Unit price must be positive"),
    customerId: z.string().optional().nullable(),
    invoiceId: z.string().optional().nullable(),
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
        if (body.customerId === "") body.customerId = null;
        if (body.invoiceId === "") body.invoiceId = null;
        if (body.notes === "") body.notes = null;

        const validation = stockOutSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.errors[0].message },
                { status: 400 }
            );
        }

        const { productId, quantity, reason, unitPrice, customerId, invoiceId, notes } = validation.data;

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

        const totalValue = quantity * unitPrice;

        // Use stock-operations helper to atomically update both
        // StockTransaction and Stock tables
        // This will throw error if insufficient stock
        const stockOut = await recordStockOut({
            productId,
            warehouseId: product.warehouseId,
            quantity,
            userId: session.user.id,
            customerId: customerId || undefined,
            invoiceId: invoiceId || undefined,
            reason,
            unitPrice,
            totalValue,
            notes: notes || undefined,
        });

        return NextResponse.json({
            success: true,
            message: "Stock recorded successfully",
            transaction: {
                id: stockOut.id,
                type: stockOut.type,
                quantity: stockOut.quantity,
                product: stockOut.Product.name,
                customer: stockOut.Customer?.name,
                date: stockOut.date,
            }
        });

    } catch (error: any) {
        console.error("Stock Out Error:", error);

        // Handle insufficient stock error
        if (error instanceof Error && error.message.includes('Insufficient stock')) {
            return NextResponse.json(
                {
                    success: false,
                    error: error.message
                },
                { status: 400 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Internal Server Error"
            },
            { status: 500 }
        );
    }
}
