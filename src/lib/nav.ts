import {
  Home, Box, Archive, Truck, Users,
  BarChart, PieChart, Settings, Scale, History
} from "lucide-react"

export const NAV = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Products", href: "/products", icon: Box },
  { name: "Stock In", href: "/stock/in", icon: Archive },
  { name: "Stock Out", href: "/stock/out", icon: Truck },
  { name: "Stock Transaction", href: "/stock/transaction", icon: BarChart },
  { name: "Stock Level", href: "/stock/levels", icon: BarChart },
  { name: "Stock Adjustment", href: "/stock/adjustment", icon: Scale },
  { name: "Suppliers", href: "/supplier", icon: Users },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Purchasers", href: "/purchaser", icon: Users },
  { name: "Warehouses", href: "/warehouse", icon: Box },
  { name: "Categories", href: "/categories", icon: Box },
  { name: "Reports", href: "/reports", icon: PieChart },
  { name: "Audit Log", href: "/audit-log", icon: History },
  { name: "Settings", href: "/settings", icon: Settings },
]
