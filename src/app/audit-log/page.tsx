import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { requireRole } from "@/lib/auth/roles"
import { redirect } from "next/navigation"
import AuditLogClient from "./AuditLogClient";

export default async function AuditLogPage() {
    // 1. Security check: Only Admins should see the global audit log
    const session = await getServerSession(authOptions);
    if (!session?.user || !requireRole(session, "ADMIN")) {
        redirect("/");
    }

    // 2. Fetch the latest 100 events from the entire system
    const transactions = await prisma.stockTransaction.findMany({
        orderBy: { date: 'desc' },
        take: 100,
        include: {
            Product: true,
            User: {
                select: { name: true, image: true }
            },
        }
    });

    // Serialize for the client
    const serializedEvents = JSON.parse(JSON.stringify(transactions));

    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">System Audit Log</h1>
                <p className="text-muted-foreground">Comprehensive trail of all stock movements and corrections.</p>
            </div>
            <AuditLogClient events={serializedEvents} />
        </div>
    );
}