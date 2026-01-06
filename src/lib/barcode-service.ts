export interface BarcodeItem {
    sku: string;
    productName: string;
}

export function printBarcodeLabels(items: BarcodeItem[]) {
    if (items.length === 0) return;

    const printWindow = window.open('', '_blank', 'height=600,width=800');
    if (!printWindow) {
        alert("Please allow popups to print labels.");
        return;
    }

    const labelsHtml = items.map((item, index) => `
        <div class="label-container shadow-sm">
            <div class="product-name">${item.productName}</div>
            <svg id="barcode-${index}"></svg>
        </div>
    `).join('');

    const html = `
        <html>
            <head>
                <title>Print Labels</title>
                <style>
                    @page {
                        size: auto;
                        margin: 10mm;
                    }
                    body { 
                        margin: 10px; 
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    }
                    .labels-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                        gap: 20px;
                    }
                    .label-container {
                        text-align: center;
                        padding: 15px;
                        border: 1px dashed #ccc;
                        page-break-inside: avoid;
                        margin-bottom: 10px;
                    }
                    .product-name { 
                        font-weight: bold; 
                        font-size: 12px; 
                        margin-bottom: 5px;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }
                    svg {
                        max-width: 100%;
                    }
                </style>
            </head>
            <body>
                <div class="labels-grid">
                    ${labelsHtml}
                </div>
                
                <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
                <script>
                    window.onload = () => {
                        const items = ${JSON.stringify(items)};
                        items.forEach((item, index) => {
                            try {
                                JsBarcode("#barcode-" + index, item.sku, {
                                    width: 1.5,
                                    height: 50,
                                    displayValue: true,
                                    fontSize: 12,
                                    margin: 5
                                });
                            } catch (e) { console.error(e); }
                        });
                        
                        setTimeout(() => {
                            window.print();
                            window.close();
                        }, 800);
                    };
                </script>
            </body>
        </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
}

/** Legacy support for single label */
export function printBarcodeLabel(sku: string, productName: string) {
    printBarcodeLabels([{ sku, productName }]);
}
