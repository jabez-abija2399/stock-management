import { LowStockAlert } from "@/components/dashboard/LowStockAlert";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StockMovementChart } from "@/components/dashboard/StockMovementChart";
import { prisma } from "@/lib/db";
import { Package, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import Link from "next/link";

export const revalidate = 60;

async function getDashboardStats() {
  const [productCount, stockInCount, stockOutCount] = await Promise.all([
    prisma.product.count(),
    prisma.stockTransaction.count({ where: { type: 'IN' } }),
    prisma.stockTransaction.count({ where: { type: 'OUT' } }),
  ]);

  const stockInData = await prisma.stockTransaction.aggregate({
    where: { type: 'IN' },
    _sum: { totalCost: true },
  });

  const totalStockInValue = stockInData._sum.totalCost || 0;

  // 4. Get Chart Data (Last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const transactions = await prisma.stockTransaction.findMany({
    where: {
      date: { gte: sevenDaysAgo }
    },
    select: {
      type: true,
      date: true,
      quantity: true
    }
  });

  // Group by date
  const chartMap = new Map<string, { date: string; in: number; out: number }>();

  // Initialize last 7 days with 0
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); // e.g., "Oct 24"
    chartMap.set(dateStr, { date: dateStr, in: 0, out: 0 });
  }

  transactions.forEach(t => {
    const dateStr = t.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (chartMap.has(dateStr)) {
      const entry = chartMap.get(dateStr)!;
      if (t.type === 'IN') entry.in += t.quantity;
      if (t.type === 'OUT') entry.out += t.quantity;
    }
  });

  // Convert map to array and reverse (oldest first)
  const chartData = Array.from(chartMap.values()).reverse();

  return {
    productCount,
    stockInCount,
    stockOutCount,
    totalStockInValue: Number(totalStockInValue),
    chartData
  };
}

export default async function Dashboard() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-8 animate-fade-in p-2">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your inventory performance.</p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Products */}
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <Package className="w-24 h-24 text-primary" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl text-primary">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Products</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.productCount}</h3>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-green-500 font-medium bg-green-500/10 w-fit px-2 py-1 rounded-full">
            <TrendingUp className="w-3 h-3" />
            <span>Active SKUs</span>
          </div>
        </div>

        {/* Stock In */}
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <ArrowDownRight className="w-24 h-24 text-green-500" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-500">
              <ArrowDownRight className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Stock In</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.stockInCount}</h3>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-green-500 font-medium bg-green-500/10 w-fit px-2 py-1 rounded-full">
            <TrendingUp className="w-3 h-3" />
            <span>Total Inbound</span>
          </div>
        </div>

        {/* Stock Out */}
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <ArrowUpRight className="w-24 h-24 text-orange-500" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Stock Out</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.stockOutCount}</h3>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-orange-500 font-medium bg-orange-500/10 w-fit px-2 py-1 rounded-full">
            <ArrowUpRight className="w-3 h-3" />
            <span>Total Outbound</span>
          </div>
        </div>

        {/* Total Value */}
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <DollarSign className="w-24 h-24 text-green-600" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-600">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total In Value</p>
              <h3 className="text-2xl font-bold text-foreground overflow-hidden text-ellipsis">
                ${stats.totalStockInValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </h3>
            </div>
          </div>
          <div className="mt-4 text-xs text-muted-foreground">
            Purchases Value
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/stock/in" className="flex items-center justify-center p-4 rounded-xl border border-border/50 bg-card hover:bg-primary/5 hover:border-primary/30 transition-all gap-3 group shadow-sm">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
            <ArrowDownRight className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="block font-semibold text-sm">Stock In</span>
            <span className="text-xs text-muted-foreground">Receive items</span>
          </div>
        </Link>
        <Link href="/stock/out" className="flex items-center justify-center p-4 rounded-xl border border-border/50 bg-card hover:bg-orange-500/5 hover:border-orange-500/30 transition-all gap-3 group shadow-sm">
          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
            <ArrowUpRight className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="block font-semibold text-sm">Stock Out</span>
            <span className="text-xs text-muted-foreground">Dispatch items</span>
          </div>
        </Link>
        <Link href="/products/add" className="flex items-center justify-center p-4 rounded-xl border border-border/50 bg-card hover:bg-blue-500/5 hover:border-blue-500/30 transition-all gap-3 group shadow-sm">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
            <Package className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="block font-semibold text-sm">Add Product</span>
            <span className="text-xs text-muted-foreground">Create new SKU</span>
          </div>
        </Link>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 h-full items-start">
        {/* Recent Activity (Takes 2 cols on large screens) */}
        <div className="lg:col-span-2 h-full space-y-6">
          <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-6">Stock Movement (Last 7 Days)</h3>
            <StockMovementChart data={stats.chartData} />
          </div>

          <RecentActivity />
        </div>

        {/* Low Stock (Takes 1 col) */}
        <div className="h-full">
          <LowStockAlert />
        </div>
      </div>
    </div>
  );
}
