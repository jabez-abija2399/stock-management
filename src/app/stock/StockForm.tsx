"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Product, Supplier, Customer, Purchaser, Category, Warehouse } from "@/generated/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowDownCircle, ArrowUpCircle, CalendarIcon, Loader2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface SerializedStockProduct extends Omit<Product, "costPrice" | "sellPrice"> {
    costPrice: number
    sellPrice: number
}

interface StockFormProps {
    type: "in" | "out"
    products: SerializedStockProduct[]
    suppliers?: Supplier[]
    customers?: Customer[]
    purchasers?: Purchaser[]
}

export default function StockForm({ type, products, suppliers = [], customers = [], purchasers = [] }: StockFormProps) {
    const [loading, setLoading] = useState(false)
    const [date, setDate] = useState<Date>()
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)

        let data: any = {
            productId: formData.get("product"),
            quantity: Number(formData.get("quantity")),
        }

        if (type === "in") {
            data = {
                ...data,
                unitCost: Number(formData.get("unitCost")),
                supplierId: formData.get("supplier") || null,
                purchaserId: formData.get("purchaser") || null,
                batchNumber: formData.get("batchNumber") || null,
                expiryDate: date ? date.toISOString() : null,
                condition: formData.get("condition") || null,
            }
        } else {
            data = {
                ...data,
                reason: formData.get("reason"),
                unitPrice: Number(formData.get("unitPrice")),
                customerId: formData.get("customer") || null,
                invoiceId: formData.get("invoiceId") || null,
                notes: formData.get("notes") || null,
            }
        }

        try {
            setLoading(true)
            const endpoint = type === "in" ? "/api/stock/in" : "/api/stock/out"
            await axios.post(endpoint, data)
            toast.success(`Stock ${type === "in" ? "In" : "Out"} recorded successfully`)
            router.refresh()
            // Optional: Redirect or reset form
            e.currentTarget.reset()
            setDate(undefined)
        } catch (error: any) {
            console.error("Stock transaction error:", error)
            toast.error(error.response?.data?.error || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const isStockIn = type === "in"
    const ThemeIcon = isStockIn ? ArrowDownCircle : ArrowUpCircle
    const gradientClass = isStockIn ? "from-emerald-500 to-green-600" : "from-amber-500 to-red-600"
    const buttonClass = isStockIn ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"

    return (
        <div className="max-w-3xl mx-auto py-8">
            <Card className="shadow-lg border-0 bg-gradient-to-b from-card to-card/80">
                <CardHeader className="pb-6">
                    <div className="flex items-center gap-4 mb-2">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${gradientClass} shadow-lg`}>
                            <ThemeIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl font-bold">
                                {isStockIn ? "Receive Stock (In)" : "Dispatch Stock (Out)"}
                            </CardTitle>
                            <CardDescription className="text-base">
                                {isStockIn
                                    ? "Record incoming inventory from suppliers"
                                    : "Record outgoing inventory for sales or other reasons"}
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Common Fields Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="product">Product <span className="text-destructive">*</span></Label>
                                <div className="relative">
                                    <select
                                        name="product"
                                        required
                                        className="flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                                    >
                                        <option value="">Select product...</option>
                                        {products.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name} — SKU: {p.sku}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="quantity">Quantity <span className="text-destructive">*</span></Label>
                                <Input
                                    type="number"
                                    name="quantity"
                                    min="1"
                                    placeholder="e.g. 100"
                                    required
                                    className="h-11"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor={isStockIn ? "unitCost" : "unitPrice"}>
                                    {isStockIn ? "Unit Cost" : "Unit Price"} <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-3 text-muted-foreground text-sm">$</span>
                                    <Input
                                        type="number"
                                        name={isStockIn ? "unitCost" : "unitPrice"}
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                        required
                                        className="pl-7 h-11"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-border my-2" />

                        {/* Conditional Fields */}
                        {isStockIn ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="supplier">Supplier</Label>
                                    <div className="relative">
                                        <select
                                            name="supplier"
                                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                                        >
                                            <option value="">Select supplier (optional)</option>
                                            {suppliers.map((s) => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="purchaser">Purchaser</Label>
                                    <div className="relative">
                                        <select
                                            name="purchaser"
                                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                                        >
                                            <option value="">Select purchaser (optional)</option>
                                            {purchasers.map((p) => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="batchNumber">Batch Number</Label>
                                    <Input name="batchNumber" placeholder="Optional batch ID" />
                                </div>

                                <div className="space-y-2 flex flex-col">
                                    <Label htmlFor="expiryDate" className="mb-2">Expiry Date</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant={"outline"}
                                                className={cn(
                                                    "w-full justify-start text-left font-normal h-10",
                                                    !date && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {date ? format(date, "PPP") : <span>Pick a date</span>}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                            <Calendar
                                                mode="single"
                                                selected={date}
                                                onSelect={setDate}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <input type="hidden" name="expiryDate" value={date?.toISOString() || ''} />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="condition">Condition</Label>
                                    <Input name="condition" placeholder="e.g. Good, Damaged, Refurbished" />
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="reason">Reason <span className="text-destructive">*</span></Label>
                                    <div className="relative">
                                        <select
                                            name="reason"
                                            required
                                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                                        >
                                            <option value="">Select reason...</option>
                                            <option value="SALE">Sale</option>
                                            <option value="RETURN">Return to Vendor</option>
                                            <option value="DAMAGE">Damage / Loss</option>
                                            <option value="EXPIRED">Expired</option>
                                            <option value="OTHER">Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="customer">Customer</Label>
                                    <div className="relative">
                                        <select
                                            name="customer"
                                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                                        >
                                            <option value="">Select customer (optional)</option>
                                            {customers.map((c) => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="invoiceId">Invoice / Reference ID</Label>
                                    <Input name="invoiceId" placeholder="e.g. INV-2024-001" />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="notes">Additional Notes</Label>
                                    <Textarea name="notes" placeholder="Any extra details about this transaction..." rows={3} className="resize-none" />
                                </div>
                            </div>
                        )}

                        <Button
                            type="submit"
                            className={`w-full h-11 text-lg font-medium shadow-md transition-all ${buttonClass} text-white mt-4`}
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Processing...
                                </span>
                            ) : (
                                isStockIn ? "Confirm Stock Receipt" : "Confirm Stock Dispatch"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
