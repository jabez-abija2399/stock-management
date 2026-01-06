"use client" // This must be a client component because it uses React Context

import { createContext, useContext, useEffect, useState } from "react"
import { getSystemSettings } from "@/app/settings/system/actions" // We assume this exists or you fetch via API

// 1. Define the shape of our context
interface CurrencyContextType {
    currency: string;
    setCurrency: (c: string) => void;
}

// 2. Create the context with default values
const CurrencyContext = createContext<CurrencyContextType>({
    currency: "$", // Fallback default
    setCurrency: () => { },
});

// 3. The Provider Component
export function CurrencyProvider({ children, initialCurrency }: { children: React.ReactNode, initialCurrency: string }) {
    const [currency, setCurrency] = useState(initialCurrency);

    // On mount, fetch the real currency from the server
    useEffect(() => {
        async function fetchSettings() {
            // You'll need to make sure you have a function to get settings publicly or pass them in from the Layout
            // For now, let's assume we fetch it or it's passed as a prop.
            // A common pattern is to pass initial settings from the server component (Layout) to this Client Provider.
        }
        // fetchSettings(); 
    }, []);

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency }}>
            {children}
        </CurrencyContext.Provider>
    )
}

// 4. Custom Hook for easy usage
export const useCurrency = () => useContext(CurrencyContext);