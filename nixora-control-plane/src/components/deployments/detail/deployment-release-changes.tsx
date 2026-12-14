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

type DeploymentReleaseChangesProps = {
  comparisonStatus:
    | "compared"
    | "partial"
    | "no_baseline"
    | "comparing"
    | "waiting";
  onViewChanges?: () => void;
};

export function DeploymentReleaseChanges({
  comparisonStatus,
  onViewChanges,
}: DeploymentReleaseChangesProps) {
  const isCompared = comparisonStatus === "compared";
  const isPartial = comparisonStatus === "partial";
  const isNoBaseline = comparisonStatus === "no_baseline";
  const isComparing = comparisonStatus === "comparing";
  const isWaiting = comparisonStatus === "waiting";

  const showMetrics = isCompared || isPartial;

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
              Compared with the previous active deployment · release-diff-v1
            </p>

            {isNoBaseline && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                This is the workload’s first successful deployment, so there’s
                no earlier release to compare with. Publishing isn’t affected.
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
          {showMetrics && (
            <>
              {/* Release Metrics */}
              <div className="grid min-w-0 grid-cols-2 gap-3 rounded-lg border border-border bg-card p-3 sm:grid-cols-3 sm:gap-4 sm:p-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-lg font-semibold tabular-nums text-card-foreground">
                    11
                  </p>
                  <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
                    Files changed
                  </p>
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="text-lg font-semibold tabular-nums text-card-foreground">
                    4
                  </p>
                  <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
                    Packages changed
                  </p>
                </div>

                <div className="col-span-2 min-w-0 space-y-1 pt-3 sm:col-span-1 sm:pl-4 sm:pt-0">
                  <p className="text-lg font-semibold tabular-nums text-card-foreground">
                    {isPartial ? "—" : "+212 KB"}
                  </p>
                  <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
                    {isPartial ? "Build output not compared" : "Build output"}
                  </p>
                </div>
              </div>

              {/* Partial Comparison Notice */}
              {isPartial && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Some comparisons couldn’t be completed. They’re marked as not
                  compared, not guessed.
                </p>
              )}

              {/* Comparison Details */}
              <div className="flex min-w-0 flex-col gap-3 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
                  <span>dpl_0181</span>

                  <ArrowRight className="size-3.5 shrink-0" />

                  <span>dpl_0186</span>

                  <span>· compared Nov 2, 09:34 UTC</span>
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

          {/* Comparing State */}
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

          {/* Waiting State */}
          {isWaiting && (
            <p className="text-sm leading-relaxed text-foreground">
              Runs after the build and security checks, before anything is
              published.
            </p>
          )}
        </CardContent>
      )}
    </Card>
  );
}
