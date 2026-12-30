"use server"

import { getLowStockItems } from "@/lib/stock-operations"
import { getUserWithRole } from "@/lib/auth/guard"

export async function fetchLowStockAlerts() {
    if (!(await getUserWithRole("VIEWER"))) return { success: false, items: [] }

    try {
        const items = await getLowStockItems()
        return { success: true, items }
    } catch (error) {
        console.error("Failed to fetch low stock items:", error)
        return { success: false, items: [] }
    }
}
