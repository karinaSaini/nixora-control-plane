import { GitCompareArrows, Info } from "lucide-react";

import { Card } from "@/components/ui/card";

type ComparisonSidebarProps = {
  deploymentId: string;
  baselineId: string;
  reportStatus: string;
};

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-1.5 border-b border-border py-3 last:border-0 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] sm:items-start sm:gap-3">
      <span className="text-xs font-medium text-muted-foreground sm:text-sm">
        {label}
      </span>

      <span className="min-w-0 break-all text-left font-mono text-xs leading-relaxed text-foreground sm:text-right">
        {value}
      </span>
    </div>
  );
}

export function ComparisonSidebar({
  deploymentId,
  baselineId,
  reportStatus,
}: ComparisonSidebarProps) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <Card className="min-w-0 gap-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5">
        <div className="mb-3 flex min-w-0 items-center gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
            <GitCompareArrows className="size-4 text-muted-foreground" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold leading-5 text-foreground">
              Comparison
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Deployment comparison details
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <DetailRow
            label="Baseline"
            value={`${baselineId} · bnd_0049 · 3c7a1e0`}
          />

          <DetailRow
            label="This deployment"
            value={`${deploymentId} · bnd_0051 · e41b9d2`}
          />

          <DetailRow label="Compared" value="Nov 2, 09:34 UTC" />

          <DetailRow label="Report status" value={reportStatus} />

          <DetailRow
            label="Versions"
            value="release-diff-v1 · release-manifest-v1 · lockfile-normalizer-v1 · schema 1"
          />
        </div>
      </Card>

      <Card className="min-w-0 gap-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5">
        <div className="mb-3 flex min-w-0 items-center gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
            <Info className="size-4 text-muted-foreground" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold leading-5 text-foreground">
              What this shows
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Understanding the comparison report
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          A deterministic comparison of manifests and measurements. It isn’t a
          security check, and it doesn’t show that a change caused a performance
          or security effect. Paths only: never file contents or hashes;
          sensitive path segments show as [sensitive].
        </p>
      </Card>
    </div>
  );
}
