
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
        text-sm font-normal transition-colors duration-200
        ${
          collapsed
            ? "justify-center px-0"
            : "gap-3 px-3"
        }
        ${
          isActive
            ? "bg-[#261B3D] text-[#B69AFF]"
            : "text-[#A1A1AA] hover:bg-[#261B3D] hover:text-[#B69AFF]"
        }
      `}
    >
      <Icon size={18} strokeWidth={1.8} className="shrink-0" />

      {!collapsed && <span>{title}</span>}
    </Link>
  );
}
