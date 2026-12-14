import Link from "next/link";
import { BookOpen, ExternalLink } from "lucide-react";
import { sidebarFooter } from "@/config/sidebar";

interface SidebarFooterProps {
  collapsed: boolean;
}

export function SidebarFooter({ collapsed }: SidebarFooterProps) {
  return (
    <div className="border-t border-sidebar-border">
      <div
        className={`py-4 transition-all duration-300 ease-in-out ${
          collapsed ? "flex justify-center px-2" : "px-5"
        }`}
      >
        <Link
          href={sidebarFooter.documentation.href}
          title={collapsed ? sidebarFooter.documentation.label : undefined}
          className={`group flex min-h-9 items-center rounded-md px-2 text-sm font-normal text-muted-foreground transition-all duration-200 ease-out hover:bg-[#F2F2F2] hover:text-black dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground active:translate-y-0 ${
            collapsed ? "justify-center" : "gap-2"
          }`}
        >
          <BookOpen
            size={16}
            strokeWidth={1.8}
            className="shrink-0 transition-transform duration-200 ease-out group-hover:scale-105"
          />

          <span
            className={`whitespace-nowrap transition-all duration-300 ease-in-out ${
              collapsed
                ? "w-0 -translate-x-1.25 overflow-hidden opacity-0"
                : "translate-x-0 opacity-100"
            }`}
          >
            {sidebarFooter.documentation.label}
          </span>

          <ExternalLink
            size={12}
            className={`ml-auto shrink-0 transition-all duration-300 ease-in-out ${
              collapsed ? "w-0 opacity-0" : "opacity-70 group-hover:opacity-100"
            }`}
          />
        </Link>
      </div>

      <div
        className={`overflow-hidden border-t border-sidebar-border px-5 transition-all duration-300 ease-in-out ${
          collapsed
            ? "max-h-0 border-transparent py-0 opacity-0"
            : "max-h-12 py-3 opacity-100"
        }`}
      >
        <span className="whitespace-nowrap text-xs font-normal text-muted-foreground">
          {sidebarFooter.version}
        </span>
      </div>
    </div>
  );
}
