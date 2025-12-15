"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StockWithRelations } from "./columns"
import { Pencil } from "lucide-react"
import { toast } from "sonner" // or use your toast provider
import { updateStockLevel } from "./actions"

export function EditMinLevelDialog({ stock }: { stock: StockWithRelations }) {
  const [open, setOpen] = useState(false)
  const [minLevel, setMinLevel] = useState(stock.minLevel?.toString() ?? "")
  const [loading, setLoading] = useState(false)

  async function handleSave() {
    setLoading(true)
    const val = minLevel === "" ? null : parseInt(minLevel)
    
    const result = await updateStockLevel(stock.id, val)
    
    if (result.success) {
      setOpen(false)
      toast.success("Updated min level")
    } else {
      toast.error("Failed to update")
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
            <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Stock Settings</DialogTitle>
          <DialogDescription>
            Set the minimum stock level for {stock.Product.name}. 
            Alerts will trigger when quantity falls below this number.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="minLevel" className="text-right">
              Min Level
            </Label>
            <Input
              id="minLevel"
              type="number"
              value={minLevel}
              onChange={(e) => setMinLevel(e.target.value)}
              className="col-span-3"
              placeholder="e.g. 10"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSave} disabled={loading}>
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}   