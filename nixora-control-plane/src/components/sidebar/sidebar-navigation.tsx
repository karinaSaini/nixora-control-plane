"use client";

import {
  LayoutDashboard,
  Layers3,
  Rocket,
  ShieldCheck,
  Settings2,
} from "lucide-react";

import { sidebarNavigation } from "@/config/sidebar";
import { SidebarNavItem } from "./sidebar-nav-item";

const icons = {
  "layout-dashboard": LayoutDashboard,
  layers: Layers3,
  rocket: Rocket,
  "shield-check": ShieldCheck,
  settings: Settings2,
};

interface SidebarNavigationProps {
  collapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNavigation({
  collapsed,
  onNavigate,
}: SidebarNavigationProps) {
  return (
    <nav aria-label="Main navigation" className="flex w-full flex-col">
      {!collapsed && (
        <div className="mb-3 px-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/60">
            Platform
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        {sidebarNavigation.map((item) => (
          <SidebarNavItem
            key={item.href}
            title={item.title}
            href={item.href}
            icon={icons[item.icon]}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </nav>
  );
}
