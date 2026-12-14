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
    <Card className="gap-0 overflow-hidden rounded-xl border-[#29292F] bg-[#101012] py-0 shadow-none">
      <div className="flex items-center justify-between border-b border-[#29292F] px-4 py-3.5">
        <h2 className="text-sm font-medium text-[#F4F4F5]">Workloads</h2>

        <button className="inline-flex items-center gap-1 text-xs text-[#B4A0FF] transition-colors hover:text-white cursor-pointer">
          All workloads
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      <CardContent className="p-0">
        {workloads.map((workload) => (
          <div
            key={workload.name}
            className="flex min-w-0 items-center justify-between gap-2 border-b border-[#29292F]/70 px-4 py-3 last:border-0"
          >
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-[#B4A0FF]">
                {workload.name}
              </p>

              <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                {workload.description}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 text-[11px] text-white">
              <span
                className={`size-1.5 rounded-full ${
                  workload.archived ? "bg-[#85858F]" : "bg-emerald-400"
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
