"use client";

import { SidebarBrand } from "@/components/sidebar/sidebar-brand";
import { SidebarNavigation } from "@/components/sidebar/sidebar-navigation";
import { SidebarWorkspace } from "@/components/sidebar/sidebar-workspace";
import { SidebarFooter } from "@/components/sidebar/sidebar-footer";
import { X, PanelLeftClose, PanelLeftOpen } from "lucide-react";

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
          transition-[width,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          ${
            mobileOpen
              ? "translate-x-0 w-64"
              : "-translate-x-full md:translate-x-0"
          }
          ${collapsed ? "md:w-19" : "md:w-64"}
        `}
      >
        {/* Header */}
        <div className="shrink-0">
          {/* Brand Row */}
          <div
            className={`relative flex h-16 items-center ${
              collapsed ? "justify-center px-2" : "px-2"
            }`}
          >
            <div className="min-w-0 flex-1">
              <SidebarBrand collapsed={collapsed} />
            </div>

            {/* Desktop Collapse Button */}
            {!collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="hidden size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:flex"
              >
                <PanelLeftClose size={18} strokeWidth={1.8} />
              </button>
            )}

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onMobileClose}
              aria-label="Close sidebar"
              className="absolute right-3 flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:hidden"
            >
              <X size={19} strokeWidth={1.8} />
            </button>
          </div>

          {/* Collapsed Expand Button - Below Logo */}
          {collapsed && (
            <div className="hidden h-11 items-center justify-center md:flex">
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <PanelLeftOpen size={18} strokeWidth={1.8} />
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div
          className={`
            min-h-0 flex-1 overflow-y-auto py-6
            transition-[padding] duration-300 ease-in-out
            ${collapsed ? "px-2" : "px-3"}
          `}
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
