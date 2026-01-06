"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Upload, FileUp, AlertCircle, CheckCircle } from "lucide-react"
import { importProducts } from "@/actions/bulk-import"
import { toast } from "sonner" // or react-hot-toast

export function ImportProductDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<{ successes: number, errors: string[] } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setStats(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const lines = text.split("\n");
      
      // Parse CSV (Basic Implementation)
      // Expects: Name,SKU,Category,Quantity,MinStock
      const data = lines.slice(1).map(line => {
        const [name, sku, categoryName, quantity, minLevel] = line.split(",");
        if(!name || !sku) return null; // Skip empty lines
        return {
          name: name.trim(),
          sku: sku.trim(),
          categoryName: categoryName?.trim() || "Uncategorized",
          quantity: Number(quantity) || 0,
          minLevel: Number(minLevel) || 5
        };
      }).filter(item => item !== null);

      if (data.length === 0) {
        toast.error("No valid data found in file");
        setLoading(false);
        return;
      }

      // Send to Server
      const result = await importProducts(data as any);
      
      if (result.success) {
        setStats({ successes: result.count || 0, errors: result.errors || [] });
        toast.success(`Processed ${result.count} products!`);
      } else {
        toast.error("Import failed");
      }
      setLoading(false);
    };

    reader.readAsText(file);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Upload className="h-4 w-4" />
          Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-background text-foreground border shadow-lg">
        <DialogHeader>
          <DialogTitle>Import Products</DialogTitle>
          <DialogDescription>
            Upload a CSV file with columns: <b>Name, SKU, Category, Quantity, MinLevel</b>.
          </DialogDescription>
        </DialogHeader>

        {!stats ? (
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-muted rounded-xl p-8 space-y-4">
             <div className="p-4 bg-muted/50 rounded-full">
                <FileUp className="h-8 w-8 text-muted-foreground" />
             </div>
             <div className="text-center space-y-2">
               <p className="text-sm font-medium">Click to upload or drag and drop</p>
               <p className="text-xs text-muted-foreground">CSV files up to 10MB</p>
             </div>
             <input 
                type="file" 
                accept=".csv" 
                onChange={handleFileUpload}
                disabled={loading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
             />
             {loading && <p className="text-sm text-primary animate-pulse">Processing file...</p>}
          </div>
        ) : (
          <div className="space-y-4">
             <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg border border-green-100">
                <CheckCircle className="h-5 w-5" />
                <p className="font-medium">Successfully imported {stats.successes} items.</p>
             </div>
             
             {stats.errors.length > 0 && (
               <div className="bg-red-50 p-3 rounded-lg border border-red-100 max-h-[200px] overflow-y-auto">
                 <p className="flex items-center gap-2 text-red-600 font-medium mb-2">
                   <AlertCircle className="h-4 w-4" />
                   {stats.errors.length} Errors occurred:
                 </p>
                 <ul className="text-xs text-red-600/90 list-disc ml-4 space-y-1">
                   {stats.errors.map((err, i) => (
                     <li key={i}>{err}</li>
                   ))}
                 </ul>
               </div>
             )}
             
             <Button onClick={() => { setOpen(false); setStats(null); }} className="w-full">
               Done
             </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}