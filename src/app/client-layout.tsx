"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";


import SideBar from "@/components/sideBar";
import HeaderBar from "@/components/headerBar";

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const pathname = usePathname();

    // Check if current route is an auth page
    const isAuthPage = pathname?.startsWith('/auth/');

    // If it's an auth page, render without sidebar and header
    if (isAuthPage) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950">
                {children}
            </div>
        );
    }

    // For all other pages, render with sidebar and header
    return (
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
            <SideBar
                setMobileMenuOpen={setMobileMenuOpen}
                mobileMenuOpen={mobileMenuOpen}
            />
            <div className="flex-1 flex flex-col relative w-full">
                <HeaderBar
                    setMobileMenuOpen={setMobileMenuOpen}
                    mobileMenuOpen={mobileMenuOpen}
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 w-full scroll-smooth">
                    <div className="max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
