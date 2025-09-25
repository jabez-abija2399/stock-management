import { Bell, LogOutIcon, MenuIcon, Search, User, } from 'lucide-react';
import { Button } from "./ui/button";
import { Input } from './ui/input';

interface HeaderBarProps {
  setMobileMenuOpen: (open: boolean) => void;
  mobileMenuOpen: boolean;
}

export default function HeaderBar({ setMobileMenuOpen}: HeaderBarProps) {
    return (
        <header className="h-22.5 bg-card border-b border-border flex items-center justify-between px-4">
            <div className="flex items-center gap-4">

                {/* mobile menu button */}
                <Button variant="ghost" size="icon" 
                className="md:hidden p-2 rounded-md hover:bg-muted"
                onClick={() => setMobileMenuOpen(true)}><MenuIcon className="w-5 h-5" /></Button>
                <div className='hidden sm:flex flex-col'>
                    <h2 className=" text-lg font-semibold">Welcome, back!</h2>
                    <div className="  text-sm text-muted-foreground">Overview of your stock</div>
                </div>

            </div>
            {/* Search bar */}
            

            <div className="flex items-center gap-3">

            <div className="relative group">
              <Input
                className="w-72 pl-10 pr-4 py-2 rounded-lg border border-input 
                focus:ring-2 focus:ring-ring
                 transition-all duration-200  bg-card placeholder:text-muted-foreground"
                type="search"
                placeholder="Search Product, Supplier, Customer"
              />
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground 
              transition-colors duration-200 pointer-events-none" />
              {/* <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded hidden md:inline-block">
                Ctrl + K
              </span> */}

            </div>
                <Button className="items-center gap-2 px-3 py-1 rounded-md bg-muted" >
                    <Bell className="w-5 h-5" />
                      <p className='hidden sm:inline-block'>Notification</p>
                </Button>

                <div className="flex items-center gap-3">
                    <Button className="text-sm text-foreground flex items-center 
                    gap-2  bg-muted px-3 py-1 rounded-md ">
                        <User className="w-5 h-5" />    
                        <p className='hidden sm:inline-block'>Admin</p>
                        </Button>
                    <Button variant="ghost" size="icon" className="p-2 rounded-md hover:bg-muted" 
                    title="Sign out"><LogOutIcon className="w-5 h-5" /></Button>
                </div>
            </div>
        </header>
    )
}