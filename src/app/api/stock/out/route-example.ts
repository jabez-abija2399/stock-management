/**
 * Stock OUT API Route - Example Implementation
 * 
 * This demonstrates how to use the stock-operations helper
 * to record stock going out (sales, damages, transfers, etc.)
 */

import { NextRequest, NextResponse } from 'next/server';
import { recordStockOut } from '@/lib/stock-operations';
import { z } from 'zod';

// Validation schema
const stockOutSchema = z.object({
    productId: z.string().min(1, 'Product is required'),
    warehouseId: z.string().min(1, 'Warehouse is required'),
    quantity: z.number().int().positive('Quantity must be positive'),
    userId: z.string().min(1, 'User is required'),

    // Stock OUT specific
    customerId: z.string().optional(),
    invoiceId: z.string().optional(),
    reason: z.string().optional(),
    unitPrice: z.number().positive().optional(),
    totalValue: z.number().positive().optional(),

    // Common fields
    batchNumber: z.string().optional(),
    notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate input
        const validatedData = stockOutSchema.parse(body);

        // Record stock OUT using helper function
        // This atomically creates transaction and updates stock level
        // Will throw error if insufficient stock
        const transaction = await recordStockOut(validatedData);

        return NextResponse.json({
            success: true,
            message: 'Stock recorded successfully',
            transaction: {
                id: transaction.id,
                type: transaction.type,
                quantity: transaction.quantity,
                product: transaction.Product.name,
                customer: transaction.Customer?.name,
                date: transaction.date,
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Stock OUT error:', error);

        if (error instanceof z.ZodError) {
            return NextResponse.json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            }, { status: 400 });
        }

        // Check for insufficient stock error
        if (error instanceof Error && error.message.includes('Insufficient stock')) {
            return NextResponse.json({
                success: false,
                message: error.message,
            }, { status: 400 });
        }

        return NextResponse.json({
            success: false,
            message: error instanceof Error ? error.message : 'Failed to record stock',
        }, { status: 500 });
    }
}
