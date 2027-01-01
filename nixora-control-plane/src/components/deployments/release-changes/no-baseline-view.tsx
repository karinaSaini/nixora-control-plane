import { ArrowRight, GitCompareArrows, Info } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { ReleaseDiffReport } from "@/lib/api/deployment-steps";

type NoBaselineViewProps = {
  report: ReleaseDiffReport;
  comparedAt: string | null;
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

function formatDate(value: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return `${date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  })} UTC`;
}

export function NoBaselineView({ report, comparedAt }: NoBaselineViewProps) {
  const target = report.target;

  const versions = `${report.diff_version} · ${report.manifest_version} · ${report.dependency_parser_version} · schema ${report.schema_version}`;

  return (
    <Card className="min-w-0 gap-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5">
      <div className="mb-5 flex min-w-0 items-center gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
          <GitCompareArrows className="size-4 text-muted-foreground" />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold leading-5 text-foreground">
            No baseline available
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            No previous successful active deployment was available for
            comparison
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 rounded-lg border border-border bg-background p-3.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-4 sm:p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
            BASELINE
          </p>

          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            None · no active successful deployment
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
            {target.deployment_id}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs leading-relaxed text-muted-foreground">
        <span>Compared {formatDate(comparedAt)}</span>
        <span aria-hidden="true">·</span>
        <span>Read-only comparison</span>
        <span aria-hidden="true">·</span>
        <span>Doesn&apos;t block publishing</span>
      </div>

      <div className="mt-4 flex min-w-0 items-start gap-3 rounded-lg border border-border bg-muted/30 p-3.5 sm:p-4">
        <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

        <p className="min-w-0 text-xs leading-relaxed text-muted-foreground">
          A deterministic comparison of manifests and measurements. It isn&apos;t a
          security check, and it doesn&apos;t show that a change caused a performance
          or security effect.
        </p>
      </div>

      <details open className="group mt-5 pt-4">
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
          <DetailRow label="Baseline" value="None" />

          <DetailRow label="This deployment" value={target.deployment_id} />

          <DetailRow label="Compared" value={formatDate(comparedAt)} />

          <DetailRow label="Report status" value={report.status} />

          <DetailRow label="Versions" value={versions} />
        </div>
      </details>
    </Card>
  );
}
