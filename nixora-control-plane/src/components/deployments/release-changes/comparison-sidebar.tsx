import { GitCompareArrows, Info } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { ReleaseDiffReport } from "@/lib/api/deployment-steps";

type ComparisonSidebarProps = {
  report: ReleaseDiffReport;
  reportStatus: string;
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

function formatSourceDetails(
  sourceId: string | null,
  fingerprint: string | null,
) {
  const details = [sourceId, fingerprint].filter(Boolean);

  return details.length > 0 ? details.join(" · ") : "Not available";
}

export function ComparisonSidebar({
  report,
  reportStatus,
  comparedAt,
}: ComparisonSidebarProps) {
  const baseline = report.baseline;
  const target = report.target;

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
            value={baseline ? baseline.deployment_id : "No baseline available"}
          />

          {baseline && (
            <DetailRow
              label="Baseline source"
              value={formatSourceDetails(
                baseline.source_id,
                baseline.source_fingerprint,
              )}
            />
          )}

          <DetailRow label="This deployment" value={target.deployment_id} />

          <DetailRow
            label="Target source"
            value={formatSourceDetails(
              target.source_id,
              target.source_fingerprint,
            )}
          />

          <DetailRow label="Compared" value={formatDate(comparedAt)} />

          <DetailRow label="Report status" value={reportStatus} />

          <DetailRow
            label="Versions"
            value={`${report.diff_version} · ${report.manifest_version} · ${report.dependency_parser_version} · schema ${report.schema_version}`}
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
          A deterministic comparison of manifests and measurements. It isn&apos;t a
          security check, and it doesn&apos;t show that a change caused a performance
          or security effect. Paths only: never file contents or hashes;
          sensitive path segments show as [sensitive].
        </p>
      </Card>
    </div>
  );
}
