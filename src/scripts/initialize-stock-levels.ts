/**
 * Initialize Stock Levels from Existing Transactions
 * 
 * This script calculates current stock levels from all existing
 * StockTransaction records and creates Stock records accordingly.
 * 
 * Run this ONCE after adding the Stock model to your schema.
 * 
 * Usage:
 *   npx tsx src/scripts/initialize-stock-levels.ts
 */

import { prisma } from '../lib/db';

async function initializeStockLevels() {
    console.log('🚀 Starting stock level initialization...\n');

    try {
        // Get all products
        const products = await prisma.product.findMany({
            include: {
                Warehouse: true,
            }
        });

        console.log(`📦 Found ${products.length} products\n`);

        let created = 0;
        let skipped = 0;
        let errors = 0;

        for (const product of products) {
            console.log(`Processing: ${product.name} (${product.sku})`);

            // Get all transactions for this product
            const transactions = await prisma.stockTransaction.findMany({
                where: {
                    productId: product.id,
                },
                orderBy: {
                    date: 'asc'
                }
            });

            if (transactions.length === 0) {
                console.log(`  ⚠️  No transactions found, skipping\n`);
                skipped++;
                continue;
            }

            // Calculate total quantity from transactions
            const totalQuantity = transactions.reduce((sum, t) => {
                return sum + (t.type === 'IN' ? t.quantity : -t.quantity);
            }, 0);

            console.log(`  📊 Transactions: ${transactions.length}`);
            console.log(`  📈 IN: ${transactions.filter(t => t.type === 'IN').length}`);
            console.log(`  📉 OUT: ${transactions.filter(t => t.type === 'OUT').length}`);
            console.log(`  🔢 Calculated quantity: ${totalQuantity}`);

            try {
                // Check if stock record already exists
                const existingStock = await prisma.stock.findUnique({
                    where: {
                        productId_warehouseId: {
                            productId: product.id,
                            warehouseId: product.warehouseId,
                        }
                    }
                });

                if (existingStock) {
                    console.log(`  ℹ️  Stock record already exists (quantity: ${existingStock.quantity})`);

                    if (existingStock.quantity !== totalQuantity) {
                        console.log(`  ⚠️  WARNING: Mismatch detected!`);
                        console.log(`     Stored: ${existingStock.quantity}, Calculated: ${totalQuantity}`);
                        console.log(`     Updating to calculated value...`);

                        await prisma.stock.update({
                            where: {
                                productId_warehouseId: {
                                    productId: product.id,
                                    warehouseId: product.warehouseId,
                                }
                            },
                            data: {
                                quantity: totalQuantity,
                            }
                        });

                        console.log(`  ✅ Updated\n`);
                    } else {
                        console.log(`  ✅ Already correct\n`);
                    }
                    skipped++;
                    continue;
                }

                // Create new stock record
                await prisma.stock.create({
                    data: {
                        productId: product.id,
                        warehouseId: product.warehouseId,
                        quantity: totalQuantity,
                    }
                });

                console.log(`  ✅ Created stock record\n`);
                created++;

            } catch (error) {
                console.error(`  ❌ Error:`, error);
                errors++;
            }
        }

        console.log('\n' + '='.repeat(50));
        console.log('📊 Summary:');
        console.log(`   ✅ Created: ${created}`);
        console.log(`   ⏭️  Skipped: ${skipped}`);
        console.log(`   ❌ Errors: ${errors}`);
        console.log('='.repeat(50) + '\n');

        if (errors === 0) {
            console.log('✨ Stock levels initialized successfully!');
        } else {
            console.log('⚠️  Completed with errors. Please review the output above.');
        }

    } catch (error) {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the script
initializeStockLevels()
    .then(() => {
        console.log('\n✅ Done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Script failed:', error);
        process.exit(1);
    });
