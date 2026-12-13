import { Building2 } from "lucide-react";
import { sidebarWorkspace } from "@/config/sidebar";

interface SidebarWorkspaceProps {
  collapsed: boolean;
}

export function SidebarWorkspace({ collapsed }: SidebarWorkspaceProps) {
  return (
    <section
      className={`border-t border-white/8 ${
        collapsed ? "flex justify-center px-2 py-4" : "px-5 py-4"
      }`}
    >
      {collapsed ? (
        <div
          title={sidebarWorkspace.name}
          className="flex size-9 items-center justify-center rounded-md text-[#85858F] transition-colors duration-200 hover:bg-[#1A1A1A] hover:text-[#B4A0FF]"
        >
          <Building2 size={18} strokeWidth={1.8} />
        </div>
      ) : (
        <>
          <p className="mb-3 text-[11px] font-normal uppercase tracking-wider text-[#71717A]">
            Workspace
          </p>

          <p className="text-sm font-normal text-[#E4E4E7]">
            {sidebarWorkspace.name}
          </p>

          <p className="mt-1 text-xs font-normal text-[#85858F]">
            {sidebarWorkspace.description}
          </p>
        </>
      )}
    </section>
  );
}
