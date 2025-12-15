import { prisma } from "@/lib/db";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowDownRight, ArrowUpRight, Scale } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export async function RecentActivity() {
    const activities = await prisma.stockTransaction.findMany({
        take: 5,
        orderBy: { date: 'desc' },
        include: {
            User: true,
            Product: true
        }
    });

    return (
        <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-sm h-full">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-lg">Recent Activity</h3>
            </div>

            <div className="space-y-6">
                {activities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-border/50 last:border-0 last:pb-0">
                        <Avatar className="h-9 w-9 border border-border">
                            <AvatarFallback className="text-xs font-bold bg-primary/5 text-primary">
                                {activity.User?.name?.[0] || "U"}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                            <p className="text-sm text-foreground/90 leading-snug">
                                <span className="font-semibold text-foreground">{activity.User?.name || "System"}</span>
                                <span className="text-muted-foreground">
                                    {activity.type === 'IN' && " added stock for "}
                                    {activity.type === 'OUT' && " removed stock of "}
                                    {activity.type === 'ADJUSTMENT' && " adjusted stock for "}
                                </span>
                                <span className="font-medium text-foreground">{activity.Product.name}</span>
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1.5">
                                <span className={`flex items-center gap-1 font-medium px-1.5 py-0.5 rounded-md ${activity.type === 'IN' ? 'bg-green-500/10 text-green-600' :
                                        activity.type === 'OUT' ? 'bg-orange-500/10 text-orange-600' :
                                            'bg-blue-500/10 text-blue-600'
                                    }`}>
                                    {activity.type === 'IN' && <ArrowDownRight className="w-3 h-3" />}
                                    {activity.type === 'OUT' && <ArrowUpRight className="w-3 h-3" />}
                                    {activity.type === 'ADJUSTMENT' && <Scale className="w-3 h-3" />}

                                    {activity.type === 'IN' ? '+' : activity.type === 'OUT' ? '-' : (activity.quantity > 0 ? '+' : '')}
                                    {activity.quantity} units
                                </span>
                                <span>•</span>
                                <span>{formatDistanceToNow(activity.date, { addSuffix: true })}</span>
                            </div>
                        </div>
                    </div>
                ))}
                {activities.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                        <p>No recent activity recorded.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
