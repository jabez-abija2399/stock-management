"use client"

import { formatDistanceToNow } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Package, ArrowUpRight, ArrowDownLeft, SlidersHorizontal, User } from "lucide-react"

export default function AuditLogClient({ events }: { events: any[] }) {
    return (
        <div className="max-w-4xl mx-auto space-y-4">
            {events.map((event, index) => (
                <div key={event.id} className="relative pl-8 pb-4 last:pb-0">
                    {/* The Timeline Line */}
                    {index !== events.length - 1 && (
                        <div className="absolute left-[19px] top-10 bottom-0 w-px bg-border" />
                    )}

                    {/* The Icon Dot */}
                    <div className={`absolute left-0 top-0 h-10 w-10 rounded-full border bg-background flex items-center justify-center shadow-sm z-10`}>
                        {event.type === 'IN' && <ArrowDownLeft className="h-5 w-5 text-green-500" />}
                        {event.type === 'OUT' && <ArrowUpRight className="h-5 w-5 text-orange-500" />}
                        {event.type === 'ADJUSTMENT' && <SlidersHorizontal className="h-5 w-5 text-blue-500" />}
                    </div>

                    <Card className="p-4 ml-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex gap-4">
                                <Avatar className="h-10 w-10 border">
                                    <AvatarImage src={event.User.image} />
                                    <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                                </Avatar>

                                <div>
                                    <div className="text-sm font-medium leading-none mb-1">
                                        <span className="font-bold">{event.User.name}</span>
                                        <span className="text-muted-foreground"> performed a </span>
                                        <Badge variant="outline" className="mx-1">{event.type}</Badge>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Package className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm font-semibold">{event.Product.name}</span>
                                        <span className="text-sm text-muted-foreground">({event.quantity} units)</span>
                                    </div>
                                    {event.notes && (
                                        <p className="text-xs text-muted-foreground mt-2 bg-muted/50 p-2 rounded italic">
                                            &quot;{event.notes}&quot;
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="text-right shrink-0">
                                <p className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(event.date), { addSuffix: true })}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            ))}
        </div>
    );
}