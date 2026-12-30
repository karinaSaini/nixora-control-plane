"use client";

import { ArrowRight, Archive, CircleCheck, Layers3 } from "lucide-react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { useOverviewDeployments } from "./overview-deployments-provider";

function WorkloadSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-3 w-32 max-w-[70%] animate-pulse rounded bg-muted/70" />
        <div className="h-2.5 w-48 max-w-[85%] animate-pulse rounded bg-muted/50" />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="size-1.5 animate-pulse rounded-full bg-muted" />
        <div className="h-2.5 w-12 animate-pulse rounded bg-muted/60" />
      </div>
    </div>
  );
}

export function OverviewWorkloads() {
  const { workloads, loading, error, retry } = useOverviewDeployments();

  return (
    <Card
      data-onboarding="overview-workloads"
      className="gap-0 overflow-hidden rounded-card bg-card py-0 shadow-none"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <h2 className="text-sm font-medium text-card-foreground">Workloads</h2>

        {!loading && workloads.length > 5 && (
          <Link
            href="/workloads"
            className="overview-link inline-flex items-center gap-1 text-xs transition-colors"
          >
            All workloads
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      <CardContent className="p-0">
        {loading ? (
          <div aria-label="Loading workloads" aria-busy="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <WorkloadSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="px-4 py-5">
            <p className="text-xs text-muted-foreground">{error}</p>
            <button
              onClick={retry}
              className="overview-link mt-2 cursor-pointer text-xs"
            >
              Try again
            </button>
          </div>
        ) : workloads.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-8 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-muted/50">
              <Layers3 className="size-5 text-muted-foreground" />
            </div>

            <p className="text-sm font-medium text-card-foreground">
              No workloads yet
            </p>

            <p className="mt-1.5 max-w-xs text-xs leading-5 text-muted-foreground">
              Your workloads will appear here once you create your first
              workload.
            </p>
          </div>
        ) : (
          workloads.slice(0, 5).map((workload) => {
            const archived = workload.status === "archived";

            const description = [
              workload.type,
              workload.provider,
              workload.runtime_target,
              workload.environment,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div
                key={workload.id}
                className="flex min-w-0 items-center justify-between gap-2 border-b border-border px-4 py-3 last:border-0"
              >
                <div className="min-w-0">
                  <p className="overview-workload-link truncate text-[13px] font-medium">
                    {workload.name}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {description || "—"}
                  </p>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    archived
                      ? "bg-muted/70 text-muted-foreground"
                      : "bg-emerald-500/10 text-emerald-400"
                  }`}
                >
                  {archived ? (
                    <Archive className="size-3" />
                  ) : (
                    <CircleCheck className="size-3" />
                  )}
                  {archived ? "Archived" : "Ready"}
                </span>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
