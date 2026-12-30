"use client";

import Link from "next/link";
import {
  Clock3,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Rocket,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useOverviewDeployments } from "./overview-deployments-provider";

type StatusType = "waiting" | "building" | "success" | "failed";

function getStatus(status: string): {
  label: string;
  type: StatusType;
} {
  switch (status) {
    case "awaiting_approval":
      return { label: "Awaiting approval", type: "waiting" };

    case "succeeded":
      return { label: "Succeeded", type: "success" };

    case "failed":
      return { label: "Failed", type: "failed" };

    case "cancelled":
      return { label: "Cancelled", type: "failed" };

    default:
      return {
        label: status.replaceAll("_", " "),
        type: "building",
      };
  }
}

function getShortDeploymentId(id: string) {
  return id.split("-")[0];
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

function DeploymentStatus({
  type,
  status,
}: {
  type: StatusType;
  status: string;
}) {
  const styles: Record<StatusType, string> = {
    waiting: "bg-amber-500/10 text-amber-400",
    building: "bg-blue-500/10 text-blue-400",
    success: "bg-emerald-500/10 text-emerald-400",
    failed: "bg-red-500/10 text-red-400",
  };

  const Icon = {
    waiting: Clock3,
    building: LoaderCircle,
    success: CheckCircle2,
    failed: XCircle,
  }[type];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium whitespace-nowrap ${styles[type]}`}
    >
      <Icon className={`size-3 ${type === "building" ? "animate-spin" : ""}`} />
      {status}
    </span>
  );
}

export function RecentDeployments() {
  const { deployments, allDeployments, workloads, loading, error, retry } =
    useOverviewDeployments();

  return (
    <Card
      data-onboarding="recent-deployments"
      className="gap-0 overflow-hidden rounded-card bg-card py-0 shadow-none"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-medium text-card-foreground">
          Recent deployments
        </h2>

        {!loading && allDeployments.length > 5 && (
          <Link
            href="/deployments"
            className="overview-link inline-flex items-center gap-1 text-xs transition-colors"
          >
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      <CardContent className="p-0">
        {loading ? (
          <div
            className="divide-y divide-border"
            aria-label="Loading deployments"
            aria-busy="true"
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3 px-4 py-4">
                <div className="size-8 shrink-0 animate-pulse rounded-lg bg-muted/60" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3 w-36 max-w-[70%] animate-pulse rounded bg-muted/70" />
                  <div className="h-2.5 w-48 max-w-[85%] animate-pulse rounded bg-muted/50" />
                </div>

                <div className="hidden h-5 w-20 animate-pulse rounded-full bg-muted/60 sm:block" />
                <div className="hidden h-3 w-16 animate-pulse rounded bg-muted/50 md:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-8 text-center">
            <p className="text-xs text-destructive">{error}</p>

            <button
              type="button"
              onClick={retry}
              className="overview-link text-xs"
            >
              Try again
            </button>
          </div>
        ) : deployments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-muted/50">
              <Rocket className="size-5 text-muted-foreground" />
            </div>

            <p className="text-sm font-medium text-card-foreground">
              No deployments yet
            </p>

            <p className="mt-1.5 max-w-xs text-xs leading-5 text-muted-foreground">
              Your deployment history will appear here once you deploy your
              first workload.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Layout */}
            <div className="sm:hidden">
              {deployments.map((deployment) => {
                const status = getStatus(deployment.status);
                const workload = workloads.find(
                  (item) => item.id === deployment.workload_id,
                );

                return (
                  <Link
                    key={deployment.id}
                    href={`/deployments/${encodeURIComponent(deployment.id)}`}
                    className="flex flex-col gap-2.5 border-b border-border px-4 py-3.5 last:border-0"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-card-foreground">
                        {getShortDeploymentId(deployment.id)}
                      </span>

                      <DeploymentStatus
                        type={status.type}
                        status={status.label}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-card-foreground">
                        {workload?.name ?? "Workload name unavailable"}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        {[
                          deployment.snapshot?.provider,
                          deployment.snapshot?.runtime,
                        ]
                          .filter(Boolean)
                          .join(" / ") || "Provider not available"}
                      </span>
                    </div>

                    <p className="text-[11px] text-muted-foreground">
                      {formatDate(deployment.created_at)}
                    </p>
                  </Link>
                );
              })}
            </div>

            {/* Desktop Layout */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-162.5 text-left">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-2.5 font-normal sm:px-5">
                      Deployment
                    </th>

                    <th className="px-3 py-2.5 font-normal">Workload</th>

                    <th className="px-3 py-2.5 font-normal">
                      Provider / Runtime
                    </th>

                    <th className="px-3 py-2.5 font-normal">Status</th>

                    <th className="px-4 py-2.5 text-right font-normal sm:px-5">
                      Created
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {deployments.map((deployment) => {
                    const status = getStatus(deployment.status);
                    const workload = workloads.find(
                      (item) => item.id === deployment.workload_id,
                    );

                    return (
                      <tr
                        key={deployment.id}
                        className="overview-row-hover border-b border-border last:border-0"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs sm:px-5">
                          <Link
                            href={`/deployments/${encodeURIComponent(deployment.id)}`}
                            className="font-mono text-xs text-foreground transition-colors"
                          >
                            {getShortDeploymentId(deployment.id)}
                          </Link>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3.5 text-xs">
                          {workload ? (
                            <Link
                              href={`/workloads/${encodeURIComponent(workload.id)}`}
                              className="overview-workload-link"
                            >
                              {workload.name}
                            </Link>
                          ) : (
                            <span className="text-muted-foreground">
                              Workload name unavailable
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-muted-foreground">
                          {[
                            deployment.snapshot?.provider,
                            deployment.snapshot?.runtime,
                          ]
                            .filter(Boolean)
                            .join(" / ") || "—"}
                        </td>

                        <td className="px-3 py-3.5">
                          <DeploymentStatus
                            type={status.type}
                            status={status.label}
                          />
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-muted-foreground sm:px-5">
                          {formatDate(deployment.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
