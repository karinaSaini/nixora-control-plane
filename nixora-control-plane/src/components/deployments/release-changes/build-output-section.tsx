import { Layers3, ArrowRight } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type BuildOutputSectionProps = {
  isPartialArtifact: boolean;
  baselineId: string;
};

const sizeChanges = [
  { file: "dist/_astro/pricing.Bx2f.js", size: "+96 KB", status: "added" },
  { file: "dist/og/pricing.png", size: "+74 KB", status: "added" },
  { file: "dist/_astro/index.Ck1a.js", size: "+31 KB", status: "changed" },
  {
    file: "dist/_astro/OldBanner.D9e0.js",
    size: "−18 KB",
    status: "removed",
  },
];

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

function getStatusStyles(status: string) {
  switch (status) {
    case "added":
      return {
        dot: "bg-emerald-500",
        text: "text-emerald-600 dark:text-emerald-400",
        label: "Added",
      };

    case "removed":
      return {
        dot: "bg-red-500",
        text: "text-red-600 dark:text-red-400",
        label: "Removed",
      };

    default:
      return {
        dot: "bg-amber-500",
        text: "text-amber-600 dark:text-amber-400",
        label: "Changed",
      };
  }
}

export function BuildOutputSection({
  isPartialArtifact,
  baselineId,
}: BuildOutputSectionProps) {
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

      {isPartialArtifact ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 sm:p-5">
          <p className="text-xs font-medium text-foreground">
            Build output · not compared
          </p>

          <p className="mt-1.5 max-w-2xl wrap-break-word text-xs leading-relaxed text-muted-foreground">
            The baseline {baselineId} has no retained artifact manifest, so file
            count and size can’t be compared.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <MetricCard
              label="Files"
              value={
                <span className="inline-flex items-center gap-1.5">
                  142
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  145
                </span>
              }
              change="+3 files"
            />

            <MetricCard
              label="Total size"
              value={
                <span className="inline-flex items-center gap-1.5">
                  18.4 MB
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  18.6 MB
                </span>
              }
              change="+212 KB"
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
              {sizeChanges.map((item, index) => {
                const status = getStatusStyles(item.status);

                return (
                  <div
                    key={item.file}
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
                        {item.file}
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
                        {item.size}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
