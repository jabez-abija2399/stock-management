/**
 * Service to handle barcode generation and printing.
 * Uses a hidden popup window with JsBarcode for a clean print experience.
 */

export function printBarcodeLabel(sku: string, productName: string) {
    const printWindow = window.open('', '_blank', 'height=400,width=400');
    if (!printWindow) {
        alert("Please allow popups to print labels.");
        return;
    }

    const html = `
        <html>
            <head>
                <title>Print Label - ${sku}</title>
                <style>
                    @page {
                        size: auto;
                        margin: 0;
                    }
                    body { 
                        margin: 0; 
                        display: flex; 
                        flex-direction: column;
                        justify-content: center; 
                        align-items: center; 
                        height: 100vh;
                        padding: 10px;
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    }
                    .label-container {
                        text-align: center;
                        padding: 15px;
                        border: 1px dashed #ccc;
                        width: fit-content;
                    }
                    .product-name { 
                        font-weight: bold; 
                        font-size: 14px; 
                        margin-bottom: 8px;
                        max-width: 200px;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }
                    #barcode {
                        max-width: 100%;
                    }
                </style>
            </head>
            <body>
                <div class="label-container">
                    <div class="product-name">${productName}</div>
                    <svg id="barcode"></svg>
                </div>
                
                <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
                <script>
                    window.onload = () => {
                        try {
                            JsBarcode("#barcode", "${sku}", {
                                width: 2,
                                height: 60,
                                displayValue: true,
                                fontSize: 14,
                                margin: 10
                            });
                            
                            // Delay slightly to ensure browser has rendered SVG before grabbing print dialog
                            setTimeout(() => {
                                window.print();
                                window.close();
                            }, 500);
                        } catch (err) {
                            console.error("Barcode generation failed:", err);
                        }
                    };
                </script>
            </body>
        </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
}
