"use client";

import {
  LayoutDashboard,
  Layers3,
  Rocket,
  ShieldCheck,
  Settings2,
  Shield,
} from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

import { sidebarNavigation } from "@/config/sidebar";
import { SidebarNavItem } from "./sidebar-nav-item";

const icons = {
  "layout-dashboard": LayoutDashboard,
  layers: Layers3,
  rocket: Rocket,
  "shield-check": ShieldCheck,
  settings: Settings2,
  shield: Shield,
};

interface SidebarNavigationProps {
  collapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNavigation({
  collapsed,
  onNavigate,
}: SidebarNavigationProps) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    const userId = sessionStorage.getItem("user_id");
    if (!userId) return;
    apiRequest<{ data: { user: { is_platform_admin?: boolean } } }>(`/v1/auth/me?user_id=${encodeURIComponent(userId)}`)
      .then((response) => setIsAdmin(Boolean(response.data.user.is_platform_admin)))
      .catch(() => setIsAdmin(false));
  }, []);
  const items = isAdmin ? [...sidebarNavigation, { title: "Admin Dashboard", href: "/admin", icon: "shield" as const }] : sidebarNavigation;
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
        {items.map((item) => (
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
