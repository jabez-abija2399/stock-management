/**
 * API Route: POST /api/stock/out
 * 
 * Purpose: Record outgoing stock (sales, returns, damage, expired)
 * Authentication: Required
 * Required Role: STAFF or higher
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

        const totalValue = quantity * unitPrice;

        // Create stock out record
        const stockOut = await prisma.stockTransaction.create({
            data: {
                type: "OUT",
                productId,
                quantity,
                reason,
                unitPrice,
                totalValue,
                customerId: customerId || undefined,
                invoiceId: invoiceId || undefined,
                userId: session.user.id,
                notes: notes || undefined,
            },
        });

        return NextResponse.json(stockOut);

    } catch (error: any) {
        console.error("Stock Out Error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
