"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";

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

  const link = (
    <Link
      href={href}
      data-onboarding={href === "/workloads" ? "sidebar-workloads" : undefined}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={`
        group relative flex h-11 w-full items-center
        rounded-lg text-[13px] font-medium tracking-[-0.01em]
        transition-colors duration-200 ease-out
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-[#7D57EF]/60 focus-visible:ring-offset-2
        focus-visible:ring-offset-sidebar
        ${collapsed ? "justify-center px-0" : "gap-3 px-3"}
        ${
          isActive
            ? "bg-[#7D57EF]/10 text-[#A78BFA] dark:text-[#B69AFF]"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
        }
      `}
    >
      <Icon
        size={18}
        strokeWidth={1.8}
        className={`
          shrink-0 transition-colors duration-200
          ${
            isActive
              ? "text-[#A78BFA]"
              : "text-muted-foreground group-hover:text-sidebar-foreground"
          }
        `}
      />

      {!collapsed && (
        <span className="min-w-0 truncate whitespace-nowrap">{title}</span>
      )}
    </Link>
  );

  if (!collapsed) {
    return link;
  }

  return (
    <TooltipProvider delay={250}>
      <Tooltip>
        <TooltipTrigger render={link} />
        <TooltipContent side="right" sideOffset={8} align="center">
          {title}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
