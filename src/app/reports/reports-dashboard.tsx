"use client"

import { useMemo } from "react"
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StockTransaction, Product, Category } from "@/generated/prisma"
import { Button } from "@/components/ui/button"
import { DollarSign, Package, TrendingUp, TrendingDown, CreditCard, Download } from "lucide-react"
import { useCurrency } from "@/app/currency-provider"

interface SerializedStockTransaction extends Omit<StockTransaction, 'unitCost' | 'totalCost' | 'unitPrice' | 'totalValue'> {
  Product: Product & { Category: Category };
  unitCost: number | null;
  totalCost: number | null;
  unitPrice: number | null;
  totalValue: number | null;
}

interface ReportsDashboardProps {
  transactions: SerializedStockTransaction[];
  products: any[];
}

const COLORS = ['#0ea5e9', '#22c55e', '#eab308', '#f97316', '#ef4444', '#8b5cf6'];

export default function ReportsDashboard({ transactions, products }: ReportsDashboardProps) {

  const { currency } = useCurrency();

  // --- CALCULATIONS ---

  // 1. Inventory Valuation (Asset Value)
  const inventoryValuation = useMemo(() => {
    let totalCostValue = 0;
    let totalRetailValue = 0;

    // Category Breakdown
    const catAnalysis: { [key: string]: { cost: number, retail: number } } = {};

    products.forEach(p => {
      const qty = p.Stock.reduce((acc: number, s: any) => acc + s.quantity, 0);
      const costVal = qty * p.costPrice;
      const retailVal = qty * p.sellPrice;

      totalCostValue += costVal;
      totalRetailValue += retailVal;

      if (!catAnalysis[p.Category.name]) {
        catAnalysis[p.Category.name] = { cost: 0, retail: 0 };
      }
      catAnalysis[p.Category.name].cost += costVal;
      catAnalysis[p.Category.name].retail += retailVal;
    });

    return {
      totalCostValue,
      totalRetailValue,
      potentialProfit: totalRetailValue - totalCostValue,
      categoryValuation: Object.entries(catAnalysis).map(([name, data]) => ({ name, ...data }))
    };
  }, [products]);

  // 2. Financial Metrics (Transaction Based)
  const financials = useMemo(() => {
    let totalRevenue = 0;
    let totalExpenses = 0; // Purchase costs

    transactions.forEach(t => {
      if (t.type === 'OUT' && t.totalValue) {
        totalRevenue += t.totalValue;
      }
      if (t.type === 'IN' && t.totalCost) {
        totalExpenses += t.totalCost;
      }
    });

    return { totalRevenue, totalExpenses, grossProfit: totalRevenue - (totalExpenses * 0.7) };
  }, [transactions]);

  // 2. Daily Activity Data
  const dailyData = useMemo(() => {
    const map = new Map();
    // Sort transactions by date ascending first
    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    sorted.forEach(t => {
      const date = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!map.has(date)) map.set(date, { date, Revenue: 0, Expenses: 0, InUnits: 0, OutUnits: 0 });

      const entry = map.get(date);
      if (t.type === 'OUT') {
        entry.Revenue += t.totalValue || 0;
        entry.OutUnits += t.quantity;
      }
      if (t.type === 'IN') {
        entry.Expenses += t.totalCost || 0;
        entry.InUnits += t.quantity;
      }
    });
    return Array.from(map.values());
  }, [transactions]);

  // 3. Category Performance
  const categoryData = useMemo(() => {
    const map = new Map();
    transactions.forEach(t => {
      if (t.type === 'OUT') {
        const catName = t.Product.Category.name;
        const current = map.get(catName) || 0;
        map.set(catName, current + t.quantity);
      }
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value) // Top categories first
      .slice(0, 5);
  }, [transactions]);


  const downloadReport = () => {
    // 1. Define Headers
    const headers = ["Date", "Revenue", "Expenses", "Gross Profit", "Units In", "Units Out"];

    // 2. Map Data to Rows
    const rows = dailyData.map(d => [
      d.date.replace(',', ''), // Remove commas from date to avoid CSV issues
      d.Revenue.toFixed(2),
      d.Expenses.toFixed(2),
      (d.Revenue - d.Expenses).toFixed(2), // Simple Profit calc
      d.InUnits,
      d.OutUnits
    ]);

    // 3. Construct CSV Content
    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    // 4. Trigger Download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `financial_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Tabs defaultValue="overview" className="space-y-4 flex-1">
          <div className="flex items-center justify-between mb-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="sales">Sales & Revenue</TabsTrigger>
              <TabsTrigger value="inventory">Inventory Health</TabsTrigger>
            </TabsList>

            <Button variant="outline" size="sm" onClick={downloadReport} className="hidden md:flex gap-2">
              <Download className="h-4 w-4" />
              Download Report
            </Button>
          </div>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Inventory Asset Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{currency}{inventoryValuation.totalCostValue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground italic">Current cost of stock on hand</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Potential Profit</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{currency}{inventoryValuation.potentialProfit.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Estimated margin from current stock</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue (30d)</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currency}{financials.totalRevenue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Sales from last 30 days</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Purchases Cost (30d)</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currency}{financials.totalExpenses.toLocaleString()}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Revenue vs Expenses</CardTitle>
                </CardHeader>
                <CardContent className="pl-2">
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dailyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${currency}${value}`} />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px' }}
                          cursor={{ fill: 'transparent' }}
                        />
                        <Legend />
                        <Bar dataKey="Revenue" fill="#22c55e" radius={[4, 4, 0, 0]} name="Income" />
                        <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} name="Spend" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Top Categories</CardTitle>
                  <CardDescription>By sales volume</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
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
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* --- SALES TAB --- */}
          <TabsContent value="sales" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Sales Trend</CardTitle>
                <CardDescription>Daily revenue performance</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyData}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" />
                      <YAxis tickFormatter={(value) => `${currency}${value}`} />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <Tooltip />
                      <Area type="monotone" dataKey="Revenue" stroke="#22c55e" fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* --- INVENTORY TAB --- */}
          <TabsContent value="inventory" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Category Valuation</CardTitle>
                  <CardDescription>Comparison of Cost vs Retail value per category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={inventoryValuation.categoryValuation}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" />
                        <YAxis tickFormatter={(val) => `${currency}${val}`} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="cost" name="Inventory Cost" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="retail" name="Retail Value" fill="#22c55e" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Stock Movement Volume</CardTitle>
                  <CardDescription>Daily comparison of In vs Out units</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dailyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" hide />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="InUnits" stroke="#0ea5e9" strokeWidth={2} name="In" />
                        <Line type="monotone" dataKey="OutUnits" stroke="#f97316" strokeWidth={2} name="Out" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  )
}