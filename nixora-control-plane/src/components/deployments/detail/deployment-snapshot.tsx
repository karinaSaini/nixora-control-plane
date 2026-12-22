import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
  const sourceValue = sourceType
    ? [
        sourceType === "github" ? "GitHub" : "Bundle",
        sourceName,
        sourceReference,
        sourcePath,
      ]
        .filter(Boolean)
        .join(" · ")
    : undefined;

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
    ...(sourceValue
      ? [{ label: "Source", value: sourceValue, mono: true }]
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
    <Card className="w-full min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-none">
      <CardHeader className="space-y-0 border-b border-border px-4 py-3.5 sm:px-5">
        <CardTitle className="text-sm font-semibold">
          Deployment snapshot
        </CardTitle>
      </CardHeader>

      <CardContent className="px-4 py-1 sm:px-5">
        {rows.length > 0 ? (
          <div className="divide-y divide-border">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid min-w-0 grid-cols-1 gap-1.5 py-3 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:items-start sm:gap-4"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {row.label}
                </p>

                <p
                  className={`min-w-0 wrap-break-word text-xs leading-relaxed text-card-foreground sm:text-right ${
                    row.mono ? "font-mono wrap-anywhere" : "wrap-anywhere"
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
