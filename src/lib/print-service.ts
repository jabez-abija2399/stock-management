"use client"

import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"

interface PrintableInvoiceProps {
    data: any // The transaction object
    currency: string
    companyName: string
}

export function printInvoice(data: any, currency: string, companyName: string) {
    // Create a hidden iframe or new window
    const printWindow = window.open('', '', 'height=600,width=400');

    if (!printWindow) return;

    const html = `
    <html>
      <head>
        <title>Receipt #${data.id.slice(-6)}</title>
        <style>
          body { font-family: monospace; padding: 20px; }
          .header { text-align: center; margin-bottom: 20px; }
          .divider { border-bottom: 1px dashed black; margin: 10px 0; }
          .row { display: flex; justify-content: space-between; }
          .total { font-weight: bold; font-size: 1.2em; margin-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>${companyName}</h2>
          <p>${new Date(data.date).toLocaleString()}</p>
          <p>Receipt #${data.id.slice(-6)}</p>
        </div>
        
        <div class="divider"></div>
        
        <div class="row">
           <span>${data.Product.name}</span>
           <span>x${data.quantity}</span>
        </div>
        
        <div class="divider"></div>
        
        <div class="row total">
           <span>TOTAL</span>
           <span>${currency}${(data.totalValue || 0).toFixed(2)}</span>
        </div>

        <div style="text-align: center; margin-top: 30px;">
           <p>Thank you!</p>
        </div>
      </body>
    </html>
  `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();

    // Wait for content to load then print
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
}
