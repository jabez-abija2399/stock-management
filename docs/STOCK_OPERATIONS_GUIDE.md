# Stock Operations - Implementation Guide

This guide explains how to use the stock synchronization system that keeps `StockTransaction` (audit trail) and `Stock` (current levels) in sync.

## 📁 Files Created

1. **`src/lib/stock-operations.ts`** - Core helper functions
2. **`src/scripts/initialize-stock-levels.ts`** - One-time migration script
3. **`src/app/api/stock/in/route-example.ts`** - Example Stock IN API
4. **`src/app/api/stock/out/route-example.ts`** - Example Stock OUT API

---

## 🚀 Getting Started

### Step 1: Update Your Main Schema

Copy the `Stock` model from `schema.postgres.prisma` to your main `schema.prisma`:

```prisma
model Stock {
  id               String             @id @default(cuid())
  productId        String
  warehouseId      String
  quantity         Int                @default(0)
  minLevel         Int?
  maxLevel         Int?
  lastUpdated      DateTime           @default(now()) @updatedAt
  createdAt        DateTime           @default(now())
  
  Product          Product            @relation(fields: [productId], references: [id], onDelete: Cascade)
  Warehouse        Warehouse          @relation(fields: [warehouseId], references: [id], onDelete: Cascade)
  
  @@unique([productId, warehouseId])
  @@index([productId])
  @@index([warehouseId])
  @@index([quantity])
}
```

Also add to `Product` model:
```prisma
model Product {
  // ... existing fields
  Stock            Stock[]
}
```

And to `Warehouse` model:
```prisma
model Warehouse {
  // ... existing fields
  Stock    Stock[]
}
```

### Step 2: Run Migration

```bash
npx prisma migrate dev --name add_stock_model
npx prisma generate
```

### Step 3: Initialize Stock Levels

Run the initialization script to create `Stock` records from existing transactions:

```bash
npx tsx src/scripts/initialize-stock-levels.ts
```

This will:
- ✅ Calculate stock levels from all existing transactions
- ✅ Create `Stock` records for each product-warehouse combination
- ✅ Detect and fix any discrepancies

---

## 📖 Usage Examples

### Recording Stock IN (Purchases)

```typescript
import { recordStockIn } from '@/lib/stock-operations';

// In your API route or server action
const transaction = await recordStockIn({
  productId: 'prod_123',
  warehouseId: 'warehouse_1',
  quantity: 100,
  userId: 'user_456',
  
  // Stock IN specific
  supplierId: 'supplier_789',
  purchaserId: 'purchaser_012',
  unitCost: 10.50,
  totalCost: 1050.00,
  condition: 'New',
  
  // Optional
  batchNumber: 'BATCH-2024-001',
  expiryDate: new Date('2025-12-31'),
  notes: 'Bulk purchase for Q1',
});

console.log('Stock recorded:', transaction.id);
```

### Recording Stock OUT (Sales)

```typescript
import { recordStockOut } from '@/lib/stock-operations';

try {
  const transaction = await recordStockOut({
    productId: 'prod_123',
    warehouseId: 'warehouse_1',
    quantity: 50,
    userId: 'user_456',
    
    // Stock OUT specific
    customerId: 'customer_345',
    invoiceId: 'INV-2024-001',
    reason: 'Sale',
    unitPrice: 15.00,
    totalValue: 750.00,
    
    // Optional
    notes: 'Customer order #12345',
  });
  
  console.log('Stock recorded:', transaction.id);
} catch (error) {
  if (error.message.includes('Insufficient stock')) {
    console.error('Not enough stock available!');
  }
}
```

### Query Stock Levels

```typescript
import { 
  getStockLevel,
  getProductStockLevels,
  getLowStockItems 
} from '@/lib/stock-operations';

// Get stock for specific product in specific warehouse
const stock = await getStockLevel('prod_123', 'warehouse_1');
console.log('Current stock:', stock?.quantity);

// Get stock across all warehouses for a product
const allStock = await getProductStockLevels('prod_123');
console.log('Total stock:', allStock.reduce((sum, s) => sum + s.quantity, 0));

// Get low stock items
const lowStock = await getLowStockItems();
console.log('Items needing reorder:', lowStock.length);
```

### View Transaction History

```typescript
import { getStockHistory } from '@/lib/stock-operations';

const history = await getStockHistory('prod_123', {
  type: 'IN', // or 'OUT', or omit for both
  limit: 20,
});

console.log('Recent transactions:', history);
```

### Set Min/Max Levels

```typescript
import { setStockLevels } from '@/lib/stock-operations';

await setStockLevels('prod_123', 'warehouse_1', {
  minLevel: 50,  // Reorder when stock drops to 50
  maxLevel: 500, // Maximum capacity
});
```

---

## 🔍 Validation & Maintenance

### Validate Stock Levels

Check if stored stock levels match calculated values from transactions:

```typescript
import { validateStockLevels } from '@/lib/stock-operations';

// Validate all products
const discrepancies = await validateStockLevels();

if (discrepancies.length > 0) {
  console.warn('Found discrepancies:', discrepancies);
  // Example output:
  // [{
  //   productId: 'prod_123',
  //   productName: 'Widget A',
  //   warehouseId: 'warehouse_1',
  //   warehouseName: 'Main Warehouse',
  //   storedQuantity: 100,
  //   calculatedQuantity: 95,
  //   difference: 5
  // }]
}

// Validate specific product
const productDiscrepancies = await validateStockLevels('prod_123');
```

### Recalculate Stock Levels

If discrepancies are found, recalculate from transactions:

```typescript
import { recalculateStockLevel } from '@/lib/stock-operations';

const result = await recalculateStockLevel('prod_123', 'warehouse_1');
console.log('Recalculated:', result);
// {
//   productId: 'prod_123',
//   warehouseId: 'warehouse_1',
//   newQuantity: 95,
//   transactionCount: 47
// }
```

---

## 🎯 Best Practices

### ✅ DO:

1. **Always use helper functions** - Never directly create `StockTransaction` or update `Stock`
2. **Use try-catch** - Handle insufficient stock errors gracefully
3. **Validate regularly** - Run `validateStockLevels()` periodically (e.g., daily cron job)
4. **Set min/max levels** - Enable automatic reorder alerts
5. **Include notes** - Add context to transactions for better audit trail

### ❌ DON'T:

1. **Don't bypass helpers** - Direct database updates will break synchronization
2. **Don't delete transactions** - They're your audit trail
3. **Don't manually edit stock quantities** - Always go through transactions
4. **Don't forget warehouse** - Every stock operation needs a warehouse

---

## 🔧 Updating Your Existing APIs

### Before (Direct Prisma):

```typescript
// ❌ OLD WAY - Don't do this
const transaction = await prisma.stockTransaction.create({
  data: {
    type: 'IN',
    productId,
    quantity,
    // ...
  }
});
// Stock table is NOT updated!
```

### After (Using Helpers):

```typescript
// ✅ NEW WAY - Use this
import { recordStockIn } from '@/lib/stock-operations';

const transaction = await recordStockIn({
  productId,
  warehouseId,
  quantity,
  userId,
  // ...
});
// Both StockTransaction AND Stock are updated atomically!
```

---

## 📊 Database Queries

### Get Products with Low Stock

```typescript
const lowStockProducts = await prisma.stock.findMany({
  where: {
    AND: [
      { minLevel: { not: null } },
      { quantity: { lte: prisma.stock.fields.minLevel } }
    ]
  },
  include: {
    Product: true,
    Warehouse: true,
  }
});
```

### Get Total Stock Value

```typescript
const stockValue = await prisma.stockTransaction.aggregate({
  where: { type: 'IN' },
  _sum: {
    totalCost: true,
  }
});
```

### Get Stock Movement Report

```typescript
const report = await prisma.stockTransaction.groupBy({
  by: ['productId', 'type'],
  _sum: {
    quantity: true,
  },
  where: {
    date: {
      gte: new Date('2024-01-01'),
      lte: new Date('2024-12-31'),
    }
  }
});
```

---

## 🐛 Troubleshooting

### Issue: "Insufficient stock" error

**Cause:** Trying to record stock OUT when current stock is less than requested quantity.

**Solution:**
```typescript
// Check stock before attempting
const currentStock = await getStockLevel(productId, warehouseId);
if (!currentStock || currentStock.quantity < requestedQuantity) {
  return { error: 'Not enough stock available' };
}
```

### Issue: Stock levels don't match transactions

**Cause:** Manual database edits or bypassing helper functions.

**Solution:**
```typescript
// Validate and fix
const discrepancies = await validateStockLevels();
for (const disc of discrepancies) {
  await recalculateStockLevel(disc.productId, disc.warehouseId);
}
```

### Issue: Duplicate stock records

**Cause:** Unique constraint violation.

**Solution:** The `@@unique([productId, warehouseId])` constraint prevents this. If you see this error, it means you're trying to create a duplicate. Use `upsert` instead of `create`.

---

## 📝 Testing

Create a test file to verify everything works:

```typescript
// tests/stock-operations.test.ts
import { recordStockIn, recordStockOut, getStockLevel } from '@/lib/stock-operations';

describe('Stock Operations', () => {
  it('should record stock in and update level', async () => {
    const initial = await getStockLevel('test_product', 'test_warehouse');
    const initialQty = initial?.quantity || 0;
    
    await recordStockIn({
      productId: 'test_product',
      warehouseId: 'test_warehouse',
      quantity: 10,
      userId: 'test_user',
    });
    
    const updated = await getStockLevel('test_product', 'test_warehouse');
    expect(updated?.quantity).toBe(initialQty + 10);
  });
  
  it('should prevent insufficient stock', async () => {
    await expect(
      recordStockOut({
        productId: 'test_product',
        warehouseId: 'test_warehouse',
        quantity: 999999,
        userId: 'test_user',
      })
    ).rejects.toThrow('Insufficient stock');
  });
});
```

---

## 🎉 Summary

You now have a robust stock management system that:

- ✅ Maintains complete audit trail (`StockTransaction`)
- ✅ Provides fast stock queries (`Stock`)
- ✅ Ensures data consistency (atomic transactions)
- ✅ Prevents overselling (stock validation)
- ✅ Supports multi-warehouse tracking
- ✅ Enables reorder alerts (min/max levels)
- ✅ Allows data validation and recovery

**Remember:** Always use the helper functions in `stock-operations.ts` for all stock movements!
