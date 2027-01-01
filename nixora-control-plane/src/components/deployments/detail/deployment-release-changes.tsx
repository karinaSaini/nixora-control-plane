"use client";

import {
  ArrowRight,
  GitCompareArrows,
  CircleDashed,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ReleaseDiffReport } from "@/lib/api/deployment-steps";

type DeploymentReleaseChangesProps = {
  comparisonStatus:
    | "compared"
    | "partial"
    | "no_baseline"
    | "comparing"
    | "waiting"
    | "failed"
    | "error";
  report?: ReleaseDiffReport | null;
  comparedAt?: string | null;
  errorMessage?: string | null;
  onViewChanges?: () => void;
  onRetry?: () => void;
};

function formatBytes(value: number) {
  const absValue = Math.abs(value);

  if (absValue >= 1024 * 1024) {
    return `${(absValue / (1024 * 1024)).toFixed(1)} MB`;
  }

  if (absValue >= 1024) {
    return `${(absValue / 1024).toFixed(1)} KB`;
  }

  return `${absValue} B`;
}

function formatBytesDelta(value: number) {
  if (value === 0) return "0 B";

  return `${value > 0 ? "+" : "−"}${formatBytes(value)}`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return `${date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  })} UTC`;
}

export function DeploymentReleaseChanges({
  comparisonStatus,
  report,
  comparedAt,
  errorMessage,
  onViewChanges,
  onRetry,
}: DeploymentReleaseChangesProps) {
  const status = report
    ? report.status === "ready"
      ? "compared"
      : report.status
    : comparisonStatus;

  const isCompared = status === "compared";
  const isPartial = status === "partial";
  const isNoBaseline = status === "no_baseline";
  const isComparing = status === "comparing";
  const isWaiting = status === "waiting";
  const isFailed = status === "failed";
  const isError = status === "error";

  const showMetrics = Boolean(report && (isCompared || isPartial));

  const filesChanged = report
    ? report.source_files.added.count +
      report.source_files.removed.count +
      report.source_files.changed.count
    : null;

  const packagesChanged = report
    ? report.dependencies.added.count +
      report.dependencies.removed.count +
      report.dependencies.upgraded.count +
      report.dependencies.downgraded.count +
      report.dependencies.changed.count
    : null;

  const artifactDelta =
    report?.artifacts.status === "ready"
      ? report.artifacts.total_bytes?.delta
      : undefined;

  const baselineId = report?.baseline?.deployment_id;
  const targetId = report?.target.deployment_id;

  return (
    <Card className="w-full min-w-0 gap-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-none">
      <CardHeader className="space-y-0 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex min-w-0 items-center gap-2">
              <GitCompareArrows className="size-4 shrink-0 text-foreground" />

              <CardTitle className="text-sm font-semibold">
                Release changes
              </CardTitle>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {baselineId
                ? `Compared with deployment ${baselineId} · ${report?.diff_version ?? "release-diff-v1"}`
                : "Comparison with the previous active deployment"}
            </p>

            {isNoBaseline && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                No previous successful active deployment was available for
                comparison. Publishing isn&apos;t affected.
              </p>
            )}
          </div>

          {isNoBaseline ? (
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium text-muted-foreground">
              <CircleDashed className="size-3.5 shrink-0" />
              <span>No baseline</span>
            </div>
          ) : isPartial ? (
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium text-[#B7791F] dark:text-[#E5AD50]">
              <AlertTriangle className="size-4" />
              <span>Partial comparison</span>
            </div>
          ) : isComparing ? (
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium text-[#0062D1] dark:text-[#52A8FF]">
              <LoaderCircle className="size-3.5 shrink-0 animate-spin" />
              <span>Comparing</span>
            </div>
          ) : isWaiting ? (
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium text-muted-foreground">
              <CircleDashed className="size-3.5 shrink-0" />
              <span>Waiting</span>
            </div>
          ) : isFailed || isError ? (
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium text-destructive">
              <AlertTriangle className="size-3.5 shrink-0" />
              <span>{isFailed ? "Failed" : "Unavailable"}</span>
            </div>
          ) : (
            <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium text-[#0062D1] dark:text-[#52A8FF]">
              <GitCompareArrows className="size-3.5 shrink-0" />
              <span>Compared</span>
            </div>
          )}
        </div>
      </CardHeader>

      {!isNoBaseline && (
        <CardContent className="min-w-0 space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
          {showMetrics && report && (
            <>
              <div className="grid min-w-0 grid-cols-2 gap-3 rounded-lg border border-border bg-card p-3 sm:grid-cols-3 sm:gap-4 sm:p-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-lg font-semibold tabular-nums text-card-foreground">
                    {report.source_files.status === "ready"
                      ? filesChanged
                      : "—"}
                  </p>
                  <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
                    Files changed
                  </p>
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="text-lg font-semibold tabular-nums text-card-foreground">
                    {report.dependencies.status === "ready"
                      ? packagesChanged
                      : "—"}
                  </p>
                  <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
                    Packages changed
                  </p>
                </div>

                <div className="col-span-2 min-w-0 space-y-1 pt-3 sm:col-span-1 sm:pl-4 sm:pt-0">
                  <p className="text-lg font-semibold tabular-nums text-card-foreground">
                    {artifactDelta !== undefined
                      ? formatBytesDelta(artifactDelta)
                      : "—"}
                  </p>
                  <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
                    {artifactDelta !== undefined
                      ? "Build output size change"
                      : "Build output not compared"}
                  </p>
                </div>
              </div>

              {isPartial && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Some comparisons couldn&apos;t be completed. They&apos;re marked as
                  unavailable, not guessed.
                </p>
              )}

              <div className="flex min-w-0 flex-col gap-3 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
                  <span>{baselineId}</span>

                  <ArrowRight className="size-3.5 shrink-0" />

                  <span>{targetId}</span>

                  <span>· compared {formatDate(comparedAt)}</span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onViewChanges}
                  className="btn-surface h-10 w-full shrink-0 cursor-pointer gap-2 sm:w-auto"
                >
                  <span>View release changes</span>
                  <ArrowRight className="size-3.5 shrink-0" />
                </Button>
              </div>
            </>
          )}

          {isComparing && (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-foreground">
                Comparing source files, lockfile and build output with the
                previous active deployment.
              </p>

              <div className="max-w-xs space-y-3" aria-hidden="true">
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
              </div>
            </div>
          )}

          {isWaiting && (
            <p className="text-sm leading-relaxed text-foreground">
              Runs after the build and security checks, before anything is
              published.
            </p>
          )}

          {(isFailed || isError) && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {errorMessage ??
                  (isFailed
                    ? "The release comparison step failed."
                    : "The release comparison report is currently unavailable.")}
              </p>

              {onRetry && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  className="btn-surface h-10 w-full shrink-0 sm:w-auto"
                >
                  Try again
                </Button>
              )}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
