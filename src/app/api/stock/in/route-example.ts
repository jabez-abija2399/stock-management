/**
 * Stock IN API Route - Example Implementation
 * 
 * This demonstrates how to use the stock-operations helper
 * to record stock coming in (purchases, returns, etc.)
 */

import { NextRequest, NextResponse } from 'next/server';
import { recordStockIn } from '@/lib/stock-operations';
import { z } from 'zod';

// Validation schema
const stockInSchema = z.object({
    productId: z.string().min(1, 'Product is required'),
    warehouseId: z.string().min(1, 'Warehouse is required'),
    quantity: z.number().int().positive('Quantity must be positive'),
    userId: z.string().min(1, 'User is required'),

    // Stock IN specific
    supplierId: z.string().optional(),
    purchaserId: z.string().optional(),
    unitCost: z.number().positive().optional(),
    totalCost: z.number().positive().optional(),
    condition: z.string().optional(),

    // Common fields
    batchNumber: z.string().optional(),
    expiryDate: z.string().datetime().optional(),
    notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate input
        const validatedData = stockInSchema.parse(body);

        // Convert expiryDate string to Date if provided
        const data = {
            ...validatedData,
            expiryDate: validatedData.expiryDate
                ? new Date(validatedData.expiryDate)
                : undefined,
        };

        // Record stock IN using helper function
        // This atomically creates transaction and updates stock level
        const transaction = await recordStockIn(data);

        return NextResponse.json({
            success: true,
            message: 'Stock recorded successfully',
            transaction: {
                id: transaction.id,
                type: transaction.type,
                quantity: transaction.quantity,
                product: transaction.Product.name,
                supplier: transaction.Supplier?.name,
                date: transaction.date,
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Stock IN error:', error);

        if (error instanceof z.ZodError) {
            return NextResponse.json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            }, { status: 400 });
        }

        return NextResponse.json({
            success: false,
            message: error instanceof Error ? error.message : 'Failed to record stock',
        }, { status: 500 });
    }
}
