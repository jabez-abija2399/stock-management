import Link from "next/link"
import NavList from "./NavList"
import ThemeSwitch from "./themeSwitch"

interface SideBarProps {
  setMobileMenuOpen: (open: boolean) => void;
  mobileMenuOpen: boolean;
}

export default function Sidebar({ setMobileMenuOpen, mobileMenuOpen }: SideBarProps) {
  return (
    <aside className="hidden md:flex md:w-64 flex-col border-r bg-background h-screen sticky top-0">

      <div className="p-6 border-b">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold">
            SM
          </div>
          <div>
            <div className="font-bold">STOCK MGT</div>
            <div className="text-xs text-muted-foreground">Enterprise Edition</div>
          </div>
        </Link>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <NavList />
      </div>

      <div className="p-4 border-t">
        <ThemeSwitch />
      </div>

    </aside>
  )
}
