/**
 * API Route: POST /api/stock/in
 * 
 * Purpose: Record incoming stock (purchases from suppliers)
 * Authentication: Required
 * Required Role: STAFF or higher
 * 
 * Request Body:
 * {
 *   productId: string,      // ID of product receiving stock
 *   quantity: number,       // Amount of stock to add (must be positive)
 *   partnerId: string,      // ID of supplier (optional for stock in)
 * }
 * 
 * What this endpoint does:
 * 1. Validates user is authenticated and has STAFF role or higher
 * 2. Validates request data (product exists, quantity is positive)
 * 3. Creates a stock transaction record
 * 4. Updates product quantity (increases it)
 * 5. Both operations happen in a database transaction (all-or-nothing)
 * 
 * Returns: Created transaction object
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { requireRole } from "@/lib/auth/roles";

// Define validation schema for stock in request
// This ensures data is valid before processing
const stockInSchema = z.object({
    productId: z.string().min(1, "Product is required"),
    quantity: z.number().int().positive("Quantity must be positive"),
    partnerId: z.string().optional().nullable(),  // Optional supplier ID
});

export async function POST(req: Request) {
    try {
        // Step 1: Check if user is authenticated
        // getServerSession retrieves the logged-in user's session from the request
        const session = await getServerSession(authOptions);

        if (!session?.user) {
            // Return 401 Unauthorized if no session
            return new NextResponse("Unauthorized", { status: 401 });
        }

        // Step 2: Check if user has required role (STAFF or higher)
        // This prevents VIEWER role from creating stock transactions
        if (!requireRole(session, "STAFF")) {
            // Return 403 Forbidden if user doesn't have permission
            return NextResponse.json(
                { error: "You don't have permission to perform this action" },
                { status: 403 }
            );
        }

        // Step 3: Parse and validate request body
        const body = await req.json();

        // Convert empty string to null for partnerId
        // This handles cases where frontend sends "" instead of null
        if (body.partnerId === "") body.partnerId = null;

        // Validate data against schema
        const validation = stockInSchema.safeParse(body);

        if (!validation.success) {
            // Return first validation error
            return NextResponse.json(
                { error: validation.error.errors[0].message },
                { status: 400 }
            );
        }

        // Extract validated data
        const { productId, quantity, partnerId } = validation.data;

        // Step 4: Perform database operations in a transaction
        // A transaction ensures both operations succeed or both fail
        // This prevents data inconsistency (e.g., transaction created but stock not updated)
        const result = await prisma.$transaction(async (tx) => {
            // Create stock transaction record
            // This maintains audit trail of all stock movements
            const transaction = await tx.stockTransaction.create({
                data: {
                    type: "IN",              // Mark as incoming stock
                    quantity,                // Amount added
                    productId,               // Which product
                    userId: session.user.id, // Who performed this action
                    supplierId: partnerId || null,  // Which supplier (if any)
                },
            });

            // Update product quantity (increase it)
            // 'increment' is an atomic operation that adds to the current value
            // This prevents race conditions if multiple requests happen simultaneously
            await tx.product.update({
                where: { id: productId },
                data: {
                    quantity: { increment: quantity },  // Add quantity to current stock
                },
            });

            // Return the created transaction
            return transaction;
        });

        // Step 5: Return success response with transaction data
        return NextResponse.json(result);

    } catch (error) {
        // Log error for debugging
        console.error("Stock In Error:", error);

        // Return generic error to client
        // Don't expose internal error details for security
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
