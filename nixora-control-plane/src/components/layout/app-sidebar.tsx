"use client";

import { useState } from "react";
import { Menu, X, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { SidebarBrand } from "@/components/sidebar/sidebar-brand";
import { SidebarNavigation } from "@/components/sidebar/sidebar-navigation";
import { SidebarWorkspace } from "@/components/sidebar/sidebar-workspace";
import { SidebarFooter } from "@/components/sidebar/sidebar-footer";

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open sidebar"
        className="fixed left-4 top-4 z-40 flex size-10 items-center justify-center rounded-lg border border-white/10 bg-[#111113] text-white shadow-lg transition-colors hover:bg-[#261B3D] md:hidden"
      >
        <Menu size={19} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
        className={`
         fixed inset-y-0 left-0 z-50 flex h-dvh flex-col
border-r border-white/[0.08] bg-[#111113]
transition-[width,transform] duration-300 ease-in-out
md:translate-x-0
          ${
            mobileOpen
              ? "translate-x-0 w-64"
              : "-translate-x-full md:translate-x-0"
          }
          ${collapsed ? "md:w-[76px]" : "md:w-64"}
        `}
      >
        {/* Brand and controls */}
        <div className="relative flex h-14 shrink-0 items-center">
          <div className="min-w-0 flex-1">
            <SidebarBrand collapsed={collapsed} />
          </div>

          {/* Desktop collapse button */}
          <button
            onClick={() => {
              console.log("Sidebar toggle clicked");
              setCollapsed((prev) => !prev);
            }}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="mr-3 hidden size-8 shrink-0 items-center justify-center rounded-md text-[#85858F] transition-colors hover:bg-[#261B3D] hover:text-[#B69AFF] md:flex"
          >
            {collapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="mr-4 flex size-8 shrink-0 items-center justify-center rounded-md text-[#85858F] transition-colors hover:bg-[#261B3D] hover:text-white md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <div className={`py-5 ${collapsed ? "px-2" : "px-3"}`}>
          <SidebarNavigation
            collapsed={collapsed}
            onNavigate={() => setMobileOpen(false)}
          />
        </div>

        {/* Bottom section */}
        <div className="mt-auto">
          <SidebarWorkspace collapsed={collapsed} />
          <SidebarFooter collapsed={collapsed} />
        </div>
      </aside>
    </>
  );
}
