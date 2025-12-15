# Stock Operations - Quick Reference

## 🚀 Common Operations

### Record Stock IN
```typescript
import { recordStockIn } from '@/lib/stock-operations';

await recordStockIn({
  productId: 'prod_123',
  warehouseId: 'warehouse_1',
  quantity: 100,
  userId: 'user_456',
  supplierId: 'supplier_789',
  unitCost: 10.50,
  totalCost: 1050.00,
});
```

### Record Stock OUT
```typescript
import { recordStockOut } from '@/lib/stock-operations';

await recordStockOut({
  productId: 'prod_123',
  warehouseId: 'warehouse_1',
  quantity: 50,
  userId: 'user_456',
  customerId: 'customer_345',
  unitPrice: 15.00,
  totalValue: 750.00,
});
```

### Get Stock Level
```typescript
import { getStockLevel } from '@/lib/stock-operations';

const stock = await getStockLevel('prod_123', 'warehouse_1');
console.log(stock?.quantity); // Current stock
```

### Get Low Stock Items
```typescript
import { getLowStockItems } from '@/lib/stock-operations';

const lowStock = await getLowStockItems();
// Returns items where quantity <= minLevel
```

### Set Reorder Levels
```typescript
import { setStockLevels } from '@/lib/stock-operations';

await setStockLevels('prod_123', 'warehouse_1', {
  minLevel: 50,  // Reorder point
  maxLevel: 500, // Max capacity
});
```

### View History
```typescript
import { getStockHistory } from '@/lib/stock-operations';

const history = await getStockHistory('prod_123', {
  type: 'IN', // or 'OUT'
  limit: 20,
});
```

### Validate Stock
```typescript
import { validateStockLevels } from '@/lib/stock-operations';

const issues = await validateStockLevels();
if (issues.length > 0) {
  console.warn('Discrepancies found:', issues);
}
```

### Fix Discrepancies
```typescript
import { recalculateStockLevel } from '@/lib/stock-operations';

await recalculateStockLevel('prod_123', 'warehouse_1');
```

---

## ⚠️ Important Rules

1. **NEVER** directly create `StockTransaction` records
2. **NEVER** directly update `Stock` quantities
3. **ALWAYS** use the helper functions
4. **ALWAYS** include `warehouseId`
5. **ALWAYS** handle "Insufficient stock" errors

---

## 📁 File Locations

- **Helper Functions:** `src/lib/stock-operations.ts`
- **Full Guide:** `docs/STOCK_OPERATIONS_GUIDE.md`
- **Example APIs:** `src/app/api/stock/{in,out}/route-example.ts`
- **Init Script:** `src/scripts/initialize-stock-levels.ts`

---

## 🔧 Setup Commands

```bash
# 1. Update schema.prisma with Stock model
# 2. Run migration
npx prisma migrate dev --name add_stock_model
npx prisma generate

# 3. Initialize stock levels from existing data
npx tsx src/scripts/initialize-stock-levels.ts

# 4. Validate (optional)
# Create a script that calls validateStockLevels()
```

---

## 🎯 Error Handling

```typescript
try {
  await recordStockOut({ ... });
} catch (error) {
  if (error.message.includes('Insufficient stock')) {
    // Handle insufficient stock
    return { error: 'Not enough stock available' };
  }
  throw error;
}
```
