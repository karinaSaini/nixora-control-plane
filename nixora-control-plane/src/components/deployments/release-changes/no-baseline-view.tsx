import { ArrowRight, GitCompareArrows, Info } from "lucide-react";

import { Card } from "@/components/ui/card";

type NoBaselineViewProps = {
  deploymentId: string;
};

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-1.5 border-b border-border py-3 last:border-0 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] sm:items-start sm:gap-4">
      <span className="text-xs font-medium text-muted-foreground sm:text-sm">
        {label}
      </span>

      <span className="min-w-0 break-all font-mono text-xs leading-relaxed text-foreground sm:text-right">
        {value}
      </span>
    </div>
  );
}

export function NoBaselineView({ deploymentId }: NoBaselineViewProps) {
  return (
    <Card className="min-w-0 gap-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5">
      <div className="mb-5 flex min-w-0 items-center gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
          <GitCompareArrows className="size-4 text-muted-foreground" />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold leading-5 text-foreground">
            First deployment
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            No previous deployment available for comparison
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 rounded-lg border border-border bg-background p-3.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-4 sm:p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
            BASELINE
          </p>

          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            None · no earlier active deployment
          </p>
        </div>

        <div className="flex items-center justify-center sm:justify-center">
          <ArrowRight className="size-4 text-muted-foreground" />
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
            THIS DEPLOYMENT
          </p>

          <p className="mt-1.5 break-all font-mono text-xs leading-relaxed text-foreground">
            {deploymentId} · bnd_0051 · e41b9d2
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs leading-relaxed text-muted-foreground">
        <span>Compared Nov 2, 09:34 UTC</span>
        <span aria-hidden="true">·</span>
        <span>Read-only comparison</span>
        <span aria-hidden="true">·</span>
        <span>Doesn’t block publishing</span>
      </div>

      <div className="mt-4 flex min-w-0 items-start gap-3 rounded-lg border border-border bg-muted/30 p-3.5 sm:p-4">
        <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

        <p className="min-w-0 text-xs leading-relaxed text-muted-foreground">
          A deterministic comparison of manifests and measurements. It isn’t a
          security check, and it doesn’t show that a change caused a performance
          or security effect.
        </p>
      </div>

      <details open className="group mt-5  pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md text-sm font-medium text-foreground outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden">
          <span>Comparison details</span>

          <span className="shrink-0 text-xs font-medium text-[#B4A0FF] transition-colors group-open:hidden">
            Show details
          </span>

          <span className="hidden shrink-0 text-xs font-medium text-[#B4A0FF] transition-colors group-open:inline">
            Hide details
          </span>
        </summary>

        <div className="mt-3 min-w-0">
          <DetailRow label="Baseline" value="none" />

          <DetailRow
            label="This deployment"
            value={`${deploymentId} · bnd_0051 · e41b9d2`}
          />

          <DetailRow label="Compared" value="Nov 2, 09:34 UTC" />

          <DetailRow label="Report status" value="no_baseline" />

          <DetailRow
            label="Versions"
            value="release-diff-v1 · release-manifest-v1 · lockfile-normalizer-v1 · schema 1"
          />
        </div>
      </details>
    </Card>
  );
}
