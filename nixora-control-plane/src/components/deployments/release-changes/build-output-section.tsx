import { Layers3, ArrowRight } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ReleaseDiffReport } from "@/lib/api/deployment-steps";

type BuildOutputSectionProps = {
  artifacts: ReleaseDiffReport["artifacts"];
};

function formatBytes(bytes: number): string {
  const absBytes = Math.abs(bytes);

  if (absBytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  if (absBytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${bytes} B`;
}

function formatDelta(bytes: number, suffix = ""): string {
  if (bytes === 0) return `No change${suffix}`;

  const sign = bytes > 0 ? "+" : "−";
  return `${sign}${formatBytes(Math.abs(bytes))}${suffix}`;
}

function MetricCard({
  label,
  value,
  change,
}: {
  label: string;
  value: React.ReactNode;
  change: string;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-background p-3.5 sm:p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>

      <p className="mt-2 wrap-break-word text-lg font-semibold leading-snug tracking-tight text-foreground tabular-nums sm:text-xl">
        {value}
      </p>

      <p className="mt-1.5 text-xs text-muted-foreground">{change}</p>
    </div>
  );
}

function getStatusStyles(delta: number) {
  if (delta > 0) {
    return {
      dot: "bg-emerald-500",
      text: "text-emerald-600 dark:text-emerald-400",
      label: "Added",
    };
  }

  if (delta < 0) {
    return {
      dot: "bg-red-500",
      text: "text-red-600 dark:text-red-400",
      label: "Removed",
    };
  }

  return {
    dot: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-400",
    label: "Changed",
  };
}

export function BuildOutputSection({ artifacts }: BuildOutputSectionProps) {
  const isUnavailable = artifacts.status !== "ready";

  const fileCount = artifacts.file_count;
  const totalBytes = artifacts.total_bytes;
  const largestFileDeltas = artifacts.largest_file_deltas;

  const sizeChanges = largestFileDeltas?.items ?? [];

  return (
    <Card className="min-w-0 gap-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5">
      <div className="mb-5 flex min-w-0 items-start gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
          <Layers3 className="size-4 text-muted-foreground" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold leading-5 text-foreground">
            Build output
          </h2>

          <p className="mt-1 wrap-break-word font-mono text-[11px] leading-relaxed text-muted-foreground">
            deployable artifact · uncompressed
          </p>
        </div>
      </div>

      {isUnavailable ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 sm:p-5">
          <p className="text-xs font-medium text-foreground">
            Build output · not compared
          </p>

          <p className="mt-1.5 max-w-2xl wrap-break-word text-xs leading-relaxed text-muted-foreground">
            {artifacts.reason === "no_baseline"
              ? "No baseline is available for this deployment, so artifact size and file count cannot be compared."
              : "The artifact comparison is unavailable because one of the required artifact manifests could not be completed."}
          </p>
        </div>
      ) : fileCount && totalBytes ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <MetricCard
              label="Files"
              value={
                <span className="inline-flex items-center gap-1.5">
                  {fileCount.baseline}
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  {fileCount.target}
                </span>
              }
              change={formatDelta(fileCount.delta, " files")}
            />

            <MetricCard
              label="Total size"
              value={
                <span className="inline-flex items-center gap-1.5">
                  {formatBytes(totalBytes.baseline)}
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  {formatBytes(totalBytes.target)}
                </span>
              }
              change={formatDelta(totalBytes.delta)}
            />
          </div>

          <div className="min-w-0 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Largest size changes
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Files with the largest artifact size differences.
              </p>
            </div>

            <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-background">
              {sizeChanges.length > 0 ? (
                sizeChanges.map((item, index) => {
                  const status = getStatusStyles(item.delta_bytes);

                  return (
                    <div
                      key={`${item.path}-${index}`}
                      className={`flex min-w-0 flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4 ${
                        index !== sizeChanges.length - 1
                          ? "border-b border-border"
                          : ""
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`size-2 shrink-0 rounded-full ${status.dot}`}
                        />

                        <span className="min-w-0 break-all font-mono text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                          {item.path}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 pl-4 sm:pl-0">
                        <Badge
                          variant="secondary"
                          className={`h-5 rounded-md border border-border bg-muted px-1.5 text-[10px] font-medium ${status.text}`}
                        >
                          {status.label}
                        </Badge>

                        <span
                          className={`min-w-14.5 text-right font-mono text-xs font-medium tabular-nums ${status.text}`}
                        >
                          {formatDelta(item.delta_bytes)}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="px-3.5 py-4 text-xs text-muted-foreground">
                  No artifact size changes detected.
                </p>
              )}

              {largestFileDeltas?.truncated && (
                <div className="border-t border-border px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground">
                  Showing {largestFileDeltas.items.length} of{" "}
                  {largestFileDeltas.count} file changes.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
