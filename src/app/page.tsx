/**
 * Dashboard Page
 * 
 * Purpose: Main landing page for authenticated users.
 * Features:
 * - Overview stats (Total Products, Low Stock, Total Value)
 * - Quick actions
 * - Recent activity (placeholder)
 */

import { prisma } from "@/lib/db";
import { Package, AlertTriangle, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import Link from "next/link";

// Cache dashboard data for 60 seconds
export const revalidate = 60;

async function getDashboardStats() {
  const [productCount, stockInCount, stockOutCount] = await Promise.all([
    prisma.product.count(),
    prisma.stockTransaction.count({
      where: { type: 'IN' }
    }),
    prisma.stockTransaction.count({
      where: { type: 'OUT' }
    }),
  ]);

  // Calculate total stock in value (sum of all stock in total costs)
  const stockInData = await prisma.stockTransaction.aggregate({
    where: { type: 'IN' },
    _sum: {
      totalCost: true,
    },
  });

  const totalStockInValue = stockInData._sum.totalCost || 0;

  return {
    productCount,
    stockInCount,
    stockOutCount,
    totalStockInValue: Number(totalStockInValue),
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Products Card */}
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
            <span>+12% from last month</span>
          </div>
        </div>

        {/* Stock In Transactions Card */}
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <ArrowDownRight className="w-24 h-24 text-green-500" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-500">
              <ArrowDownRight className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Stock In Transactions</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.stockInCount}</h3>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-green-500 font-medium bg-green-500/10 w-fit px-2 py-1 rounded-full">
            <TrendingUp className="w-3 h-3" />
            <span>Total purchases recorded</span>
          </div>
        </div>

        {/* Stock Out Transactions Card */}
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <ArrowUpRight className="w-24 h-24 text-orange-500" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Stock Out Transactions</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.stockOutCount}</h3>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-orange-500 font-medium bg-orange-500/10 w-fit px-2 py-1 rounded-full">
            <ArrowUpRight className="w-3 h-3" />
            <span>Total sales/removals</span>
          </div>
        </div>

        {/* Total Stock In Value Card */}
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow group col-span-1 md:col-span-2">
          <div className="absolute -right-6 -bottom-6 p-4 opacity-5 group-hover:scale-105 transition-transform duration-500">
            <DollarSign className="w-48 h-48 text-green-600" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-xl text-green-600">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Stock In Value</p>
              <h3 className="text-3xl font-bold text-foreground">
                ${stats.totalStockInValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
          </div>
          <div className="mt-4 text-sm text-muted-foreground max-w-md">
            Total cost of all stock purchases recorded in the system.
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm p-6 shadow-sm">
          <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/stock/in" className="flex flex-col items-center justify-center p-4 rounded-xl border border-border/50 hover:bg-primary/5 hover:border-primary/30 transition-all gap-2 group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <ArrowDownRight className="w-5 h-5" />
              </div>
              <span className="font-medium text-sm">Stock In</span>
            </Link>
            <Link href="/stock/out" className="flex flex-col items-center justify-center p-4 rounded-xl border border-border/50 hover:bg-primary/5 hover:border-primary/30 transition-all gap-2 group">
              <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <span className="font-medium text-sm">Stock Out</span>
            </Link>
            <Link href="/products/add" className="flex flex-col items-center justify-center p-4 rounded-xl border border-border/50 hover:bg-primary/5 hover:border-primary/30 transition-all gap-2 group">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                <Package className="w-5 h-5" />
              </div>
              <span className="font-medium text-sm">Add Product</span>
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm p-6 shadow-sm flex items-center justify-center text-muted-foreground text-sm">
          Recent Activity (Coming Soon)
        </div>
      </div>

    </div>
  );
}
