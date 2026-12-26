"use client";

import { Building2 } from "lucide-react";
import { sidebarWorkspace } from "@/config/sidebar";
import { useCurrentOrganization } from "@/hooks/use-current-organization";

interface SidebarWorkspaceProps {
  collapsed: boolean;
}

export function SidebarWorkspace({ collapsed }: SidebarWorkspaceProps) {
  const { organizationName } = useCurrentOrganization();

  return (
    <section
      aria-label="Current workspace"
      className={`
        border-t border-sidebar-border
        transition-all duration-300 ease-in-out
        ${collapsed ? "flex justify-center px-2 py-4" : "px-4 py-4"}
      `}
    >
      {collapsed ? (
        <div
          title={organizationName}
          className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Building2 size={18} strokeWidth={1.8} />
        </div>
      ) : (
        <div className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-accent/60 text-sidebar-foreground">
            <Building2 size={17} strokeWidth={1.8} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">
              Workspace
            </p>

            <p className="truncate text-[13px] font-medium text-sidebar-foreground">
              {organizationName}
            </p>

            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {sidebarWorkspace.description}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
