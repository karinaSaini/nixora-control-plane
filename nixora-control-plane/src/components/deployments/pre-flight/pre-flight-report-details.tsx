"use client";

import { useState } from "react";
import { ChevronDown, RefreshCw } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import type { PreflightReportData } from "./pre-flight-types";

type Props = {
  report: PreflightReportData;
  onCreateDeployment: () => void;
  onChangeSource: () => void;
  onCancel: () => void;
  onRefresh?: () => void;
};

export function PreflightReportDetails({
  report,
  onCreateDeployment,
  onChangeSource,
  onCancel,
  onRefresh,
}: Props) {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  const isRunning = report.status === "running";

  return (
    <div
      data-onboarding="preflight-details"
      className="w-full min-w-0 space-y-3 sm:space-y-4"
    >
      {/* Report for */}
      <Card className="w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-none">
        <div className="px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">Report for</h2>
        </div>

        <CardContent className="space-y-4 p-4">
          <div className="space-y-3">
            <DetailRow label="Workload" value={report.workload} />
            <DetailRow label="Environment" value={report.environment} />
            <DetailRow label="Source" value={report.source} />
            <DetailRow label="Config revision" value={report.configRevision} />
            <DetailRow label="Options" value={report.options} />
            <DetailRow label="Checked" value={report.details.checkedAt} />
          </div>

          {/* Technical details */}
          <div className=" pt-1">
            <button
              type="button"
              onClick={() => setShowTechnicalDetails((current) => !current)}
              aria-expanded={showTechnicalDetails}
              className="flex min-h-9 w-full items-center justify-between gap-3 py-2 text-left text-xs font-medium text-[#B4A0FF] in-[.light]:text-[#6D28D9] transition-colors cursor-pointer"
            >
              <span>Technical details</span>

              <ChevronDown
                className={`size-4 shrink-0 transition-transform duration-200 ${
                  showTechnicalDetails ? "rotate-180" : ""
                }`}
              />
            </button>

            {showTechnicalDetails && (
              <div className="space-y-3 pt-3">
                <DetailRow
                  label="Report ID"
                  value={report.details.reportId}
                  mono
                />
                <DetailRow
                  label="Ruleset"
                  value={report.details.ruleset}
                  mono
                />
                <DetailRow
                  label="Source fingerprint"
                  value={report.details.sourceFingerprint}
                  mono
                />
                <DetailRow label="Schema" value={report.details.schema} mono />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card className="w-full min-w-0 rounded-xl border border-border bg-card shadow-none">
        <CardContent className="space-y-2 p-4">
          {/* Running */}
          {report.status === "running" && (
            <>
              <button
                type="button"
                disabled
                className="flex min-h-9 w-full cursor-not-allowed items-center justify-center rounded-md bg-muted px-4 py-2 text-xs font-medium text-muted-foreground opacity-40 btn-primary "
              >
                Create deployment
              </button>

              <button
                type="button"
                onClick={onChangeSource}
                className="flex min-h-9 w-full items-center justify-center  px-4 py-2 text-xs font-medium btn-surface cursor-pointer"
              >
                Change source or options
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex min-h-9 w-full items-center justify-center rounded-md px-4 py-2 text-xs text-muted-foreground transition-colors  hover:text-foreground cursor-pointer"
              >
                Not now
              </button>
            </>
          )}

          {/* Ready */}
          {report.status === "ready" && (
            <>
              <button
                type="button"
                onClick={onCreateDeployment}
                className="flex min-h-9 w-full items-center justify-center px-4 py-2 text-xs font-medium btn-primary cursor-pointer "
              >
                Create deployment
              </button>

              <button
                type="button"
                onClick={onChangeSource}
                className="flex min-h-9 w-full items-center justify-center px-4 py-2 text-xs font-medium btn-surface cursor-pointer"
              >
                Change source or options
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex min-h-9 w-full items-center justify-center rounded-md px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                Not now
              </button>
            </>
          )}

          {/* Warnings */}
          {report.status === "warnings" && (
            <>
              <button
                type="button"
                onClick={onCreateDeployment}
                className="flex min-h-9 w-full items-center justify-center  px-4 py-2 text-xs font-medium btn-primary cursor-pointer"
              >
                Create deployment
              </button>

              <button
                type="button"
                onClick={onChangeSource}
                className="flex min-h-9 w-full items-center justify-center  px-4 py-2 text-xs font-medium btn-surface cursor-pointer"
              >
                Change source or options
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex min-h-9 w-full items-center justify-center rounded-md px-4 py-2 text-xs text-muted-foreground transition-colors  hover:text-foreground cursor-pointer"
              >
                Not now
              </button>
            </>
          )}

          {/* Blocking */}
          {report.status === "blocking" && (
            <>
              <button
                type="button"
                onClick={onChangeSource}
                className="flex min-h-9 w-full items-center justify-center px-4 py-2 text-xs font-medium btn-primary cursor-pointer"
              >
                Change source or options
              </button>

              <button
                type="button"
                disabled
                className="flex min-h-9 w-full cursor-not-allowed items-center justify-center rounded-md bg-muted px-4 py-2 text-xs font-medium text-muted-foreground opacity-40"
              >
                Create deployment
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex min-h-9 w-full items-center justify-center rounded-md px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                Not now
              </button>
            </>
          )}

          {/* Stale */}
          {report.status === "stale" && (
            <>
              <button
                type="button"
                onClick={onRefresh}
                className="flex min-h-9 w-full items-center justify-center gap-1  px-4 py-2 text-xs font-medium btn-primary cursor-pointer"
              >
                <RefreshCw className="size-3.5" />
                Refresh report
              </button>

              <button
                type="button"
                disabled
                className="flex min-h-9 w-full cursor-not-allowed items-center justify-center rounded-md bg-muted px-4 py-2 text-xs font-medium text-muted-foreground opacity-40"
              >
                Create deployment
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex min-h-9 w-full items-center justify-center rounded-md px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                Not now
              </button>
            </>
          )}

          {/* Expired */}
          {report.status === "expired" && (
            <>
              <button
                type="button"
                onClick={onRefresh}
                className="flex min-h-9 w-full items-center justify-center gap-2 px-4 py-2 text-xs font-medium btn-primary cursor-pointer"
              >
                <RefreshCw className="size-3.5" />
                Refresh report
              </button>

              <button
                type="button"
                disabled
                className="flex min-h-9 w-full cursor-not-allowed items-center justify-center rounded-md bg-muted px-4 py-2 text-xs font-medium text-muted-foreground opacity-40"
              >
                Create deployment
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex min-h-9 w-full items-center justify-center rounded-md px-4 py-2 text-xs text-muted-foreground transition-colors  hover:text-foreground cursor-pointer"
              >
                Not now
              </button>
            </>
          )}

          {/* Failed */}
          {report.status === "failed" && (
            <>
              <button
                type="button"
                onClick={onChangeSource}
                className="flex min-h-9 w-full items-center justify-center rounded-md bg-foreground px-4 py-2 text-xs font-medium btn-primary cursor-pointer"
              >
                Change source or options
              </button>

              <button
                type="button"
                disabled
                className="flex min-h-9 w-full cursor-not-allowed items-center justify-center rounded-md bg-muted px-4 py-2 text-xs font-medium text-muted-foreground opacity-40"
              >
                Create deployment
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex min-h-9 w-full items-center justify-center rounded-md px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                Not now
              </button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <span className="shrink-0 text-xs text-muted-foreground">{label}</span>

      <span
        className={`min-w-0 break-all text-left text-xs text-foreground sm:text-right ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}
