"use client";

import { useState } from "react";
import { X, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { SidebarBrand } from "@/components/sidebar/sidebar-brand";
import { SidebarNavigation } from "@/components/sidebar/sidebar-navigation";
import { SidebarWorkspace } from "@/components/sidebar/sidebar-workspace";
import { SidebarFooter } from "@/components/sidebar/sidebar-footer";

interface AppSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function AppSidebar({ mobileOpen, onMobileClose }: AppSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex h-dvh flex-col
          border-r border-white/8 bg-[#111113]
          transition-[width,transform] duration-300 ease-in-out
          ${
            mobileOpen
              ? "translate-x-0 w-64"
              : "-translate-x-full md:translate-x-0"
          }
          ${collapsed ? "md:w-19" : "md:w-64"}
        `}
      >
        {/* Brand and controls */}
        <div
          className={`relative flex h-14 shrink-0 items-center ${
            collapsed ? "justify-center" : ""
          }`}
        >
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <SidebarBrand collapsed={false} />
            </div>
          )}

          {/* Desktop collapse button */}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`hidden size-8 shrink-0 items-center justify-center rounded-md text-[#85858F] transition-colors duration-200 hover:bg-[#1A1A1A] hover:text-[#B4A0FF] md:flex ${
              collapsed ? "" : "mr-3"
            }`}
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
            onClick={onMobileClose}
            aria-label="Close sidebar"
            className="mr-4 flex size-8 shrink-0 items-center justify-center rounded-md text-[#85858F] transition-colors duration-200 hover:bg-[#1A1A1A] hover:text-[#B4A0FF] md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <div className={`py-5 ${collapsed ? "px-2" : "px-3"}`}>
          <SidebarNavigation collapsed={collapsed} onNavigate={onMobileClose} />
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
