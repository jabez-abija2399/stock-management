"use client"
import { LogOutIcon, MenuIcon, User, } from 'lucide-react';
import Image from "next/image";
import { Button } from "./ui/button";
import { signOut, useSession } from 'next-auth/react';
import SearchInput from './searchInput';
import { useState } from 'react';

import { NotificationBell } from './NotificationBell';

interface HeaderBarProps {
    setMobileMenuOpen: (open: boolean) => void;
    mobileMenuOpen: boolean;
}

export default function HeaderBar({ setMobileMenuOpen }: HeaderBarProps) {
    const { data: session } = useSession();
    const [search, setSearch] = useState<string>("");
    return (
        <header className="h-[4.5rem] bg-background/80 backdrop-blur-xl border-b border-border/40 flex items-center justify-between px-6 sticky top-0 z-20">
            <div className="flex items-center gap-4">

                {/* mobile menu button */}
                <Button variant="ghost" size="icon"
                    className="md:hidden p-2 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                    onClick={() => setMobileMenuOpen(true)}><MenuIcon className="w-5 h-5" /></Button>
                <div className='hidden sm:flex flex-col'>
                    <h2 className="text-lg font-bold tracking-tight text-foreground">Welcome back!</h2>
                    <div className="text-sm text-muted-foreground font-medium">Overview of your stock</div>
                </div>

            </div>
            {/* Search bar */}


            <div className="flex items-center gap-4">

                <SearchInput className="w-full md:w-72 bg-muted/40 border-border/50 focus:bg-background focus:border-primary/50 transition-all rounded-full px-4" placeholder="Search..."
                    onChange={setSearch} value={search} autofocus={true} />

                <NotificationBell />

                <div className="flex items-center gap-3 pl-3 border-l border-border/40">
                    <Button variant="ghost" className="text-sm flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-muted/50 text-foreground font-medium" >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 flex items-center justify-center border border-border overflow-hidden relative">
                            {session?.user?.image ? (
                                <Image src={session.user.image} alt="User" fill className="object-cover" />
                            ) : (
                                <User className="w-4 h-4 text-primary" />
                            )}
                        </div>
                        <span className='hidden sm:inline-block'>{session?.user?.name || "User"}</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors"
                        title="Sign out" onClick={() => signOut({ callbackUrl: "/auth/login" })}>
                        <LogOutIcon className="w-5 h-5" /></Button>
                </div>
            </div>
        </header>
    )
}