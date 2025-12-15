"use client"

import { Bell, AlertTriangle, Package } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { fetchLowStockAlerts } from "@/actions/stock-alerts"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

export function NotificationBell() {
    const { data, isLoading } = useQuery({
        queryKey: ["lowStock"],
        queryFn: () => fetchLowStockAlerts(),
        // Check often if critical, but 1 min is fine for basic
        refetchInterval: 60000,
    })

    // Safe access to items
    // Note: we assume fetchLowStockAlerts returns { success: boolean, items: any[] }
    const items = data?.success ? data.items : []
    const count = items.length

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="relative rounded-full border-border/50 hover:bg-muted/50 hover:text-primary transition-colors"
                >
                    <Bell className="w-5 h-5" />
                    {/* Show Red Badge if count > 0 */}
                    {count > 0 && (
                        <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-background animate-pulse" />
                    )}
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Notifications</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {count === 0 ? "No new alerts" : `You have ${count} low stock alerts`}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <div className="max-h-[300px] overflow-y-auto">
                    {isLoading ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">Checking stock...</div>
                    ) : count === 0 ? (
                        <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                            <Package className="h-8 w-8 opacity-20" />
                            <p>All stock levels are healthy</p>
                        </div>
                    ) : (
                        items.map((item: any) => (
                            <DropdownMenuItem key={item.id} asChild>
                                {/* Send them to Stock In page to restock */}
                                <Link href={`/stock/in?productId=${item.productId}`} className="flex items-start gap-3 p-2 cursor-pointer">
                                    <div className="mt-1 rounded-full bg-red-100 p-1.5 text-red-600 dark:bg-red-900/30">
                                        <AlertTriangle className="h-4 w-4" />
                                    </div>
                                    <div className="grid gap-1">
                                        <p className="text-sm font-medium leading-none">{item.Product.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Only <span className="font-bold text-red-500">{item.quantity}</span> remaining
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                            Min: {item.minLevel} • {item.Warehouse.name}
                                        </p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        ))
                    )}
                </div>

                {count > 0 && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href="/reports" className="w-full text-center text-xs justify-center cursor-pointer font-medium">
                                View All Reports
                            </Link>
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
