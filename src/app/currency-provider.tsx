"use client" // This must be a client component because it uses React Context

import { createContext, useContext, useEffect, useState } from "react"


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

    useEffect(() => {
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