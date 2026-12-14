"use client";

import { SidebarBrand } from "@/components/sidebar/sidebar-brand";
import { SidebarNavigation } from "@/components/sidebar/sidebar-navigation";
import { SidebarWorkspace } from "@/components/sidebar/sidebar-workspace";
import { SidebarFooter } from "@/components/sidebar/sidebar-footer";
import { X, PanelLeft } from "lucide-react";

interface AppSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function AppSidebar({
  mobileOpen,
  onMobileClose,
  collapsed,
  onToggleCollapse,
}: AppSidebarProps) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden dark:bg-black/60"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex h-dvh flex-col
          border-r border-sidebar-border bg-sidebar text-sidebar-foreground
          transition-[width,transform] duration-300 ease-in-out
          ${
            mobileOpen
              ? "translate-x-0 w-64"
              : "-translate-x-full md:translate-x-0"
          }
          ${collapsed ? "md:w-19" : "md:w-64"}
        `}
      >
        {/* Brand and Controls */}
        <div className="flex h-24 shrink-0 flex-col">
          {/* Logo Row */}
          <div className="relative flex h-14 shrink-0 items-center">
            <div className="min-w-0 flex-1">
              <SidebarBrand collapsed={collapsed} />
            </div>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onMobileClose}
              aria-label="Close sidebar"
              className="absolute right-3 flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground md:hidden"
            >
              <X size={19} strokeWidth={1.8} />
            </button>
          </div>

          {/* Desktop Collapse Button */}
          {/* Desktop Collapse Button */}
          <div
            className={`flex h-10 shrink-0 items-center ${
              collapsed ? "justify-end px-2" : "justify-end px-3"
            }`}
          >
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-all duration-200 hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground md:flex"
            >
              <PanelLeft size={18} strokeWidth={1.7} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div
          className={`flex-1 overflow-y-auto py-6 transition-all duration-300 ease-in-out ${
            collapsed ? "px-2" : "px-3"
          }`}
        >
          <SidebarNavigation collapsed={collapsed} onNavigate={onMobileClose} />
        </div>

        {/* Bottom Section */}
        <div className="mt-auto shrink-0">
          <SidebarWorkspace collapsed={collapsed} />
          <SidebarFooter collapsed={collapsed} />
        </div>
      </aside>
    </>
  );
}
