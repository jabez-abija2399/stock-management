"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
     Home,
    Box,
    Archive,
    Truck,
    Users,
    Settings,
    XIcon,
} from "lucide-react"
import { Button } from "./ui/button"

type NavItem = {
    name: string
    icon: React.ComponentType<any>
    href: string
}

const NAV: NavItem[] = [
    {name: "Dashboard", href: "/", icon: Home},
    {name: "Products", href: "/products", icon: Box},
    {name: "Stock In", href: "/stock/in", icon: Archive},
    {name: "Stock Out", href: "/stock/out", icon: Truck},
    {name: "Suppliers", href: "/suppliers", icon: Users},
    {name: "Customers", href: "/customers", icon: Users},
    {name: "Settings", href: "/settings", icon: Settings},

]

interface SideBarProps {
    setMobileMenuOpen: (open: boolean) => void;
    mobileMenuOpen: boolean;
}

export default function SideBar({setMobileMenuOpen, mobileMenuOpen}: SideBarProps) {
    const pathname = usePathname()

    return (
        <>
        {/* // Desktop Sidebar hidden on mobile */}
        <aside className="hidden md:flex md:w-64 flex-col border-r border-border">
            <div className="p-4 border-b border-border">
                <Link href="/" className="flex items-center gap-3">  
                <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex 
                items-center justify-center font-bold">SM</div>
                <div>
                    <div className="font-semibold">STOCK MANAGEMENT</div>

                    <div className="text-xs text-muted-foreground">Dashboard</div>
                </div>
                </Link> 
            </div>

            <nav className="p-3 space-y-1" aria-label="Main navigation"> 
                {NAV.map((item) => {
                    const Active = pathname === item.href
                    const Icon = item.icon
                    return (
                        <Link 
                        href={item.href} 
                        key={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors duration-150 ${
                            Active ? 'bg-muted text-foreground font-semibold' : 'text-muted-foreground hover:bg-muted'
                            }`}
                        >
                            <Icon className="w-5 h-5" />
                            <span>{item.name}</span>
                        </Link>
                    )
                })}

            </nav>

            <div>
                <Button variant="ghost" size="icon" className="w-full text-left px-3 py-2 rounded-md hover:bg-muted">Help & Support</Button>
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
                        const Icon = item.icon
                        return (
                            <Link href={item.href} key={item.href}
                             onClick={() => setMobileMenuOpen(false)}
                             className="flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:bg-muted"
>
                                <Icon className="w-5 h-5" />
                                <span>{item.name}</span>
                            </Link>
                        )
                    })}

                </nav>
                </div>
            </div>
        )}
        </>

    )
}