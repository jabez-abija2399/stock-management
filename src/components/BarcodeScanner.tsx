"use client"

import { useEffect, useRef, useState } from "react"
import { Html5QrcodeScanner } from "html5-qrcode"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface BarcodeScannerProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onScan: (code: string) => void
}

export default function BarcodeScanner({ open, onOpenChange, onScan }: BarcodeScannerProps) {
    // Use a unique ID for the scanner element to avoid conflicts
    const scannerId = "html5-qrcode-reader";

    useEffect(() => {
        let scanner: Html5QrcodeScanner | null = null;

        if (open) {
            // Short timeout to ensure DOM element is ready
            const timer = setTimeout(() => {
                scanner = new Html5QrcodeScanner(
                    scannerId,
                    {
                        fps: 10,
                        qrbox: 250,
                        aspectRatio: 1.0,
                        showTorchButtonIfSupported: true
                    },
                /* verbose= */ false
                );

                scanner.render(
                    (decodedText) => {
                        onScan(decodedText);
                        onOpenChange(false); // Close on success
                        scanner?.clear();
                    },
                    (errorMessage) => {
                        // Ignore transient errors
                    }
                );
            }, 100);

            return () => {
                clearTimeout(timer);
                if (scanner) {
                    try {
                        scanner.clear();
                    } catch (e) {
                        console.error("Failed to clear scanner", e);
                    }
                }
            };
        }
    }, [open, onScan, onOpenChange]);

    return (
        
        <Dialog  open={open} onOpenChange={onOpenChange}>
           <DialogContent className="sm:max-w-md bg-background text-foreground border shadow-lg">
                <DialogHeader>
                    <DialogTitle className="text-center">Scan Barcode</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col items-center justify-center p-4">
                    <div id={scannerId} className="w-full max-w-[300px] overflow-hidden rounded-lg border border-border" />
                    <p className="text-xs text-muted-foreground mt-4 text-center">
                        Point camera at a barcode or QR code
                    </p>
                </div>
            </DialogContent>
        </Dialog>
      
    )
}
