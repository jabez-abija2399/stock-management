"use client"

import { useState } from "react"

interface FilterOption {
  label: string
  value: string
}

interface FilterPanelProps {
  options: FilterOption[]
  selected: string[]
  onChange: (selected: string[]) => void
  title?: string
  className?: string
}

export default function FilterPanel({
  options,
  selected,
  onChange,
  title = "Filters",
  className = "",
}: FilterPanelProps) {
  const [active, setActive] = useState<string[]>(selected)

  const toggle = (value: string) => {
    const updated = active.includes(value)
      ? active.filter((v) => v !== value)
      : [...active, value]
    setActive(updated)
    onChange(updated)
  }

  return (
    <div className={`bg-muted p-4 rounded-md border border-border ${className}`}>
      <h3 className="text-lg font-semibold mb-2 text-foreground">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => toggle(opt.value)}
            className={`px-3 py-1 rounded-full text-sm border ${
              active.includes(opt.value)
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
