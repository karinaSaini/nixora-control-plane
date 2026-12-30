"use client";

import Link from "next/link";
import { AlertCircle, Clock3, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useOverviewDeployments } from "./overview-deployments-provider";

function formatDecisionDeadline(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);

  return `Decision due ${formatted} UTC`;
}

export function NeedsAttention() {
  const { deployments, workloads, approvalDeadlines, loading, error, retry } =
    useOverviewDeployments();

  const attentionItems = deployments
    .filter(
      (deployment) =>
        deployment.status === "awaiting_approval" ||
        deployment.status === "failed",
    )
    .map((deployment) => {
      const isWaiting = deployment.status === "awaiting_approval";

      const workload = workloads.find(
        (item) => item.id === deployment.workload_id,
      );

      const shortId = deployment.id.split("-")[0];

      const deadline = isWaiting ? approvalDeadlines[deployment.id] : undefined;

      return {
        id: deployment.id,
        title: isWaiting
          ? `${shortId} is waiting for approval`
          : `${shortId} deployment failed`,
        description: [
          workload?.name,
          deployment.snapshot?.environment,
          deadline ? formatDecisionDeadline(deadline) : null,
        ]
          .filter(Boolean)
          .join(" · "),
        type: isWaiting ? "waiting" : "failed",
        action: isWaiting ? "Review approval" : "View deployment",
      };
    });

  return (
    <Card
      data-onboarding="needs-attention"
      className="gap-0 overflow-hidden rounded-card bg-card py-0 shadow-none"
    >
      <div className="border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-medium text-card-foreground">
          Needs attention
        </h2>
      </div>

      <CardContent className="p-0">
        {loading ? (
          <div
            className="divide-y divide-border"
            aria-label="Loading attention items"
            aria-busy="true"
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3 px-4 py-4">
                <div className="size-8 shrink-0 animate-pulse rounded-lg bg-muted/60" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3 w-40 max-w-[75%] animate-pulse rounded bg-muted/70" />
                  <div className="h-2.5 w-52 max-w-[90%] animate-pulse rounded bg-muted/50" />
                </div>

                <div className="h-8 w-24 shrink-0 animate-pulse rounded-md bg-muted/60" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex items-center justify-between gap-3 px-4 py-5 sm:px-5">
            <p className="text-xs text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={retry}>
              Try again
            </Button>
          </div>
        ) : attentionItems.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-8 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-muted/50">
              <CheckCircle2 className="size-5 text-emerald-500" />
            </div>

            <p className="text-sm font-medium text-card-foreground">
              All clear
            </p>

            <p className="mt-1.5 max-w-xs text-xs leading-5 text-muted-foreground">
              There&apos;s nothing that needs your attention right now.
            </p>
          </div>
        ) : (
          attentionItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 border-b border-border px-4 py-3.5 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="flex min-w-0 items-start gap-3">
                {item.type === "waiting" ? (
                  <Clock3 className="overview-status-waiting mt-0.5 size-4 shrink-0" />
                ) : (
                  <AlertCircle className="overview-status-failed mt-0.5 size-4 shrink-0" />
                )}

                <div className="min-w-0">
                  <p className="text-sm font-medium text-card-foreground">
                    {item.title}
                  </p>
                  <p className="mt-1 wrap-break-word text-xs leading-5 text-muted-foreground">
                    {item.description || "Workload information unavailable"}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="btn-surface h-10 shrink-0 cursor-pointer"
              >
                <Link href={`/deployments/${encodeURIComponent(item.id)}`}>
                  {item.action}
                </Link>
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
