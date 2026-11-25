"use client";

import { useState, type ReactNode } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <main className="min-h-dvh bg-[#0B0B0D] text-white">
      <AppSidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="min-w-0 pt-16 md:ml-64">
        <AppTopbar onMenuClick={() => setMobileOpen(true)} />

        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
