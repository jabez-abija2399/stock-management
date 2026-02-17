"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { StockWithRelations } from "@/app/stock/adjustment/columns"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

interface AdjustmentDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    stock: StockWithRelations
}

// Map stock.id to form state 
export function AdjustmentDialog({ open, onOpenChange, stock }: AdjustmentDialogProps) {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)

        const formData = new FormData(e.currentTarget)
        const newQuantity = parseInt(formData.get("newQuantity") as string)
        const reason = formData.get("reason") as string
        const notes = formData.get("notes") as string

        if (isNaN(newQuantity)) {
            toast.error("Please enter a valid quantity")
            setLoading(false)
            return
        }

        try {
            const response = await fetch("/api/stock/adjust", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    stockId: stock.id,
                    newQuantity,
                    reason,
                    notes
                }),
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || "Failed to adjust stock")
            }

            toast.success("Stock adjusted successfully")
            router.refresh()
            onOpenChange(false)
        } catch (error: any) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Adjust Stock Level</DialogTitle>
                    <DialogDescription>
                        Manually correct the stock level for <strong>{stock.Product.name}</strong>.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="current" className="text-right">
                                Current
                            </Label>
                            <Input
                                id="current"
                                value={stock.quantity}
                                disabled
                                className="col-span-3 bg-muted"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="newQuantity" className="text-right">
                                New Qty
                            </Label>
                            <Input
                                id="newQuantity"
                                name="newQuantity"
                                type="number"
                                defaultValue={stock.quantity}
                                className="col-span-3"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="reason" className="text-right">
                                Reason
                            </Label>
                            <Input
                                id="reason"
                                name="reason"
                                placeholder="e.g. Broken Item, Theft"
                                className="col-span-3"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="notes" className="text-right">
                                Notes
                            </Label>
                            <Textarea
                                id="notes"
                                name="notes"
                                placeholder="Optional details"
                                className="col-span-3"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save changes
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
