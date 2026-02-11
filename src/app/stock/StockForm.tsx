/**
 * Component: StockForm
 * 
 * Purpose: Form for recording stock movements (in/out)
 * Used by: /stock/in/page.tsx and /stock/out/page.tsx
 */

"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

import { Product, Supplier, Customer, Purchaser } from "@/generated/prisma"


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
                expiryDate: formData.get("expiryDate") || null,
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
            e.currentTarget.reset()
        } catch (error: any) {
            console.error("Stock transaction error:", error)
            toast.error(error.response?.data?.error || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-4 max-w-2xl">
            <h1 className="text-2xl font-bold">
                Stock {type === "in" ? "In" : "Out"}
            </h1>

            {/* Product selection */}
            <div>
                <label className="block text-sm font-medium mb-1">Product *</label>
                <select name="product" required className="border rounded p-2 w-full">
                    <option value="">Select product</option>
                    {products.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.name} ({p.sku})
                        </option>
                    ))}
                </select>
            </div>

            {/* Quantity */}
            <div>
                <label className="block text-sm font-medium mb-1">Quantity *</label>
                <input
                    type="number"
                    name="quantity"
                    min="1"
                    placeholder="Quantity"
                    required
                    className="border rounded p-2 w-full"
                />
            </div>

            {type === "in" ? (
                <>
                    {/* Stock In specific fields */}
                    <div>
                        <label className="block text-sm font-medium mb-1">Unit Cost *</label>
                        <input
                            type="number"
                            name="unitCost"
                            min="0"
                            step="0.01"
                            placeholder="Unit cost"
                            required
                            className="border rounded p-2 w-full"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Supplier</label>
                        <select name="supplier" className="border rounded p-2 w-full">
                            <option value="">Select supplier (optional)</option>
                            {suppliers.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Purchaser</label>
                        <select name="purchaser" className="border rounded p-2 w-full">
                            <option value="">Select purchaser (optional)</option>
                            {purchasers.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Batch Number</label>
                        <input
                            type="text"
                            name="batchNumber"
                            placeholder="Batch number (optional)"
                            className="border rounded p-2 w-full"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Expiry Date</label>
                        <input
                            type="date"
                            name="expiryDate"
                            className="border rounded p-2 w-full"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Condition</label>
                        <input
                            type="text"
                            name="condition"
                            placeholder="Condition (e.g., Good, Damaged)"
                            className="border rounded p-2 w-full"
                        />
                    </div>
                </>
            ) : (
                <>
                    {/* Stock Out specific fields */}
                    <div>
                        <label className="block text-sm font-medium mb-1">Reason *</label>
                        <select name="reason" required className="border rounded p-2 w-full">
                            <option value="">Select reason</option>
                            <option value="SALE">Sale</option>
                            <option value="RETURN">Return</option>
                            <option value="DAMAGE">Damage</option>
                            <option value="EXPIRED">Expired</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Unit Price *</label>
                        <input
                            type="number"
                            name="unitPrice"
                            min="0"
                            step="0.01"
                            placeholder="Unit price"
                            required
                            className="border rounded p-2 w-full"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Customer</label>
                        <select name="customer" className="border rounded p-2 w-full">
                            <option value="">Select customer (optional)</option>
                            {customers.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Invoice ID</label>
                        <input
                            type="text"
                            name="invoiceId"
                            placeholder="Invoice/Receipt ID (optional)"
                            className="border rounded p-2 w-full"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Notes</label>
                        <textarea
                            name="notes"
                            placeholder="Additional notes (optional)"
                            className="border rounded p-2 w-full"
                            rows={3}
                        />
                    </div>
                </>
            )}

            <Button
                type="submit"
                className="w-full"
                disabled={loading}
            >
                {loading
                    ? "Saving..."
                    : `Save ${type === "in" ? "Incoming" : "Outgoing"} Stock`
                }
            </Button>
        </form>
    )
}
