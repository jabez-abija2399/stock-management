"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { adjustStock } from "@/actions/adjust-stock"
import { toast } from "react-hot-toast"
import { Settings2 } from "lucide-react"

export function AdjustStockDialog({ stockId, currentQty, productName }: { stockId: string, currentQty: number, productName: string }) {
    const [open, setOpen] = useState(false);
    const [newQty, setNewQty] = useState(currentQty);
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);

    const handleAdjust = async () => {
        setLoading(true);
        const res = await adjustStock(stockId, newQty, reason);
        setLoading(false);
        
        if (res.success) {
            toast.success("Stock adjusted successfully");
            setOpen(false);
        } else {
            toast.error(res.error || "Failed to adjust");
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <Settings2 className="w-4 h-4" />
                    Adjust
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl bg-background" >
                <DialogHeader>
                    <DialogTitle>Adjust Stock: {productName}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Physical Count (New Quantity)</Label>
                        <Input 
                            type="number" 
                            value={newQty} 
                            onChange={(e) => setNewQty(Number(e.target.value))} 
                        />
                        <p className="text-xs text-muted-foreground">Original system quantity: {currentQty}</p>
                    </div>
                    <div className="space-y-2">
                        <Label>Reason for Adjustment</Label>
                        <Input 
                            placeholder="e.g. Damaged goods, Stocktake error..." 
                            value={reason} 
                            onChange={(e) => setReason(e.target.value)} 
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleAdjust} disabled={loading || !reason}>
                        {loading ? "Saving..." : "Save Adjustment"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}