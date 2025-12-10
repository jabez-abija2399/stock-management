/**
 * Component: StockForm
 * 
 * Purpose: Form for recording stock movements (in/out)
 * Used by: /stock/in/page.tsx and /stock/out/page.tsx
 * 
 * Props:
 * - type: "in" | "out" - Determines if this is stock in or stock out
 * - products: Array of products to choose from
 * - suppliers: Array of suppliers (for stock in)
 * - customers: Array of customers (for stock out)
 * - warehouses: Array of warehouses
 * 
 * Features:
 * - Form validation (requires all fields)
 * - Loading state during submission
 * - Success/error toast notifications
 * - Auto-refresh data after successful submission
 */

"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import axios from "axios"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

import { Product, Supplier, Customer, Warehouse } from "@/generated/prisma"

interface StockFormProps {
    type: "in" | "out"              // Type of transaction
    products: Product[]             // Available products
    suppliers?: Supplier[]          // Available suppliers (for stock in)
    customers?: Customer[]          // Available customers (for stock out)
    warehouses: Warehouse[]         // Available warehouses
}

export default function StockForm({ type, products, suppliers = [], customers = [], warehouses }: StockFormProps) {
    // State for quantity input (controlled component)
    const [quantity, setQuantity] = useState("")

    // State for loading indicator during API call
    const [loading, setLoading] = useState(false)

    // Next.js router for navigation and data refresh
    const router = useRouter()

    /**
     * Handle form submission
     * 
     * Process:
     * 1. Prevent default form submission
     * 2. Collect form data
     * 3. Send to API endpoint
     * 4. Show success/error message
     * 5. Refresh page data if successful
     * 
     * @param e - Form event
     */
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        // Prevent default form submission (which would reload page)
        e.preventDefault()

        // Create FormData object from form element
        // This extracts all form field values
        const formData = new FormData(e.currentTarget)

        // Build request payload object
        const data = {
            productId: formData.get("product"),      // Selected product ID
            quantity: Number(formData.get("quantity")), // Convert to number
            partnerId: formData.get("partner"),      // Supplier/customer ID
            warehouseId: formData.get("warehouse"),  // Warehouse ID
        }

        try {
            // Set loading state to true (disables button, shows "Saving...")
            setLoading(true)

            // Determine API endpoint based on type
            // Stock In → /api/stock/in
            // Stock Out → /api/stock/out
            const endpoint = type === "in" ? "/api/stock/in" : "/api/stock/out"

            // Send POST request to API
            // axios will throw error if response status is 4xx or 5xx
            await axios.post(endpoint, data)

            // Show success notification
            toast.success(`Stock ${type === "in" ? "In" : "Out"} successful`)

            // Refresh page data to show updated stock levels
            // This refetches data from server
            router.refresh()

            // Clear quantity input
            setQuantity("")

            // Note: Other fields are uncontrolled, so they keep their values
            // User can quickly add another transaction for same product/partner

        } catch (error: any) {
            // Log error for debugging
            console.error("Stock transaction error:", error)

            // Show error notification
            // Try to use error message from API response, or show generic message
            toast.error(error.response?.data?.error || "Something went wrong")

        } finally {
            // Always reset loading state, whether success or error
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-4">
            {/* Form title */}
            <h1 className="text-2xl font-bold">
                Stock {type === "in" ? "In" : "Out"}
            </h1>

            {/* Product selection dropdown */}
            <select
                name="product"
                required
                className="border rounded p-2 w-full"
            >
                <option value="">Select product</option>
                {products.map((p) => (
                    <option key={p.id} value={p.id}>
                        {p.name}
                    </option>
                ))}
            </select>

            {/* Quantity input (controlled component) */}
            <input
                type="number"
                name="quantity"
                min="1"                          // Must be at least 1
                value={quantity}                 // Controlled by state
                onChange={(e) => setQuantity(e.target.value)}  // Update state
                placeholder="Quantity"
                required
                className="border rounded p-2 w-full"
            />

            {/* Partner selection (supplier for IN, customer for OUT) */}
            {type === "in" ? (
                // Show suppliers for stock in
                <select name="partner" required className="border rounded p-2 w-full">
                    <option value="">Select supplier</option>
                    {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>
            ) : (
                // Show customers for stock out
                <select name="partner" required className="border rounded p-2 w-full">
                    <option value="">Select customer</option>
                    {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>
            )}

            {/* Warehouse selection */}
            <select name="warehouse" required className="border rounded p-2 w-full">
                <option value="">Select warehouse</option>
                {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                        {w.name}
                    </option>
                ))}
            </select>

            {/* Submit button */}
            <Button
                type="submit"
                className="w-full"
                disabled={loading}  // Disable while loading
            >
                {/* Show different text based on loading state */}
                {loading
                    ? "Saving..."
                    : `Save ${type === "in" ? "Incoming" : "Outgoing"} Stock`
                }
            </Button>
        </form>
    )
}
