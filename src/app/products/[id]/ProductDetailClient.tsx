"use client"

import { useMemo } from "react"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts"
import { format } from "date-fns"
import { Smartphone, ArrowLeft, History, TrendingUp, AlertCircle, Printer } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useCurrency } from "@/app/currency-provider"
import { printBarcodeLabel } from "@/lib/barcode-service"

export default function ProductDetailClient({ product }: { product: any }) {
    const { currency } = useCurrency();
    const currentStock = product.Stock.reduce((acc: number, s: any) => acc + s.quantity, 0);
    const minLevel = product.Stock[0]?.minLevel || 10;

    // Calculate historical stock levels for the chart
    const historyData = useMemo(() => {
        let runningStock = currentStock;
        const data = [{
            date: format(new Date(), "MMM dd"),
            level: runningStock
        }];

        // Work backwards through transactions
        product.StockTransaction.forEach((t: any) => {
            if (t.type === 'IN') runningStock -= t.quantity;
            else if (t.type === 'OUT') runningStock += t.quantity;
            // ADJUSTMENT is tricky without knowing direction, so we focus on IN/OUT

            data.push({
                date: format(new Date(t.date), "MMM dd"),
                level: runningStock
            });
        });

        return data.reverse();
    }, [product.StockTransaction, currentStock]);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/products">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
                <Badge variant={currentStock <= minLevel ? "destructive" : "secondary"}>
                    {currentStock <= minLevel ? "Low Stock" : "In Stock"}
                </Badge>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Left Column: Product Info & Chart */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Inventory Trend</CardTitle>
                                <CardDescription>Stock levels over the last 50 transactions</CardDescription>
                            </div>
                            <TrendingUp className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px] w-full mt-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={historyData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ccc" />
                                        <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="level"
                                            name="Stock Level"
                                            stroke="#0ea5e9"
                                            strokeWidth={2}
                                            dot={{ r: 4, fill: '#0ea5e9' }}
                                            activeDot={{ r: 6 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="h-5 w-5" />
                                Recent History
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-md border overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 border-b">
                                        <tr className="text-left">
                                            <th className="p-3 font-medium">Date</th>
                                            <th className="p-3 font-medium">Type</th>
                                            <th className="p-3 font-medium">Qty</th>
                                            <th className="p-3 font-medium">User</th>
                                            <th className="p-3 font-medium text-right">Value</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {product.StockTransaction.map((t: any) => (
                                            <tr key={t.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                                                <td className="p-3">{format(new Date(t.date), "MMM dd, HH:mm")}</td>
                                                <td className="p-3">
                                                    <Badge variant={t.type === 'IN' ? 'secondary' : t.type === 'OUT' ? 'outline' : 'default'} className="text-[10px]">
                                                        {t.type}
                                                    </Badge>
                                                </td>
                                                <td className="p-3 font-medium">
                                                    <span className={t.type === 'IN' ? 'text-green-600' : t.type === 'OUT' ? 'text-red-600' : ''}>
                                                        {t.type === 'IN' ? '+' : t.type === 'OUT' ? '-' : ''}{t.quantity}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-muted-foreground">{t.User.name}</td>
                                                <td className="p-3 text-right font-medium">
                                                    {currency}{(t.totalCost || t.totalValue || 0).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Quick Details & Image */}
                <div className="space-y-6">
                    <Card>
                        <CardContent className="p-0">
                            <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden rounded-t-xl relative">
                                {product.image ? (
                                    <Image src={product.image} alt={product.name} fill className="object-cover" />
                                ) : (
                                    <Smartphone className="h-16 w-16 text-muted-foreground" />
                                )}
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="text-xs text-muted-foreground uppercase tracking-wider">SKU</label>
                                    <p className="font-mono font-bold text-lg">{product.sku}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground uppercase tracking-wider">Category</label>
                                    <p className="font-semibold">{product.Category.name}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground uppercase tracking-wider">Default Warehouse</label>
                                    <p className="font-semibold">{product.Warehouse.name}</p>
                                </div>
                                <div className="pt-4 border-t flex justify-between items-end">
                                    <div>
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider">Available Stock</label>
                                        <p className="text-3xl font-black">{currentStock}</p>
                                    </div>
                                    <div className="text-right">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider">Min Level</label>
                                        <p className="text-xl font-bold text-muted-foreground">{minLevel}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {currentStock <= minLevel && (
                        <Card className="border-destructive/50 bg-destructive/5">
                            <CardContent className="p-4 flex items-start gap-4">
                                <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                                <div>
                                    <p className="font-bold text-destructive">Restock Required</p>
                                    <p className="text-xs text-destructive/80">This product is currently below its configured minimum quantity.</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                        <Link href="/stock/in" className="w-full">
                            <Button className="w-full" variant="secondary">Restock In</Button>
                        </Link>
                        <Link href="/stock/out" className="w-full">
                            <Button className="w-full" variant="outline">Sell Out</Button>
                        </Link>
                    </div>

                    <Button
                        variant="ghost"
                        className="w-full border border-dashed border-primary/30 text-primary hover:bg-primary/5 gap-2"
                        onClick={() => printBarcodeLabel(product.sku, product.name)}
                    >
                        <Printer className="h-4 w-4" />
                        Print Barcode Label
                    </Button>
                </div>
            </div>
        </div>
    )
}
