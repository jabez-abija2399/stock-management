"use server"

import { getLowStockItems } from "@/lib/stock-operations"

export async function fetchLowStockAlerts() {
    try {
        const items = await getLowStockItems()
        return { success: true, items }
    } catch (error) {
        console.error("Failed to fetch low stock items:", error)
        return { success: false, items: [] }
    }
}
