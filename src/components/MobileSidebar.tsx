"use client"

import NavList from "./NavList"
import { Button } from "./ui/button"
import { XIcon } from "lucide-react"

export default function MobileSidebar({ open, setOpen }: { open: boolean, setOpen: (open: boolean) => void }) {
    if (!open) return null

    return (
        <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="absolute top-0 left-0 w-64 h-full bg-card p-4">

                <div className="flex justify-between mb-4">
                    <div className="font-bold">STOCK MANAGEMENT</div>
                    <Button onClick={() => setOpen(false)}>
                        <XIcon />
                    </Button>
                </div>

                <NavList onClick={() => setOpen(false)} />

            </div>
        </div>
    )
}
