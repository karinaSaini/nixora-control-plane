"use client";

import { AlertTriangle, CheckCircle2, CircleX } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { PreflightCheckItem } from "./pre-flight-check-item";
import type { PreflightReportData } from "./pre-flight-types";

type Props = {
  report: PreflightReportData;
};

const CHECK_ORDER: Record<
  "blocking" | "warning" | "passed" | "skipped",
  number
> = {
  blocking: 0,
  warning: 1,
  passed: 2,
  skipped: 3,
};

export function PreflightReport({ report }: Props) {
  const isRunning = report.status === "running";
  const isStale = report.status === "stale";

  const passed =
    report.summary?.passed ??
    report.checks.filter((check) => check.status === "passed").length;

  const warnings =
    report.summary?.warnings ??
    report.checks.filter((check) => check.status === "warning").length;

  const blocking =
    report.summary?.blocking ??
    report.checks.filter((check) => check.status === "blocking").length;

  const sortedChecks = [...report.checks].sort(
    (a, b) => CHECK_ORDER[a.status] - CHECK_ORDER[b.status],
  );

  const summaryItems = [
    {
      label: "passed",
      count: passed,
      icon: CheckCircle2,
      color: "text-emerald-500",
    },
    {
      label: "warnings",
      count: warnings,
      icon: AlertTriangle,
      color: "text-amber-500",
    },
    {
      label: "blocking",
      count: blocking,
      icon: CircleX,
      color: "text-red-500",
    },
  ];

  const detectedItems = [
    ["Framework", report.configuration.framework],
    ["Package manager", report.configuration.packageManager],
    ["Target", report.configuration.target],
    ["Project root", report.configuration.projectRoot],
    ["Output directory", report.configuration.outputDirectory],
  ];

  return (
    <div
      className={`w-full min-w-0 space-y-4 sm:space-y-5 ${
        isStale ? "opacity-40" : ""
      }`}
    >
      {/* Summary */}
      <Card
        data-onboarding="preflight-summary"
        className="min-w-0 gap-0 border-border bg-card py-0 shadow-none"
      >
        <CardContent className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-4 px-4 py-4 sm:gap-x-10 sm:px-5 sm:py-5">
          {isRunning ? (
            <div className="flex w-full flex-wrap items-center gap-x-8 gap-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex min-w-0 flex-1 items-center gap-2"
                >
                  <Skeleton className="size-4 shrink-0 rounded-full" />
                  <Skeleton className="h-6 w-8" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          ) : (
            summaryItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex min-w-25 flex-1 items-center gap-2"
                >
                  <Icon className={`size-4 shrink-0 ${item.color}`} />

                  <span className="text-xl font-semibold tabular-nums text-foreground sm:text-2xl">
                    {item.count}
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {item.label}
                  </span>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Detected */}
      <Card
        data-onboarding="preflight-detected"
        className="min-w-0 gap-0 border-border bg-card py-0 shadow-none"
      >
        <CardHeader className="px-4 pt-4 pb-3 sm:px-5 sm:pt-5">
          <CardTitle className="text-[13px] font-semibold text-foreground">
            Detected
          </CardTitle>
        </CardHeader>

        <CardContent className="min-w-0 px-4 pb-4 sm:px-5 sm:pb-5">
          {isRunning ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(110px,22%)_minmax(0,1fr)] sm:gap-3"
                >
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-2/3 max-w-64" />
                </div>
              ))}
            </div>
          ) : (
            <div className="min-w-0">
              {detectedItems.map(([label, value]) => (
                <div
                  key={label}
                  className="grid min-w-0 grid-cols-1 gap-1.5 border-b border-border py-3 last:border-b-0 last:pb-0 sm:grid-cols-[minmax(110px,22%)_minmax(0,1fr)] sm:gap-3 sm:py-2.5"
                >
                  <span className="text-xs text-muted-foreground">{label}</span>

                  <span className="min-w-0 wrap-break-word text-xs leading-relaxed text-foreground">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Checks */}
      <Card
        data-onboarding="preflight-checks"
        className="min-w-0 gap-0 overflow-hidden border-border bg-card py-0 shadow-none"
      >
        <CardHeader className="flex flex-col gap-1.5 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5">
          <CardTitle className="text-[13px] font-semibold text-foreground">
            Checks
          </CardTitle>

          {!isRunning && (
            <span className="text-[10px] leading-relaxed text-muted-foreground">
              Warnings and blocking first
            </span>
          )}
        </CardHeader>

        <CardContent className="min-w-0 p-0">
          {isRunning ? (
            <div>
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="flex min-h-11.25 items-center gap-3 border-b border-border px-4 last:border-b-0 sm:px-5"
                >
                  <Skeleton className="size-3.5 shrink-0 rounded-full" />
                  <Skeleton className="h-3 w-1/3 max-w-48" />
                </div>
              ))}
            </div>
          ) : (
            <div className="min-w-0">
              {sortedChecks.map((check) => (
                <PreflightCheckItem key={check.id} check={check} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Limitations */}
      {report.limitations && report.limitations.length > 0 && (
        <Card className="min-w-0 gap-0 border-border bg-card py-0 shadow-none">
          <CardHeader className="px-4 pt-4 pb-2 sm:px-5 sm:pt-5">
            <CardTitle className="text-[13px] font-semibold text-foreground">
              Limitations
            </CardTitle>
          </CardHeader>

          <CardContent className="px-4 pb-4 sm:px-5 sm:pb-5">
            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-muted-foreground">
              {report.limitations.map((limitation, index) => (
                <li key={`${index}-${limitation}`}>{limitation}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
