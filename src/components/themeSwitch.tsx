"use client"

import { useTheme } from "next-themes"
import { FiSun, FiMoon } from "react-icons/fi"
import { useEffect, useState } from "react"

export default function ThemeSwitcher() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null // Prevent hydration mismatch

  const isDark = resolvedTheme === "dark"



  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle Theme"
      className="p-2 rounded-full bg-muted text-muted-foreground hover:bg-accent transition-colors cursor-pointer"
    >
      {isDark ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
    </button>
  )
}
