import { Building2 } from "lucide-react";
import { sidebarWorkspace } from "@/config/sidebar";

interface SidebarWorkspaceProps {
  collapsed: boolean;
}

export function SidebarWorkspace({ collapsed }: SidebarWorkspaceProps) {
  return (
    <section
      className={`border-t border-sidebar-border transition-all duration-300 ease-in-out ${
        collapsed ? "flex justify-center px-2 py-4" : "px-5 py-4"
      }`}
    >
      <div
        className={`transition-all duration-300 ease-in-out ${
          collapsed
            ? "flex size-9 items-center justify-center opacity-100"
            : "opacity-0"
        }`}
      >
        {collapsed && (
          <div
            title={sidebarWorkspace.name}
            className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <Building2 size={18} strokeWidth={1.8} />
          </div>
        )}
      </div>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          collapsed
            ? "h-0 translate-y-1 opacity-0"
            : "h-auto translate-y-0 opacity-100"
        }`}
      >
        <p className="mb-3 text-[11px] font-normal uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>

        <p className="text-sm font-normal text-sidebar-foreground">
          {sidebarWorkspace.name}
        </p>

        <p className="mt-1 text-xs font-normal text-muted-foreground">
          {sidebarWorkspace.description}
        </p>
      </div>
    </section>
  );
}
