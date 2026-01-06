import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import ClientLayout from "./client-layout"
import { Toaster } from "react-hot-toast"
import Providers from "./providers"
import { CurrencyProvider } from "./currency-provider"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

import { getSystemSettings } from "./settings/system/actions"

export const metadata: Metadata = {
  title: "Stock Management",
  description: "Stock Management",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const settings = await getSystemSettings();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`min-h-screen bg-background ${geistSans.variable} ${geistMono.variable}`}>
        <Providers>
          <ClientLayout>
            <CurrencyProvider initialCurrency={settings.currency}>
              {children}
            </CurrencyProvider>
          </ClientLayout>
          <Toaster position="top-right" />
        </Providers>
      </body>
    </html>
  )
}