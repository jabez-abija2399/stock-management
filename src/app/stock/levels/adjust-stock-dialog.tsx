"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StockWithRelations } from "./columns"
import { submitStockAdjustment } from "./actions"
import { Scale } from "lucide-react"
import toast from "react-hot-toast"

export function AdjustStockDialog({ stock }: { stock: StockWithRelations }) {
    const [open, setOpen] = useState(false)
    const [newQuantity, setNewQuantity] = useState(stock.quantity.toString())
    const [reason, setReason] = useState("Stocktake Correction")
    const [loading, setLoading] = useState(false)

    const currentDiff = parseInt(newQuantity || "0") - stock.quantity;

    async function handleSave() {
        setLoading(true)
        const val = parseInt(newQuantity)

        if (isNaN(val)) {
            toast.error("Invalid quantity");
            setLoading(false);
            return;
        }

        const result = await submitStockAdjustment(stock.productId, stock.warehouseId, val, reason)

        if (result.success) {
            setOpen(false)
            toast.success("Stock adjusted successfully")
        } else {
            toast.error(result.error || "Failed")
        }
        setLoading(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-100" title="Adjust Stock">
                    <Scale className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Adjust Stock Level</DialogTitle>
                    <DialogDescription>
                        Correct the physical quantity for <strong>{stock.Product.name}</strong>.
                        This will create an adjustment transaction.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label className="text-muted-foreground text-xs">System Quantity</Label>
                            <div className="text-2xl font-bold">{stock.quantity}</div>
                        </div>
                        <div>
                            <Label className="text-muted-foreground text-xs">Difference</Label>
                            <div className={`text-2xl font-bold ${currentDiff > 0 ? "text-green-600" :
                                    currentDiff < 0 ? "text-red-600" : "text-gray-500"
                                }`}>
                                {currentDiff > 0 ? "+" : ""}{currentDiff}
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="newQty">Actual Physical Count</Label>
                        <Input
                            id="newQty"
                            type="number"
                            value={newQuantity}
                            onChange={(e) => setNewQuantity(e.target.value)}
                            className="text-lg font-mono"
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="reason">Reason for Adjustment</Label>
                        <Select value={reason} onValueChange={setReason}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Stocktake Correction">Stocktake Finding</SelectItem>
                                <SelectItem value="Damaged/Expired">Damaged / Expired</SelectItem>
                                <SelectItem value="Theft/Loss">Theft / Loss</SelectItem>
                                <SelectItem value="Data Entry Error">Data Entry Error</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handleSave} disabled={loading || currentDiff === 0}>
                        {loading ? "Saving..." : "Confirm Adjustment"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
