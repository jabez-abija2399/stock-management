// "use client";

// import { useState } from "react";
// import ReportControls from "@/components/reports/ReportControls";
// import MonthlyStockChart from "@/components/reports/MonthlyStockChart";
// import SupplierActivityChart from "@/components/reports/SupplierActivityChart";
// import LowStockChart from "@/components/reports/LowStockChart";

// // Mock Data
// const monthlyStockData = [
//     { name: "Jan", stockIn: 120, stockOut: 80 },
//     { name: "Feb", stockIn: 150, stockOut: 100 },
//     { name: "Mar", stockIn: 130, stockOut: 90 },
//     { name: "Apr", stockIn: 180, stockOut: 120 },
//     { name: "May", stockIn: 160, stockOut: 110 },
//     { name: "Jun", stockIn: 200, stockOut: 140 },
// ];

// const supplierActivityData = [
//     { name: "ComfortSeats", transactions: 45 },
//     { name: "DisplayCorp", transactions: 30 },
//     { name: "TechParts", transactions: 20 },
//     { name: "OfficeSupplies", transactions: 35 },
// ];

// const lowStockData = [
//     { name: "Electronics", value: 43 },
//     { name: "Furniture", value: 29 },
//     { name: "Accessories", value: 18 },
//     { name: "Office Supplies", value: 11 },
// ];

// export default function ReportsPage() {
//     const [startDate, setStartDate] = useState("2024-01-01");
//     const [endDate, setEndDate] = useState("2024-06-30");

//     return (
//         <div className="space-y-6">
//             <h1 className="text-3xl font-bold tracking-tight">Reports</h1>

//             {/* Report Controls */}
//             <ReportControls
//                 startDate={startDate}
//                 endDate={endDate}
//                 onStartDateChange={setStartDate}
//                 onEndDateChange={setEndDate}
//             />

//             {/* Charts Grid */}
//             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
//                 {/* Monthly Stock Usage */}
//                 <MonthlyStockChart data={monthlyStockData} />

//                 {/* Supplier Activity */}
//                 <SupplierActivityChart data={supplierActivityData} />

//                 {/* Low Stock Categories */}
//                 <LowStockChart data={lowStockData} />
//             </div>
//         </div>
//     );
// }



import { prisma } from "@/lib/db"
import ReportsDashboard from "./reports-dashboard"
import { subDays } from "date-fns"

export const revalidate = 60; // Cache for 1 minute

export default async function ReportsPage() {
    const thirtyDaysAgo = subDays(new Date(), 30);

    const transactions = await prisma.stockTransaction.findMany({
        where: {
            date: {
                gte: thirtyDaysAgo
            }
        },
        include: {
            Product: {
                include: {
                    Category: true
                }
            }
        },
        orderBy: {
            date: 'desc'
        }
    });

    const products = await prisma.product.findMany({
        include: {
            Stock: true,
            Category: true
        }
    });

    const serializedTransactions = transactions.map(t => ({
        ...t,
        unitCost: t.unitCost ? Number(t.unitCost) : null,
        totalCost: t.totalCost ? Number(t.totalCost) : null,
        unitPrice: t.unitPrice ? Number(t.unitPrice) : null,
        totalValue: t.totalValue ? Number(t.totalValue) : null,
    }));

    const serializedProducts = products.map(p => ({
        ...p,
        costPrice: Number(p.costPrice),
        sellPrice: Number(p.sellPrice),
    }));

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Analytics & Reports</h2>
            </div>
            <ReportsDashboard
                transactions={serializedTransactions}
                products={serializedProducts}
            />
        </div>
    );
}