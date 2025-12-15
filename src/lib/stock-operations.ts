/**
 * Stock Operations Helper
 * 
 * This module provides atomic operations for stock management.
 * It ensures that StockTransaction (audit trail) and Stock (current levels)
 * are always synchronized using database transactions.
 * 
 * IMPORTANT: Always use these functions instead of directly creating
 * StockTransaction or updating Stock records.
 */

import { prisma } from '@/lib/db';
import { TransactionType, Prisma } from '@/generated/prisma';

// ============================================================================
// TYPES
// ============================================================================

export interface StockInData {
    productId: string;
    warehouseId: string;
    quantity: number;
    userId: string;

    // Stock IN specific fields
    supplierId?: string;
    purchaserId?: string;
    unitCost?: number;
    totalCost?: number;
    condition?: string;

    // Common fields
    batchNumber?: string;
    expiryDate?: Date;
    notes?: string;
}

export interface StockOutData {
    productId: string;
    warehouseId: string;
    quantity: number;
    userId: string;

    // Stock OUT specific fields
    customerId?: string;
    invoiceId?: string;
    reason?: string;
    unitPrice?: number;
    totalValue?: number;

    // Common fields
    batchNumber?: string;
    notes?: string;
}

export interface StockAdjustmentData {
    productId: string;
    warehouseId: string;
    newQuantity: number; // The target quantity found during stocktake
    userId: string;
    reason: string;
    notes?: string;
}

// ============================================================================
// MAIN OPERATIONS
// ============================================================================

/**
 * Record stock coming IN (purchases, returns, etc.)
 * Atomically creates transaction record and updates stock level
 */
export async function recordStockIn(data: StockInData) {
    return await prisma.$transaction(async (tx) => {
        // 1. Create transaction record (audit trail)
        const transaction = await tx.stockTransaction.create({
            data: {
                type: 'IN' as TransactionType,
                productId: data.productId,
                quantity: data.quantity,
                userId: data.userId,

                // Stock IN fields
                supplierId: data.supplierId,
                purchaserId: data.purchaserId,
                unitCost: data.unitCost ? new Prisma.Decimal(data.unitCost) : null,
                totalCost: data.totalCost ? new Prisma.Decimal(data.totalCost) : null,
                condition: data.condition,

                // Common fields
                batchNumber: data.batchNumber,
                expiryDate: data.expiryDate,
                notes: data.notes,
            },
            include: {
                Product: true,
                Supplier: true,
                Purchaser: true,
                User: true,
            }
        });

        // 2. Update stock level (increment)
        await tx.stock.upsert({
            where: {
                productId_warehouseId: {
                    productId: data.productId,
                    warehouseId: data.warehouseId,
                }
            },
            update: {
                quantity: {
                    increment: data.quantity
                }
            },
            create: {
                productId: data.productId,
                warehouseId: data.warehouseId,
                quantity: data.quantity,
            }
        });

        return transaction;
    });
}

/**
 * Record stock going OUT (sales, damages, transfers, etc.)
 * Atomically creates transaction record and updates stock level
 */
export async function recordStockOut(data: StockOutData) {
    return await prisma.$transaction(async (tx) => {
        // 1. Check if enough stock is available
        const currentStock = await tx.stock.findUnique({
            where: {
                productId_warehouseId: {
                    productId: data.productId,
                    warehouseId: data.warehouseId,
                }
            }
        });

        if (!currentStock || currentStock.quantity < data.quantity) {
            throw new Error(
                `Insufficient stock. Available: ${currentStock?.quantity || 0}, Requested: ${data.quantity}`
            );
        }

        // 2. Create transaction record (audit trail)
        const transaction = await tx.stockTransaction.create({
            data: {
                type: 'OUT' as TransactionType,
                productId: data.productId,
                quantity: data.quantity,
                userId: data.userId,

                // Stock OUT fields
                customerId: data.customerId,
                invoiceId: data.invoiceId,
                reason: data.reason,
                unitPrice: data.unitPrice ? new Prisma.Decimal(data.unitPrice) : null,
                totalValue: data.totalValue ? new Prisma.Decimal(data.totalValue) : null,

                // Common fields
                batchNumber: data.batchNumber,
                notes: data.notes,
            },
            include: {
                Product: true,
                Customer: true,
                User: true,
            }
        });

        // 3. Update stock level (decrement)
        await tx.stock.update({
            where: {
                productId_warehouseId: {
                    productId: data.productId,
                    warehouseId: data.warehouseId,
                }
            },
            data: {
                quantity: {
                    decrement: data.quantity
                }
            }
        });

        return transaction;
    });
}

/**
 * Record a STOCK ADJUSTMENT (Stocktake correction)
 * Atomically calculates the difference and updates stock
 */
export async function recordStockAdjustment(data: StockAdjustmentData) {
    return await prisma.$transaction(async (tx) => {
        // 1. Get current level
        const currentStock = await tx.stock.findUnique({
            where: {
                productId_warehouseId: {
                    productId: data.productId,
                    warehouseId: data.warehouseId,
                }
            }
        });

        const oldQuantity = currentStock?.quantity || 0;
        const diff = data.newQuantity - oldQuantity;

        if (diff === 0) {
            return null; // No change needed
        }

        // 2. Create transaction record (Signed Quantity)
        // Positive diff = Found stock
        // Negative diff = Lost stock
        const transaction = await tx.stockTransaction.create({
            data: {
                type: 'ADJUSTMENT' as TransactionType,
                productId: data.productId,
                quantity: diff, // Store signed value!
                userId: data.userId,
                reason: data.reason,
                notes: data.notes || `Stock correction from ${oldQuantity} to ${data.newQuantity}`,
            },
            include: {
                Product: true,
                User: true,
            }
        });

        // 3. Update stock level (Set absolute value)
        await tx.stock.upsert({
            where: {
                productId_warehouseId: {
                    productId: data.productId,
                    warehouseId: data.warehouseId,
                }
            },
            update: {
                quantity: data.newQuantity
            },
            create: {
                productId: data.productId,
                warehouseId: data.warehouseId,
                quantity: data.newQuantity,
            }
        });

        return transaction;
    });
}

// ============================================================================
// QUERY HELPERS
// ============================================================================

/**
 * Get current stock level for a product in a specific warehouse
 */
export async function getStockLevel(productId: string, warehouseId: string) {
    return await prisma.stock.findUnique({
        where: {
            productId_warehouseId: {
                productId,
                warehouseId,
            }
        },
        include: {
            Product: true,
            Warehouse: true,
        }
    });
}

/**
 * Get all stock levels for a product across all warehouses
 */
export async function getProductStockLevels(productId: string) {
    return await prisma.stock.findMany({
        where: { productId },
        include: {
            Warehouse: true,
        }
    });
}

/**
 * Get low stock items (quantity <= minLevel)
 */
export async function getLowStockItems(warehouseId?: string) {
    // 1. Fetch all items that HAVE a minLevel set
    const stocks = await prisma.stock.findMany({
        where: {
            minLevel: {
                not: null
            },
            ...(warehouseId ? { warehouseId } : {})
        },
        include: {
            Product: true,
            Warehouse: true,
        },
        orderBy: {
            quantity: 'asc'
        }
    });

    // 2. Filter in memory (Postgres doesn't support col-to-col comparison easily in Prisma)
    return stocks.filter(stock =>
        stock.minLevel !== null && stock.quantity <= stock.minLevel
    );
}

/**
 * Get stock transaction history for a product
 */
export async function getStockHistory(
    productId: string,
    options?: {
        warehouseId?: string;
        type?: TransactionType;
        limit?: number;
    }
) {
    return await prisma.stockTransaction.findMany({
        where: {
            productId,
            ...(options?.type && { type: options.type }),
        },
        include: {
            Product: true,
            Supplier: true,
            Customer: true,
            User: true,
        },
        orderBy: {
            date: 'desc'
        },
        take: options?.limit || 50,
    });
}

// ============================================================================
// VALIDATION & MAINTENANCE
// ============================================================================

/**
 * Validate stock levels against transaction history
 * Returns discrepancies if any
 */
export async function validateStockLevels(productId?: string) {
    const stocks = await prisma.stock.findMany({
        where: productId ? { productId } : {},
        include: {
            Product: true,
            Warehouse: true,
        }
    });

    const discrepancies = [];

    for (const stock of stocks) {
        // Calculate actual quantity from transactions
        const transactions = await prisma.stockTransaction.findMany({
            where: {
                productId: stock.productId,
            }
        });

        const calculatedQuantity = transactions.reduce((sum, t) => {
            if (t.type === 'IN') return sum + t.quantity;
            if (t.type === 'OUT') return sum - t.quantity;
            if (t.type === 'ADJUSTMENT') return sum + t.quantity; // Adjustment stores signed delta
            return sum;
        }, 0);

        if (stock.quantity !== calculatedQuantity) {
            discrepancies.push({
                productId: stock.productId,
                productName: stock.Product.name,
                warehouseId: stock.warehouseId,
                warehouseName: stock.Warehouse.name,
                storedQuantity: stock.quantity,
                calculatedQuantity,
                difference: stock.quantity - calculatedQuantity,
            });
        }
    }

    return discrepancies;
}

/**
 * Recalculate stock level from transaction history
 * Use this to fix discrepancies
 */
export async function recalculateStockLevel(productId: string, warehouseId: string) {
    return await prisma.$transaction(async (tx) => {
        // Get all transactions for this product
        const transactions = await tx.stockTransaction.findMany({
            where: { productId }
        });

        // Calculate correct quantity
        // Calculate correct quantity
        const correctQuantity = transactions.reduce((sum, t) => {
            if (t.type === 'IN') return sum + t.quantity;
            if (t.type === 'OUT') return sum - t.quantity;
            if (t.type === 'ADJUSTMENT') return sum + t.quantity;
            return sum;
        }, 0);

        // Update stock record
        const updated = await tx.stock.upsert({
            where: {
                productId_warehouseId: {
                    productId,
                    warehouseId,
                }
            },
            update: {
                quantity: correctQuantity,
            },
            create: {
                productId,
                warehouseId,
                quantity: correctQuantity,
            }
        });

        return {
            productId,
            warehouseId,
            newQuantity: updated.quantity,
            transactionCount: transactions.length,
        };
    });
}

/**
 * Set min/max levels for a product in a warehouse
 */
export async function setStockLevels(
    productId: string,
    warehouseId: string,
    levels: {
        minLevel?: number;
        maxLevel?: number;
    }
) {
    return await prisma.stock.upsert({
        where: {
            productId_warehouseId: {
                productId,
                warehouseId,
            }
        },
        update: levels,
        create: {
            productId,
            warehouseId,
            quantity: 0,
            ...levels,
        }
    });
}
