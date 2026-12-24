"use client";

import {
  ArrowLeft,
  CheckCircle2,
  GitCompareArrows,
  Info,
  AlertTriangle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ReleaseDiffReport } from "@/lib/api/deployment-steps";

type ReleaseChangesHeaderProps = {
  report: ReleaseDiffReport;
  onBack: () => void;
};

export function ReleaseChangesHeader({
  report,
  onBack,
}: ReleaseChangesHeaderProps) {
  const isNoBaseline = report.status === "no_baseline";
  const isPartial = report.status === "partial";

  const comparisonLabel = isNoBaseline
    ? "No baseline"
    : isPartial
      ? "Partial comparison"
      : "Compared";

  const description = isNoBaseline
    ? "No previous successful active deployment was available for comparison"
    : `Deployment ${report.target.deployment_id} compared with ${report.baseline?.deployment_id}`;

  return (
    <header className="flex flex-col gap-5 pb-5 sm:gap-6 sm:pb-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 space-y-4">
        <div className="space-y-2">
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Release changes
          </h1>

          <p className="max-w-2xl wrap-break-word text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="inline-flex items-center gap-1.5 border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
          >
            <CheckCircle2 className="size-3.5 shrink-0" />
            Report available
          </Badge>

          <Badge
            variant="outline"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium ${
              isNoBaseline
                ? "border-border bg-muted text-muted-foreground"
                : isPartial
                  ? "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400"
            }`}
          >
            {isNoBaseline ? (
              <Info className="size-3.5 shrink-0" />
            ) : isPartial ? (
              <AlertTriangle className="size-3.5 shrink-0" />
            ) : (
              <GitCompareArrows className="size-3.5 shrink-0" />
            )}

            {comparisonLabel}
          </Badge>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onBack}
        className="btn-surface h-10 w-full shrink-0 cursor-pointer gap-2 sm:w-fit lg:self-center"
      >
        <ArrowLeft className="size-4 shrink-0" />
        Back to deployment
      </Button>
    </header>
  );
}
