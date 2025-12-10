/**
 * API Route: POST /api/stock/out
 * 
 * Purpose: Record outgoing stock (sales to customers)
 * Authentication: Required
 * Required Role: STAFF or higher
 * 
 * Request Body:
 * {
 *   productId: string,      // ID of product being sold
 *   quantity: number,       // Amount of stock to remove (must be positive)
 *   partnerId: string,      // ID of customer (optional for stock out)
 * }
 * 
 * What this endpoint does:
 * 1. Validates user is authenticated and has STAFF role or higher
 * 2. Validates request data
 * 3. Checks if sufficient stock is available
 * 4. Creates a stock transaction record
 * 5. Updates product quantity (decreases it)
 * 6. Both operations happen in a database transaction (all-or-nothing)
 * 
 * Returns: Created transaction object or error if insufficient stock
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { requireRole } from "@/lib/auth/roles";

// Define validation schema for stock out request
const stockOutSchema = z.object({
    productId: z.string().min(1, "Product is required"),
    quantity: z.number().int().positive("Quantity must be positive"),
    partnerId: z.string().optional().nullable(),  // Optional customer ID
});

export async function POST(req: Request) {
    try {
        // Step 1: Check if user is authenticated
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        // Step 2: Check if user has required role (STAFF or higher)
        if (!requireRole(session, "STAFF")) {
            return NextResponse.json(
                { error: "You don't have permission to perform this action" },
                { status: 403 }
            );
        }

        // Step 3: Parse and validate request body
        const body = await req.json();

        // Convert empty string to null for partnerId
        if (body.partnerId === "") body.partnerId = null;

        // Validate data against schema
        const validation = stockOutSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.errors[0].message },
                { status: 400 }
            );
        }

        const { productId, quantity, partnerId } = validation.data;

        // Step 4: Perform database operations in a transaction
        const result = await prisma.$transaction(async (tx) => {
            // First, check if product exists and has sufficient stock
            const product = await tx.product.findUnique({
                where: { id: productId }
            });

            if (!product) {
                // Throw error if product doesn't exist
                // This will rollback the transaction
                throw new Error("Product not found");
            }

            if (product.quantity < quantity) {
                // Throw error if not enough stock available
                // This prevents selling more than we have
                throw new Error("Insufficient stock");
            }

            // Create stock transaction record (audit trail)
            const transaction = await tx.stockTransaction.create({
                data: {
                    type: "OUT",             // Mark as outgoing stock
                    quantity,                // Amount removed
                    productId,               // Which product
                    userId: session.user.id, // Who performed this action
                    customerId: partnerId || null,  // Which customer (if any)
                },
            });

            // Update product quantity (decrease it)
            // 'decrement' is atomic operation that subtracts from current value
            await tx.product.update({
                where: { id: productId },
                data: {
                    quantity: { decrement: quantity },  // Subtract quantity from stock
                },
            });

            return transaction;
        });

        // Step 5: Return success response
        return NextResponse.json(result);

    } catch (error: any) {
        console.error("Stock Out Error:", error);

        // Handle specific business logic errors
        if (error.message === "Insufficient stock" || error.message === "Product not found") {
            // Return 400 Bad Request for business logic errors
            return NextResponse.json(
                { error: error.message },
                { status: 400 }
            );
        }

        // Return generic error for unexpected errors
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
