import { Package } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type {
  DependencyChange,
  ReleaseDiffReport,
} from "@/lib/api/deployment-steps";

type DependenciesSectionProps = {
  dependencies: ReleaseDiffReport["dependencies"];
};

const categories = [
  { key: "added", label: "Added" },
  { key: "removed", label: "Removed" },
  { key: "upgraded", label: "Upgraded" },
  { key: "downgraded", label: "Downgraded" },
  { key: "changed", label: "Changed" },
] as const;

type DependencyStatus = (typeof categories)[number]["label"];

type DependencyRowData = {
  status: DependencyStatus;
  dependency: DependencyChange;
};

function DependencyCounts({
  dependencies,
}: {
  dependencies: ReleaseDiffReport["dependencies"];
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {categories.map(({ key, label }) => (
        <div
          key={key}
          className="min-w-0 rounded-lg border border-border bg-background px-3 py-3 sm:px-3.5"
        >
          <p className="text-xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
            {dependencies[key].count}
          </p>

          <p className="mt-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

function getVersionLabel(dependency: DependencyChange) {
  if (dependency.from_versions && dependency.to_versions) {
    return `${dependency.from_versions.join(", ")} → ${dependency.to_versions.join(", ")}`;
  }

  return dependency.versions?.join(", ") ?? "Version unavailable";
}

function DependencyRow({
  dependency,
  status,
  isLast,
}: {
  dependency: DependencyChange;
  status: DependencyStatus;
  isLast: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4 ${
        !isLast ? "border-b border-border" : ""
      }`}
    >
      <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <span className="w-fit shrink-0 text-[11px] font-medium text-muted-foreground sm:w-17">
          {status}
        </span>

        <span className="min-w-0 break-all font-mono text-xs leading-relaxed text-foreground">
          {dependency.name}
        </span>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
        <span className="wrap-break-word font-mono text-[11px] leading-relaxed text-muted-foreground">
          {getVersionLabel(dependency)}
        </span>

        <Badge
          variant="secondary"
          className="h-5 rounded-md border border-border bg-muted px-1.5 text-[10px] font-normal text-muted-foreground"
        >
          {dependency.direct ? "direct" : "indirect"}
        </Badge>
      </div>
    </div>
  );
}

export function DependenciesSection({
  dependencies,
}: DependenciesSectionProps) {
  const isUnavailable = dependencies.status !== "ready";

  const rows: DependencyRowData[] = categories.flatMap(({ key, label }) =>
    dependencies[key].items.map((dependency) => ({
      status: label,
      dependency,
    })),
  );

  const isTruncated = categories.some(({ key }) => dependencies[key].truncated);

  const baselineLockfile = dependencies.baseline_lockfile;
  const targetLockfile = dependencies.target_lockfile;

  const lockfileLabel =
    baselineLockfile || targetLockfile
      ? `${baselineLockfile ?? "—"} → ${targetLockfile ?? "—"}`
      : (dependencies.parser_version ?? "lockfile-normalizer-v1");

  return (
    <Card className="min-w-0 gap-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5">
      <div className="mb-5 flex min-w-0 items-start gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
          <Package className="size-4 text-muted-foreground" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold leading-5 text-foreground">
            Dependencies
          </h2>

          <p className="mt-1 wrap-break-word font-mono text-[11px] leading-relaxed text-muted-foreground">
            {lockfileLabel} ·{" "}
            {dependencies.parser_version ?? "lockfile-normalizer-v1"}
          </p>
        </div>
      </div>

      {isUnavailable ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 sm:p-5">
          <p className="text-xs font-medium text-foreground">
            Dependencies · not compared
          </p>

          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            {dependencies.reason === "no_baseline"
              ? "No baseline is available for this deployment, so dependency changes cannot be compared."
              : dependencies.reason === "unsupported_or_malformed_lockfile"
                ? "The dependency comparison is unavailable because the required lockfile could not be parsed or validated."
                : "The dependency comparison is unavailable because one of the required source manifests could not be completed."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <DependencyCounts dependencies={dependencies} />

          <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-background">
            {rows.length > 0 ? (
              rows.map((row, index) => (
                <DependencyRow
                  key={`${row.status}-${row.dependency.name}-${index}`}
                  dependency={row.dependency}
                  status={row.status}
                  isLast={index === rows.length - 1}
                />
              ))
            ) : (
              <p className="px-3.5 py-4 text-xs text-muted-foreground">
                No dependency changes detected.
              </p>
            )}

            {isTruncated && (
              <div className="border-t border-border px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground">
                Some dependency lists are limited. Counts represent the complete
                comparison; only the available items are displayed.
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
