"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

interface SidebarNavItemProps {
  title: string;
  href: string;
  icon: LucideIcon;
  collapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNavItem({
  title,
  href,
  icon: Icon,
  collapsed,
  onNavigate,
}: SidebarNavItemProps) {
  const pathname = usePathname();

  const isActive =
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      title={collapsed ? title : undefined}
      className={`
  flex min-h-10 items-center rounded-md
  text-sm font-semibold leading-none tracking-normal
  transition-colors duration-200
  ${collapsed ? "justify-center px-0" : "gap-3 px-3"}
  
${
  isActive
    ? "bg-[#F2F2F2] text-black dark:bg-sidebar-accent dark:text-sidebar-accent-foreground"
    : "text-sidebar-foreground/70 hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground"
}

`}
    >
      <Icon size={18} strokeWidth={1.8} className="shrink-0" />

      {!collapsed && <span className="whitespace-nowrap">{title}</span>}
    </Link>
  );
}
