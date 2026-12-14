import {
  Clock3,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const deployments = [
  {
    id: "dpl_0187",
    workload: "checkout-api",
    provider: "AWS / ECS",
    status: "Waiting for approval",
    date: "Nov 2, 09:32",
    type: "waiting",
  },
  {
    id: "dpl_0186",
    workload: "storefront",
    provider: "Cloudflare / Static",
    status: "Building",
    date: "Nov 2, 09:28",
    type: "building",
  },
  {
    id: "dpl_0184",
    workload: "checkout-api",
    provider: "AWS / ECS",
    status: "Deployed",
    date: "Nov 2, 09:08",
    type: "success",
  },
  {
    id: "dpl_0183",
    workload: "order-worker",
    provider: "AWS / ECS",
    status: "Failed",
    date: "Nov 2, 08:40",
    type: "failed",
  },
  {
    id: "dpl_0181",
    workload: "checkout-api",
    provider: "AWS / ECS",
    status: "Deployed",
    date: "Nov 1, 14:22",
    type: "success",
  },
] as const;

function DeploymentStatus({
  type,
  status,
}: {
  type: (typeof deployments)[number]["type"];
  status: string;
}) {
  const styles = {
    waiting: "overview-status-waiting",
    building: "overview-status-building",
    success: "overview-status-success",
    failed: "overview-status-failed",
  };

  const Icon = {
    waiting: Clock3,
    building: LoaderCircle,
    success: CheckCircle2,
    failed: XCircle,
  }[type];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium whitespace-nowrap ${styles[type]}`}
    >
      <Icon className={`size-3 ${type === "building" ? "animate-spin" : ""}`} />
      {status}
    </span>
  );
}

export function RecentDeployments() {
  return (
    <Card className="gap-0 overflow-hidden rounded-card bg-card py-0 shadow-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-medium text-card-foreground">
          Recent deployments
        </h2>

        <button className="overview-link inline-flex cursor-pointer items-center gap-1 text-xs transition-colors">
          View all
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      {/* Deployments Table */}
      <CardContent className="p-0">
        {/* Mobile Layout */}
        <div className="sm:hidden">
          {deployments.map((deployment) => (
            <div
              key={deployment.id}
              className="flex flex-col gap-2.5 border-b border-border px-4 py-3.5 last:border-0"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-card-foreground">
                  {deployment.id}
                </span>

                <DeploymentStatus
                  type={deployment.type}
                  status={deployment.status}
                />
              </div>

              <div className="flex flex-col gap-1">
                <span className="overview-workload-link text-xs font-medium">
                  {deployment.workload}
                </span>

                <span className="text-xs text-muted-foreground">
                  {deployment.provider}
                </span>
              </div>

              <p className="text-[11px] text-muted-foreground">
                {deployment.date}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Layout */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-162.5 text-left">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2.5 font-normal sm:px-5">Deployment</th>
                <th className="px-3 py-2.5 font-normal">Workload</th>
                <th className="px-3 py-2.5 font-normal">Provider / Target</th>
                <th className="px-3 py-2.5 font-normal">Status</th>
                <th className="px-4 py-2.5 text-right font-normal sm:px-5">
                  Created
                </th>
              </tr>
            </thead>

            <tbody>
              {deployments.map((deployment) => (
                <tr
                  key={deployment.id}
                  className="overview-row-hover border-b border-border last:border-0"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-card-foreground sm:px-5">
                    {deployment.id}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-xs font-medium">
                    <span className="overview-workload-link">
                      {deployment.workload}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-xs text-muted-foreground">
                    {deployment.provider}
                  </td>

                  <td className="px-3 py-3.5">
                    <DeploymentStatus
                      type={deployment.type}
                      status={deployment.status}
                    />
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-muted-foreground sm:px-5">
                    {deployment.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
