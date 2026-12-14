import { Package } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type DependenciesSectionProps = {
  isPartialLockfile: boolean;
};

const dependencies = [
  {
    status: "Added",
    name: "@astrojs/sitemap",
    version: "3.2.1",
    type: "direct",
  },
  {
    status: "Removed",
    name: "moment",
    version: "2.29.4",
    type: "direct",
  },
  {
    status: "Upgraded",
    name: "astro",
    version: "4.15.2 → 4.16.1",
    type: "direct",
  },
  {
    status: "Upgraded",
    name: "vite",
    version: "5.4.2 → 5.4.8",
    type: "indirect",
  },
];

const dependencyCounts = [
  ["1", "Added"],
  ["1", "Removed"],
  ["2", "Upgraded"],
  ["0", "Downgraded"],
  ["0", "Changed"],
];

function DependencyCounts() {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {dependencyCounts.map(([count, label]) => (
        <div
          key={label}
          className="min-w-0 rounded-lg border border-border bg-background px-3 py-3 sm:px-3.5"
        >
          <p className="text-xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
            {count}
          </p>

          <p className="mt-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

function DependencyRow({
  dependency,
  isLast,
}: {
  dependency: (typeof dependencies)[number];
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
          {dependency.status}
        </span>

        <span className="min-w-0 break-all font-mono text-xs leading-relaxed text-foreground">
          {dependency.name}
        </span>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
        <span className="wrap-break-word font-mono text-[11px] leading-relaxed text-muted-foreground">
          {dependency.version}
        </span>

        <Badge
          variant="secondary"
          className="h-5 rounded-md border border-border bg-muted px-1.5 text-[10px] font-normal text-muted-foreground"
        >
          {dependency.type}
        </Badge>
      </div>
    </div>
  );
}

export function DependenciesSection({
  isPartialLockfile,
}: DependenciesSectionProps) {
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
            {isPartialLockfile
              ? "lockfile-normalizer-v1"
              : "pnpm-lock.yaml → pnpm-lock.yaml · lockfile-normalizer-v1"}
          </p>
        </div>
      </div>

      {isPartialLockfile ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 sm:p-5">
          <p className="text-xs font-medium text-foreground">
            Dependencies · not compared
          </p>

          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            This source has two lockfiles (package-lock.json and
            pnpm-lock.yaml), so dependencies weren’t compared. Nixora doesn’t
            guess which one applies.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <DependencyCounts />

          <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-background">
            {dependencies.map((dependency, index) => (
              <DependencyRow
                key={dependency.name}
                dependency={dependency}
                isLast={index === dependencies.length - 1}
              />
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
