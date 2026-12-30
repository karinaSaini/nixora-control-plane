"use client";

import { Clock3, LoaderCircle, CircleCheck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useOverviewDeployments } from "./overview-deployments-provider";

const inProgressStatuses = [
  "queued",
  "analyzing",
  "planning",
  "building",
  "deploying",
  "verifying",
];

function getShortDeploymentId(id: string) {
  return id.split("-")[0];
}

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  });
}

function StatSkeleton() {
  return (
    <Card className="flex flex-col gap-3 rounded-card bg-card shadow-none">
      <CardContent className="flex min-h-30 flex-col justify-center p-3 sm:p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-muted/60" />

        <div className="mt-3 h-6 w-28 max-w-[85%] animate-pulse rounded bg-muted/70" />

        <div className="mt-3 space-y-2">
          <div className="h-2.5 w-32 max-w-[90%] animate-pulse rounded bg-muted/50" />
          <div className="h-2.5 w-20 max-w-[65%] animate-pulse rounded bg-muted/40" />
        </div>
      </CardContent>
    </Card>
  );
}

export function OverviewStats() {
  const { allDeployments, workloads, loading } = useOverviewDeployments();

  const activeWorkloads = workloads.filter(
    (workload) => workload.status === "active",
  ).length;

  const archivedWorkloads = workloads.filter(
    (workload) => workload.status === "archived",
  ).length;

  const latestDeployment = allDeployments[0];

  const latestInProgress = allDeployments.find((deployment) =>
    inProgressStatuses.includes(deployment.status),
  );

  const lastSuccessfulDeployment = allDeployments.find(
    (deployment) => deployment.status === "succeeded",
  );

  const latestWorkload = workloads.find(
    (workload) => workload.id === latestDeployment?.workload_id,
  );

  const inProgressWorkload = workloads.find(
    (workload) => workload.id === latestInProgress?.workload_id,
  );

  const successfulWorkload = workloads.find(
    (workload) => workload.id === lastSuccessfulDeployment?.workload_id,
  );

  const stats = [
    {
      title: "Workloads",
      value: String(workloads.length),
      description: `${activeWorkloads} active · ${archivedWorkloads} archived`,
      status: "default",
    },
    {
      title: "Latest deployment",
      value: latestDeployment ? getShortDeploymentId(latestDeployment.id) : "—",
      description: latestDeployment
        ? `${latestWorkload?.name ?? "Workload unavailable"} · ${formatStatus(latestDeployment.status)}`
        : "No deployments yet",
      status:
        latestDeployment?.status === "awaiting_approval"
          ? "waiting"
          : inProgressStatuses.includes(latestDeployment?.status ?? "")
            ? "building"
            : latestDeployment?.status === "succeeded"
              ? "success"
              : "default",
    },
    {
      title: "In progress",
      value: latestInProgress ? getShortDeploymentId(latestInProgress.id) : "—",
      description: latestInProgress
        ? `${inProgressWorkload?.name ?? "Workload unavailable"} · ${formatStatus(latestInProgress.status)}`
        : "No deployments in progress",
      status: latestInProgress ? "building" : "default",
    },
    {
      title: "Last deployed",
      value: lastSuccessfulDeployment
        ? getShortDeploymentId(lastSuccessfulDeployment.id)
        : "—",
      description: lastSuccessfulDeployment
        ? `${successfulWorkload?.name ?? "Workload unavailable"} · ${formatDate(lastSuccessfulDeployment.updated_at ?? lastSuccessfulDeployment.created_at)}`
        : "No successful deployments yet",
      status: lastSuccessfulDeployment ? "success" : "default",
    },
  ] as const;

  if (loading) {
    return (
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Loading overview statistics"
        aria-busy="true"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <StatSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <div
      data-onboarding="overview-stats"
      className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Card
          key={stat.title}
          className="flex flex-col gap-3 rounded-card bg-card shadow-none"
        >
          <CardContent className="flex min-h-30 flex-col justify-center p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">{stat.title}</p>

            <div className="mt-2 flex min-w-0 items-center gap-2">
              {stat.status === "waiting" && (
                <Clock3 className="overview-status-waiting size-4.25 shrink-0" />
              )}

              {stat.status === "building" && (
                <LoaderCircle className="overview-status-building size-4.5 shrink-0" />
              )}

              {stat.status === "success" && (
                <CircleCheck className="overview-status-success size-4.25 shrink-0" />
              )}

              <span className="min-w-0 break-all text-lg font-medium tracking-tight text-card-foreground sm:text-[21px]">
                {stat.value}
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
