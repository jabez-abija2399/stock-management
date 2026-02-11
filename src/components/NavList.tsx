"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { NAV } from "@/lib/nav"

export default function NavList({ onClick }: { onClick?: () => void }) {
  const pathname = usePathname()

  return (
    <nav className="space-y-1">
      {NAV.map((item) => {
        // Use exact match for root path, startsWith for others
        const Active = item.href === "/"
          ? pathname === "/"
          : pathname.startsWith(item.href)
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${Active
                ? "bg-primary/10 text-primary font-semibold"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.name}</span>
          </Link>
        )
      })}
    </nav>
  )
}
