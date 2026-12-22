import Link from "next/link";
import { BookOpen, ExternalLink } from "lucide-react";
import { sidebarFooter } from "@/config/sidebar";

interface SidebarFooterProps {
  collapsed: boolean;
}

export function SidebarFooter({ collapsed }: SidebarFooterProps) {
  return (
    <footer className="border-t border-sidebar-border">
      <div
        className={collapsed ? "flex justify-center px-2 py-3" : "px-4 py-3"}
      >
        <a
          href={sidebarFooter.documentation.href}
          target="_blank"
          rel="noopener noreferrer"
          title={collapsed ? sidebarFooter.documentation.label : undefined}
          className={`
            group flex h-10 w-full items-center rounded-lg
            text-[13px] font-medium text-muted-foreground
            transition-colors duration-200
             hover:text-sidebar-accent-foreground
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-[#7D57EF]/60
            ${collapsed ? "justify-center" : "gap-3 px-3"}
          `}
        >
          <BookOpen size={17} strokeWidth={1.8} className="shrink-0" />

          {!collapsed && (
            <>
              <span className="flex-1 whitespace-nowrap">
                {sidebarFooter.documentation.label}
              </span>

              <ExternalLink
                size={13}
                strokeWidth={1.8}
                className="shrink-0 opacity-50 transition-opacity group-hover:opacity-100"
              />
            </>
          )}
        </a>
      </div>

      {!collapsed && (
        <div className="border-t border-sidebar-border px-5 py-3">
          <span className="text-[11px] font-medium tracking-wide text-muted-foreground/70">
            {sidebarFooter.version}
          </span>
        </div>
      )}
    </footer>
  );
}
