"use client";

import { ArrowRight, GitCompareArrows } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type DeploymentReleaseChangesProps = {
  onViewChanges?: () => void;
};

export function DeploymentReleaseChanges({
  onViewChanges,
}: DeploymentReleaseChangesProps) {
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
          </div>

          <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium text-[#0062D1] dark:text-[#52A8FF]">
            <GitCompareArrows className="size-3.5 shrink-0" />
            <span>Compared</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="min-w-0 space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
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

          <div className="col-span-2 min-w-0 space-y-1  pt-3 sm:col-span-1  sm:pl-4 sm:pt-0">
            <p className="text-lg font-semibold tabular-nums text-card-foreground">
              +212 KB
            </p>

            <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
              Build output
            </p>
          </div>
        </div>

        {/* Comparison Details */}
        <div className="flex min-w-0 flex-col gap-3  pt-3 sm:flex-row sm:items-center sm:justify-between">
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
      </CardContent>
    </Card>
  );
}
