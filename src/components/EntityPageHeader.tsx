"use client";

import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { type LucideIcon } from "lucide-react";

interface EntityPageHeaderProps {
    title: string;
    description: string;
    icon: LucideIcon;
    addHref: string;
    addLabel: string;
    count: number;
    gradientFrom?: string;
    gradientTo?: string;
}

export default function EntityPageHeader({
    title,
    description,
    icon: Icon,
    addHref,
    addLabel,
    count,
    gradientFrom = "from-indigo-500",
    gradientTo = "to-purple-600",
}: EntityPageHeaderProps) {
    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div
                    className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${gradientFrom} ${gradientTo} shadow-lg`}
                >
                    <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                            {count} {count === 1 ? "record" : "records"}
                        </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
                </div>
            </div>
            <Button
                asChild
                className={`bg-gradient-to-r ${gradientFrom} ${gradientTo} hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-[1.02] text-white`}
            >
                <Link href={addHref} className="flex items-center gap-2">
                    <PlusIcon className="w-4 h-4" />
                    {addLabel}
                </Link>
            </Button>
        </div>
    );
}
