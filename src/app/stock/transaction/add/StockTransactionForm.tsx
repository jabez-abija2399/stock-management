"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Product, Supplier, Customer, Purchaser } from "@/generated/prisma"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const stockTransactionSchema = z.object({
    type: z.enum(["IN", "OUT"]),
    productId: z.string().min(1, "Product is required"),
    quantity: z.number().int().positive("Quantity must be positive"),

    // Stock IN fields
    unitCost: z.number().positive().optional(),
    supplierId: z.string().optional(),
    purchaserId: z.string().optional(),
    batchNumber: z.string().optional(),
    expiryDate: z.string().optional(),
    condition: z.string().optional(),

    // Stock OUT fields
    unitPrice: z.number().positive().optional(),
    customerId: z.string().optional(),
    invoiceId: z.string().optional(),
    reason: z.enum(["SALE", "RETURN", "DAMAGE", "EXPIRED", "OTHER"]).optional(),

    // Common fields
    notes: z.string().optional(),
}).refine((data) => {
    if (data.type === "IN") {
        return data.unitCost && data.unitCost > 0
    }
    return true
}, {
    message: "Unit cost is required for stock IN",
    path: ["unitCost"]
}).refine((data) => {
    if (data.type === "OUT") {
        return data.unitPrice && data.unitPrice > 0 && data.reason
    }
    return true
}, {
    message: "Unit price and reason are required for stock OUT",
    path: ["unitPrice"]
})

type StockTransactionInput = z.infer<typeof stockTransactionSchema>

interface StockTransactionFormProps {
    products: Product[]
    suppliers: Supplier[]
    customers: Customer[]
    purchasers: Purchaser[]
}

export default function StockTransactionForm({
    products,
    suppliers,
    customers,
    purchasers
}: StockTransactionFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const router = useRouter()

    const { register, handleSubmit, watch, formState: { errors } } = useForm<StockTransactionInput>({
        resolver: zodResolver(stockTransactionSchema),
        defaultValues: {
            type: "IN",
            productId: "",
            quantity: 1,
        }
    })

    const transactionType = watch("type")

    const onSubmit = async (data: StockTransactionInput) => {
        setIsSubmitting(true)

        try {
            const endpoint = data.type === "IN" ? "/api/stock/in" : "/api/stock/out"

            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || "Failed to create transaction")
            }

            toast.success("Transaction created successfully")
            router.push("/stock/transaction")
            router.refresh()
        } catch (error: any) {
            toast.error(error.message || "Failed to create transaction")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="flex flex-col gap-4 max-w-2xl">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Transaction Type */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Transaction Type</label>
                    <select {...register("type")} className="w-full p-2 border rounded-md">
                        <option value="IN">Stock IN (Purchase)</option>
                        <option value="OUT">Stock OUT (Sale/Usage)</option>
                    </select>
                    {errors.type && <p className="text-red-500 text-sm">{errors.type.message}</p>}
                </div>

                {/* Product */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Product *</label>
                    <select {...register("productId")} className="w-full p-2 border rounded-md">
                        <option value="">Select a product</option>
                        {products.map((product) => (
                            <option key={product.id} value={product.id}>
                                {product.name} ({product.sku})
                            </option>
                        ))}
                    </select>
                    {errors.productId && <p className="text-red-500 text-sm">{errors.productId.message}</p>}
                </div>

                {/* Quantity */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Quantity *</label>
                    <input
                        type="number"
                        {...register("quantity", { valueAsNumber: true })}
                        className="w-full p-2 border rounded-md"
                        min="1"
                    />
                    {errors.quantity && <p className="text-red-500 text-sm">{errors.quantity.message}</p>}
                </div>

                {/* Stock IN specific fields */}
                {transactionType === "IN" && (
                    <>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Unit Cost *</label>
                            <input
                                type="number"
                                step="0.01"
                                {...register("unitCost", { valueAsNumber: true })}
                                className="w-full p-2 border rounded-md"
                                min="0"
                            />
                            {errors.unitCost && <p className="text-red-500 text-sm">{errors.unitCost.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Supplier</label>
                            <select {...register("supplierId")} className="w-full p-2 border rounded-md">
                                <option value="">Select a supplier (optional)</option>
                                {suppliers.map((supplier) => (
                                    <option key={supplier.id} value={supplier.id}>
                                        {supplier.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Purchaser</label>
                            <select {...register("purchaserId")} className="w-full p-2 border rounded-md">
                                <option value="">Select a purchaser (optional)</option>
                                {purchasers.map((purchaser) => (
                                    <option key={purchaser.id} value={purchaser.id}>
                                        {purchaser.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Batch Number</label>
                            <input
                                type="text"
                                {...register("batchNumber")}
                                className="w-full p-2 border rounded-md"
                                placeholder="Optional"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Expiry Date</label>
                            <input
                                type="date"
                                {...register("expiryDate")}
                                className="w-full p-2 border rounded-md"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Condition</label>
                            <input
                                type="text"
                                {...register("condition")}
                                className="w-full p-2 border rounded-md"
                                placeholder="e.g., New, Good, Fair"
                            />
                        </div>
                    </>
                )}

                {/* Stock OUT specific fields */}
                {transactionType === "OUT" && (
                    <>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Unit Price *</label>
                            <input
                                type="number"
                                step="0.01"
                                {...register("unitPrice", { valueAsNumber: true })}
                                className="w-full p-2 border rounded-md"
                                min="0"
                            />
                            {errors.unitPrice && <p className="text-red-500 text-sm">{errors.unitPrice.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Reason *</label>
                            <select {...register("reason")} className="w-full p-2 border rounded-md">
                                <option value="">Select a reason</option>
                                <option value="SALE">Sale</option>
                                <option value="RETURN">Return</option>
                                <option value="DAMAGE">Damage</option>
                                <option value="EXPIRED">Expired</option>
                                <option value="OTHER">Other</option>
                            </select>
                            {errors.reason && <p className="text-red-500 text-sm">{errors.reason.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Customer</label>
                            <select {...register("customerId")} className="w-full p-2 border rounded-md">
                                <option value="">Select a customer (optional)</option>
                                {customers.map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Invoice ID</label>
                            <input
                                type="text"
                                {...register("invoiceId")}
                                className="w-full p-2 border rounded-md"
                                placeholder="Optional"
                            />
                        </div>
                    </>
                )}

                {/* Notes (common) */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Notes</label>
                    <textarea
                        {...register("notes")}
                        className="w-full p-2 border rounded-md"
                        rows={3}
                        placeholder="Additional notes (optional)"
                    />
                </div>

                {/* Submit Button */}
                <div className="flex gap-4">
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            `Create ${transactionType === "IN" ? "Stock IN" : "Stock OUT"}`
                        )}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.back()}
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    )
}
