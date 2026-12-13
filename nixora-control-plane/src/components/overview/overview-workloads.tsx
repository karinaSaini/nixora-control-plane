import { ArrowRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const workloads = [
  {
    name: "checkout-api",
    description: "Backend API · AWS / ECS",
    status: "Ready",
    archived: false,
  },
  {
    name: "storefront",
    description: "Frontend app · Cloudflare / Static",
    status: "Ready",
    archived: false,
  },
  {
    name: "order-worker",
    description: "Background worker · AWS / ECS",
    status: "Ready",
    archived: false,
  },
  {
    name: "catalog-sync",
    description: "Scheduled job · Staging",
    status: "Ready",
    archived: false,
  },
  {
    name: "legacy-gateway",
    description: "Internal service · Staging",
    status: "Archived",
    archived: true,
  },
] as const;

export function OverviewWorkloads() {
  return (
    <Card className="gap-0 overflow-hidden rounded-card bg-card py-0 shadow-none">
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <h2 className="text-sm font-medium text-card-foreground">Workloads</h2>

        <button className="overview-link inline-flex cursor-pointer items-center gap-1 text-xs transition-colors">
          All workloads
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      <CardContent className="p-0">
        {workloads.map((workload) => (
          <div
            key={workload.name}
            className="flex min-w-0 items-center justify-between gap-2 border-b border-border px-4 py-3 last:border-0"
          >
            <div className="min-w-0">
              <p className="overview-workload-link truncate text-[13px] font-medium">
                {workload.name}
              </p>

              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {workload.description}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 text-[11px] text-foreground">
              <span
                className={`size-1.5 rounded-full ${
                  workload.archived
                    ? "overview-status-dot-archived"
                    : "overview-status-dot-ready"
                }`}
              />
              {workload.status}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
