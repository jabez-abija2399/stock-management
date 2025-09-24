"use client";

import { useState } from "react";
import Providers from "./providers";
import SideBar from "@/components/sideBar";
import HeaderBar from "@/components/headerBar";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen">
      <SideBar
        setMobileMenuOpen={setMobileMenuOpen}
        mobileMenuOpen={mobileMenuOpen}
      />
      <div className="flex-1 flex flex-col">
        <HeaderBar
          setMobileMenuOpen={setMobileMenuOpen}
          mobileMenuOpen={mobileMenuOpen}
        />
        <main className=" overflow-auto p-6">
          <Providers>{children}</Providers>
        </main>
      </div>
    </div>
  );
}
