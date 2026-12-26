import { Card, CardContent } from "@/components/ui/card";

type DeploymentSnapshotProps = {
  workloadName?: string;
  workloadId?: string;
  sourceType?: "bundle" | "github";
  sourceName?: string;
  sourceReference?: string;
  target?: string;
  environment?: string;
  configRevision?: string;
  requestedBy?: string;
  requestedAt?: string;
  providerProduct?: string;
  planVersion?: string;
  pinnedCommit?: string;
  sourceRef?: string;
  sourcePath?: string;
  region?: string;
};

type SnapshotRow = {
  label: string;
  value: string;
  mono?: boolean;
};

export function DeploymentSnapshot({
  workloadName,
  workloadId,
  sourceType,
  sourceName,
  sourceReference,
  target,
  environment,
  configRevision,
  requestedBy,
  requestedAt,
  providerProduct,
  planVersion,
  pinnedCommit,
  sourceRef,
  sourcePath,
  region,
}: DeploymentSnapshotProps) {
  const sourceTypeLabel =
    sourceType === "github"
      ? "GitHub"
      : sourceType === "bundle"
        ? "Bundle"
        : undefined;

  const sourceNameLabel =
    sourceType === "bundle"
      ? "Source Bundle ID"
      : sourceType === "github"
        ? "Repository / source ID"
        : "Source";

  const sourceReferenceLabel =
    sourceType === "bundle"
      ? "Source Fingerprint"
      : sourceType === "github"
        ? "Commit / source reference"
        : "Source reference";

  const rows: SnapshotRow[] = [
    ...(workloadName ? [{ label: "Workload", value: workloadName }] : []),
    ...(workloadId
      ? [{ label: "Workload ID", value: workloadId, mono: true }]
      : []),
    ...(environment ? [{ label: "Environment", value: environment }] : []),
    ...(providerProduct
      ? [{ label: "Provider / product", value: providerProduct }]
      : []),
    ...(target ? [{ label: "Target", value: target }] : []),
    ...(region ? [{ label: "Region", value: region }] : []),
    ...(sourceTypeLabel
      ? [{ label: "Source Type", value: sourceTypeLabel }]
      : []),
    ...(sourceName
      ? [{ label: sourceNameLabel, value: sourceName, mono: true }]
      : []),
    ...(sourceReference
      ? [{ label: sourceReferenceLabel, value: sourceReference, mono: true }]
      : []),
    ...(sourcePath
      ? [{ label: "Source Path", value: sourcePath, mono: true }]
      : []),
    ...(pinnedCommit
      ? [{ label: "Pinned commit", value: pinnedCommit, mono: true }]
      : []),
    ...(sourceRef
      ? [{ label: "Source reference", value: sourceRef, mono: true }]
      : []),
    ...(configRevision
      ? [{ label: "Config revision", value: configRevision }]
      : []),
    ...(planVersion ? [{ label: "Plan version", value: planVersion }] : []),
    ...(requestedBy || requestedAt
      ? [
          {
            label: "Requested",
            value: [requestedBy, requestedAt].filter(Boolean).join(" · "),
          },
        ]
      : []),
  ];

  return (
    <Card className="w-full min-w-0 overflow-hidden border border-border bg-card shadow-none">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              Deployment snapshot
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Configuration and source details for this deployment
            </p>
          </div>
        </div>

        {rows.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {rows.map((row) => (
              <div
                key={row.label}
                className={`flex min-h-[88px] min-w-0 flex-col justify-center rounded-xl border border-border/70 bg-muted/15 px-4 py-3.5 transition-colors hover:bg-muted/30 ${
                  row.label === "Source Bundle ID" ||
                  row.label === "Source Fingerprint" ||
                  row.label === "Repository / source ID" ||
                  row.label === "Commit / source reference"
                    ? "sm:col-span-2"
                    : ""
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {row.label}
                </p>
                <p
                  className={`mt-2 min-w-0 break-all text-sm font-medium leading-6 text-card-foreground ${
                    row.mono ? "font-mono text-xs" : ""
                  }`}
                >
                  {row.value}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-4 text-xs text-muted-foreground">
            Deployment snapshot information is not available.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
