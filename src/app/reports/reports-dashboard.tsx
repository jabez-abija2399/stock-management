"use client"

import { useMemo } from "react"
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StockTransaction, Product, Category } from "@/generated/prisma"

// Define types for included relations


// type TransactionWithRelations = StockTransaction & {
//   Product: Product & { Category: Category };
// };

interface SerializedStockTransaction extends Omit<StockTransaction, 'unitCost' | 'totalCost' | 'unitPrice' | 'totalValue'> {
  Product: Product & { Category: Category };
  // Override Decimal fields with serialized number types
  unitCost: number | null;
  totalCost: number | null;
  unitPrice: number | null;
  totalValue: number | null;
}

interface ReportsDashboardProps {
  transactions: SerializedStockTransaction[];
}


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function ReportsDashboard({ transactions }: ReportsDashboardProps) {

  // 1. Process data for Bar Chart (Activity over time)
  const activityData = useMemo(() => {
    const dailyMap = new Map();
    
    transactions.forEach(t => {
      const date = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { date, IN: 0, OUT: 0 });
      }
      
      if (t.type === 'IN') dailyMap.get(date).IN += t.quantity;
      if (t.type === 'OUT') dailyMap.get(date).OUT += t.quantity;
    });

    // Convert map to array and sort by oldest to newest if needed (assuming input is sorted)
    return Array.from(dailyMap.values()).reverse(); // Reverse if transactions come in Descending
  }, [transactions]);

  // 2. Process data for Pie Chart (Transactions by Category)
  const categoryData = useMemo(() => {
    const catMap = new Map();
    transactions.forEach(t => {
      const catName = t.Product.Category.name;
      const current = catMap.get(catName) || 0;
      catMap.set(catName, current + t.quantity);
    });
    
    return Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Summary Cards */}
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Moves (30d)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{transactions.length}</div>
            </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Activity Chart */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Stock Activity (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
                    itemStyle={{ color: 'var(--foreground)' }}
                />
                <Legend />
                <Bar dataKey="IN" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="OUT" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        {/* Category Distribution */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Volume by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}