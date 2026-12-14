import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DeploymentSnapshotProps = {
  workloadName: string;
  sourceType: "bundle" | "github";
  sourceName: string;
  sourceReference: string;
  target: string;
  environment: string;
  configRevision: string;
  requestedBy: string;
  requestedAt: string;

  providerProduct?: string;
  planVersion?: string;
  pinnedCommit?: string;
  sourceRef?: string;
  sourcePath?: string;
};

type SnapshotRow = {
  label: string;
  value: string;
  mono?: boolean;
};

export function DeploymentSnapshot({
  workloadName,
  sourceType,
  sourceName,
  sourceReference,
  target,
  environment,
  configRevision,
  requestedBy,
  requestedAt,
  providerProduct = "Cloudflare · product after planning",
  planVersion = "Created during planning",
  pinnedCommit,
  sourceRef,
  sourcePath,
}: DeploymentSnapshotProps) {
  const sourceValue =
    sourceType === "bundle"
      ? `${sourceName} · ${sourceReference}${sourcePath ? ` · ${sourcePath}` : ""}`
      : `GitHub · ${sourceName} @ ${sourceReference}`;

  const rows: SnapshotRow[] = [
    {
      label: "Workload",
      value: workloadName,
    },
    {
      label: "Environment",
      value: environment,
    },
    {
      label: "Provider / product",
      value: providerProduct,
    },
    {
      label: "Target",
      value: target,
    },
    {
      label: "Source",
      value: sourceValue,
      mono: true,
    },
    ...(sourceType === "github"
      ? [
          ...(pinnedCommit
            ? [
                {
                  label: "Pinned commit",
                  value: pinnedCommit,
                  mono: true,
                },
              ]
            : []),
          ...(sourceRef
            ? [
                {
                  label: "Source reference",
                  value: sourceRef,
                  mono: true,
                },
              ]
            : []),
        ]
      : []),
    {
      label: "Config revision",
      value: configRevision,
    },
    {
      label: "Plan version",
      value: planVersion,
    },
    {
      label: "Requested",
      value: `${requestedBy} · ${requestedAt}`,
    },
  ];

  return (
    <Card className="w-full min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-none">
      <CardHeader className="space-y-0 border-b border-border px-4 py-3.5 sm:px-5">
        <CardTitle className="text-sm font-semibold">
          Deployment snapshot
        </CardTitle>
      </CardHeader>

      <CardContent className="px-4 py-1 sm:px-5">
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
      </CardContent>
    </Card>
  );
}
