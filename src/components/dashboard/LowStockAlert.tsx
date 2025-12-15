import { getLowStockItems } from "@/lib/stock-operations";
import { AlertTriangle, Package } from "lucide-react";
import Link from "next/link";

export async function LowStockAlert() {
  const lowStockItems = await getLowStockItems();
  const criticalItems = lowStockItems.filter(item => item.quantity <= 0);

  if (lowStockItems.length === 0) {
    return (
      <div className="rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm p-6 shadow-sm h-full">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <AlertTriangle className="text-muted-foreground w-5 h-5" />
          Low Stock Alerts
        </h3>
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground gap-2">
          <div className="p-3 bg-green-500/10 rounded-full text-green-500">
            <Package className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium">All stock levels are healthy!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm p-6 shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg flex items-center gap-2 text-orange-600">
          <AlertTriangle className="w-5 h-5" />
          Low Stock Alerts
        </h3>
        <span className={`px-2 py-1 rounded-full text-xs font-mono font-bold ${
          criticalItems.length > 0 ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
        }`}>
          {lowStockItems.length} items
        </span>
      </div>
      
      <div className="flex-1 overflow-auto -mx-2 px-2 space-y-3 scrollbar-thin scrollbar-thumb-gray-200" style={{ maxHeight: '300px' }}>
        {lowStockItems.slice(0, 5).map((stock) => (
          <div key={stock.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-background/50 text-sm hover:bg-background transition-colors">
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${stock.quantity <= 0 ? 'bg-red-500' : 'bg-yellow-500'}`} />
              <div>
                <p className="font-medium truncate max-w-[150px]">{stock.Product.name}</p>
                <p className="text-xs text-muted-foreground">{stock.Warehouse.name}</p>
              </div>
            </div>
            <div className={`font-mono font-medium ${stock.quantity <= 0 ? 'text-red-500' : 'text-yellow-600'}`}>
              {stock.quantity} / {stock.minLevel ?? 0}
            </div>
          </div>
        ))}
        {lowStockItems.length > 5 && (
            <p className="text-xs text-center text-muted-foreground pt-2">
                +{lowStockItems.length - 5} more items
            </p>
        )}
      </div>
      
      <div className="mt-4 pt-4 border-t border-border/50">
        <Link 
          href="/products" 
          className="text-sm text-primary hover:underline font-medium flex items-center justify-center w-full"
        >
          View All Inventory
        </Link>
      </div>
    </div>
  );
}