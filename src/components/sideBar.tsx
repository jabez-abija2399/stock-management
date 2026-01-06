"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    Home,
    Box,
    Archive,
    Truck,
    Users,
    // Settings,
    XIcon,
    LucideIcon,
    BarChart,
    PieChart,
    Settings,
    Scale,
    History
} from "lucide-react"
import { Button } from "./ui/button"
import ThemeSwitch from "./themeSwitch"

type NavItem = {
    name: string
    icon: LucideIcon
    href: string
}

const NAV: NavItem[] = [
    { name: "Dashboard", href: "/", icon: Home },
    { name: "Products", href: "/products", icon: Box },
    { name: "Stock In", href: "/stock/in", icon: Archive },
    { name: "Stock Out", href: "/stock/out", icon: Truck },
    { name: "Stock transaction", href: "/stock/transaction", icon: BarChart },
    { name: "Stock Level", href: "/stock/levels", icon: BarChart },
    { name: "Stock Adjustment", href: "/stock/adjustment", icon: Scale },
    { name: "Suppliers", href: "/supplier", icon: Users },
    { name: "Customers", href: "/customers", icon: Users },
    { name: "Purchasers", href: "/purchaser", icon: Users },
    { name: "Warehouses", href: "/warehouse", icon: Box },
    { name: "Categories", href: "/categories", icon: Box },
    { name: "Reports", href: "/reports", icon: PieChart },
    { name: "Audit Log", href: "/audit-log", icon: History },
    { name: "Settings", href: "/settings", icon: Settings }, // TODO: Create settings page

]

interface SideBarProps {
    setMobileMenuOpen: (open: boolean) => void;
    mobileMenuOpen: boolean;
}

export default function SideBar({ setMobileMenuOpen, mobileMenuOpen }: SideBarProps) {
    const pathname = usePathname()

    return (
        <>
            {/* // Desktop Sidebar hidden on mobile */}
            <aside className="hidden md:flex md:w-64 flex-col border-r border-border/40 bg-background/95 backdrop-blur-xl h-screen sticky top-0 shadow-lg relative overflow">
                {/* Decorative gradient blob */}
                <div className="absolute top-0 left-0 w-full h-32 bg-primary/10 blur-3xl pointer-events-none" />

                <div className="p-6 border-b border-border/40 relative z-10">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground flex 
                items-center justify-center font-bold shadow-md shadow-primary/20">SM</div>
                        <div>
                            <div className="font-bold tracking-tight text-foreground">STOCK MGT</div>
                            <div className="text-xs text-muted-foreground font-medium">Enterprise Edition</div>
                        </div>
                    </Link>
                </div>

                <nav className="p-4 space-y-1.5 flex-1 relative z-10 overflow-y-auto" aria-label="Main navigation">
                    {NAV.map((item) => {
                        const Active = pathname === item.href
                        const Icon = item.icon
                        return (
                            <Link
                                href={item.href}
                                key={item.href}
                                prefetch={true}
                                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary ${Active
                                    ? 'bg-primary/10 text-primary font-semibold shadow-sm border border-primary/10'
                                    : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 transition-colors ${Active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                                <span>{item.name}</span>
                                {Active && (
                                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow shadow-primary/50" />
                                )}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-border/40 relative z-10">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-card/50 border border-border/50 hover:bg-card/80 transition-colors">
                        <span className="text-sm font-medium text-foreground">Appearance</span>
                        <ThemeSwitch />
                    </div>
                </div>
            </aside>
            {/* mobile sidebar */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-40 md:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
                    <div className="absolute top-0 left-0 w-64 h-full bg-card p-4">
                        <div className="flex items-center justify-between mb-4">
                            <Link className="flex items-center gap-3" href="/">
                                <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center 
                      justify-center font-bold">SM</div>
                                <div className="font-semibold">STOCK MANAGEMENT</div>
                            </Link>
                            <Button aria-label="Close menu" className="p-2"
                                onClick={() => setMobileMenuOpen(false)}> <XIcon /> </Button>

                        </div>

                        <nav className="space-y-1" aria-label="Mobile navigation">
                            {NAV.map((item) => {
                                const Active = pathname === item.href
                                const Icon = item.icon
                                return (
                                    <Link href={item.href} key={item.href}
                                        prefetch={true}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${Active
                                            ? 'bg-primary/10 text-primary font-semibold shadow-sm border border-primary/10'
                                            : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                                            }`}
                                    >
                                        <Icon className={`w-5 h-5 transition-colors ${Active ? 'text-primary' : 'text-muted-foreground'}`} />
                                        <span>{item.name}</span>
                                        {Active && (
                                            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow shadow-primary/50" />
                                        )}
                                    </Link>
                                )
                            })}
                            <div className="flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:bg-muted">
                                <ThemeSwitch />
                                <span>Theme</span>
                            </div>
                        </nav>
                    </div>
                </div>
            )}
        </>

    )
}