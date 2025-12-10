"use client"

import { XIcon } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { FiCheck } from "react-icons/fi"

interface FilterOption {
  label: string
  value: string
}

interface DropdownFilterProps {
  label: string
  options: FilterOption[]
  selected: string[]
  onChange: (selected: string[]) => void
}

export default function DropdownFilter({
  label,
  options,
  selected,
  onChange,
}: DropdownFilterProps) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const toggleOption = (value: string) => {
    const updated = selected.includes(value)
      ? selected.filter((v) => v !== value)
      : [...selected, value]
    onChange(updated)
  }

  const resetFilters = () => {
    onChange([])
  }

  // ✏️ Dynamic label based on selection
  const displayLabel =
    selected.length === 0
      ? label
      // : selected.length === 1
      : options.find((opt) => opt.value === selected[0])?.label || label
      // : `${selected.length} selected`

  return (
    <div ref={dropdownRef} className="relative inline-block text-left h-fit mt-4">
      <div className="flex items-center gap-2 relative">
      <button
        onClick={() => setOpen(!open)}
        className="px-4 py-2 bg-muted text-foreground border border-border rounded-md min-w-[10rem] cursor-pointer"
      >
        {displayLabel}
      </button>
      {selected.length > 0 && (
              <button
                onClick={resetFilters}
                className="absolute right-2 top-3 hover:bg-muted  hover:text-primary-foreground rounded-full p-1 cursor-pointer"
              >
                <XIcon className="w-4 h-4" />
              </button>
            )}

        </div>

      {open && (
        <div className="absolute z-10 mt-2 w-56 bg-background border border-border rounded-md shadow-lg">
          <div className="p-2 space-y-1">
            {options.map((opt) => {
              const isSelected = selected.includes(opt.value)
              return (
                <button
                  key={opt.value}
                  onClick={() => toggleOption(opt.value)}
                  className={`w-full flex items-center justify-between px-3 py-1 rounded ${
                    isSelected
                      ? "bg-muted  text-muted-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <span className="text-sm text-muted-foreground" >{opt.label}</span>
                  {isSelected && <FiCheck className="w-4 h-4" />}
                </button>
              )
            })}
            
          </div>
        </div>
      )}
    </div>
  )
}
