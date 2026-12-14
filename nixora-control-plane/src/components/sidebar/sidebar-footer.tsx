import Link from "next/link";
import { BookOpen, ExternalLink } from "lucide-react";
import { sidebarFooter } from "@/config/sidebar";

interface SidebarFooterProps {
  collapsed: boolean;
}

export function SidebarFooter({ collapsed }: SidebarFooterProps) {
  return (
    <div className="border-t border-white/[0.08]">
      <div
        className={`py-4 ${collapsed ? "flex justify-center px-2" : "px-5"}`}
      >
        <Link
          href={sidebarFooter.documentation.href}
          title={collapsed ? sidebarFooter.documentation.label : undefined}
          className={`flex items-center text-sm font-normal text-[#A1A1AA] transition-colors hover:text-white ${
            collapsed ? "justify-center" : "gap-2"
          }`}
        >
          <BookOpen size={16} strokeWidth={1.8} />

          {!collapsed && (
            <>
              <span>{sidebarFooter.documentation.label}</span>
              <ExternalLink size={12} className="ml-auto" />
            </>
          )}
        </Link>
      </div>

      {!collapsed && (
        <div className="border-t border-white/[0.08] px-5 py-3">
          <span className="text-xs font-normal text-[#71717A]">
            {sidebarFooter.version}
          </span>
        </div>
      )}
    </div>
  );
}
