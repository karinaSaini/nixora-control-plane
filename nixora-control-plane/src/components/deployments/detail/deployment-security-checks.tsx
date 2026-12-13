"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type DeploymentStatus = "scanning" | "deploying" | "verifying" | "success";

type DeploymentSecurityChecksProps = {
  status: DeploymentStatus;
};

const scanDetails = [
  {
    label: "Scanner / allowlist",
    value: "client-bundle-secrets-v1 · allowlist-2026-11-30",
  },
  {
    label: "Policy",
    value: "block · publish",
  },
  {
    label: "Scanned",
    value: "1,284 files · 18.6 MB (37 files · 41.2 MB skipped)",
  },
  {
    label: "Duration",
    value: "3.4 s",
  },
  {
    label: "Truncated",
    value: "No",
  },
];

const metrics = [
  { value: "0", label: "High" },
  { value: "0", label: "Medium" },
  { value: "0", label: "Low" },
  { value: "1,284", label: "Files scanned" },
  { value: "37", label: "Skipped" },
];

export function DeploymentSecurityChecks({
  status,
}: DeploymentSecurityChecksProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  const isScanning = status === "scanning";

  return (
    <Card className="w-full min-w-0 gap-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-none">
      <CardHeader className="space-y-0 border-b border-border px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-foreground" />
              <CardTitle className="text-sm font-semibold">
                Security checks
              </CardTitle>
            </div>
          </div>

          <div
            className={`flex shrink-0 items-center gap-1.5 text-xs font-medium ${
              isScanning
                ? "text-[#0062D1] dark:text-[#52A8FF]"
                : "text-(--status-success)"
            }`}
          >
            {isScanning ? (
              <>
                <LoaderCircle className="size-3.5 animate-spin" />
                <span>Running</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5" />
                <span>Passed</span>
              </>
            )}
          </div>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Client-bundle secret scan · client-bundle-secrets-v1
        </p>
      </CardHeader>

      <CardContent className="min-w-0 space-y-4 p-4 sm:p-5">
        {/* Scan Status */}
        <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3 sm:items-center sm:p-4">
          {isScanning ? (
            <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin text-[#0062D1] dark:text-[#52A8FF] sm:mt-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-(--status-success) sm:mt-0" />
          )}

          <p className="min-w-0 text-xs leading-relaxed text-card-foreground">
            {isScanning
              ? "Scanning client-visible files. Publishing waits for the result."
              : "No credential patterns were found in client-visible files. A scan can’t prove a bundle is free of secrets."}
          </p>
        </div>

        {/* Scanning Activity / Metrics */}
        {isScanning ? (
          <div className="min-w-0 space-y-3 rounded-lg border border-dashed border-border bg-card p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-[#0062D1] dark:bg-[#52A8FF]" />

              <span className="text-xs font-medium text-muted-foreground">
                Scan activity
              </span>
            </div>

            <div className="space-y-2 pl-3.5">
              <div className="h-2 w-3/4 max-w-full animate-pulse rounded-full bg-muted" />
              <div className="h-2 w-1/2 max-w-full animate-pulse rounded-full bg-muted" />
              <div className="h-2 w-2/3 max-w-full animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-2 gap-3 rounded-lg border border-border bg-card p-3 sm:grid-cols-3 sm:p-4 lg:grid-cols-5">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="min-w-0 space-y-1 rounded-md bg-muted/40 p-3 sm:bg-transparent sm:p-0"
              >
                <p className="text-lg font-semibold tabular-nums text-card-foreground">
                  {metric.value}
                </p>

                <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Exception Note */}
        <p className="text-xs leading-relaxed text-muted-foreground">
          Exceptions are managed in the audited server allowlist — there’s no
          dismiss action here.
        </p>

        {/* Scan Details */}
        {!isScanning && (
          <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-card">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDetailsOpen((current) => !current)}
              aria-expanded={detailsOpen}
              className="flex h-auto min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-none px-3.5 py-3 text-left hover:bg-muted/50 sm:px-4"
            >
              <span className="text-xs font-medium text-card-foreground">
                Scan details
              </span>

              {detailsOpen ? (
                <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
              )}
            </Button>

            {detailsOpen && (
              <div className="border-t border-border px-3.5 sm:px-4">
                {scanDetails.map((item) => (
                  <div
                    key={item.label}
                    className="grid min-w-0 grid-cols-1 gap-1.5 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:items-start sm:gap-4"
                  >
                    <p className="text-xs font-medium text-muted-foreground">
                      {item.label}
                    </p>

                    <p className="min-w-0 text-xs leading-relaxed text-card-foreground wrap-anywhere sm:text-right">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
