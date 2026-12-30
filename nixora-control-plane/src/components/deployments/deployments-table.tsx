"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Ban,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Copy,
  Globe2,
  LoaderCircle,
  Server,
} from "lucide-react";
import type { ReactNode } from "react";

import { DeploymentsSkeleton } from "@/components/deployments/deployments-skeleton";

import {
  fetchAllApiDeployments,
  type ApiDeployment,
} from "@/lib/api/deployments";
import type { ApiWorkload } from "@/lib/api/workloads";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type StatusType = "success" | "analyzing" | "building" | "failed" | "cancelled";

type DeploymentRow = {
  id: string;
  workloadId: string;
  workload: string;
  target: string;
  environment: string;
  source: string;
  bundleId: string;
  fullBundleId: string;
  createdAt: string;
  duration: string;
  status: string;
  statusType: StatusType;
  url: string;
};

const statusConfig: Record<
  StatusType,
  { icon: ReactNode; className: string; pillClassName: string }
> = {
  success: {
    icon: <CheckCircle2 className="size-3.5" />,
    className: "text-[var(--status-success)]",
    pillClassName:
      "bg-[color-mix(in_srgb,var(--status-success)_10%,transparent)]",
  },
  analyzing: {
    icon: <LoaderCircle className="size-3.5 animate-spin" />,
    className: "text-[var(--status-building)]",
    pillClassName:
      "bg-[color-mix(in_srgb,var(--status-building)_10%,transparent)]",
  },
  building: {
    icon: <LoaderCircle className="size-3.5 animate-spin" />,
    className: "text-[var(--status-building)]",
    pillClassName:
      "bg-[color-mix(in_srgb,var(--status-building)_10%,transparent)]",
  },
  failed: {
    icon: <CircleX className="size-3.5" />,
    className: "text-[var(--status-failed)]",
    pillClassName:
      "bg-[color-mix(in_srgb,var(--status-failed)_10%,transparent)]",
  },
  cancelled: {
    icon: <Ban className="size-3.5" />,
    className: "text-[var(--status-neutral)]",
    pillClassName:
      "bg-[color-mix(in_srgb,var(--status-neutral)_10%,transparent)]",
  },
};

function DeploymentStatus({
  status,
  type,
}: {
  status: string;
  type: StatusType;
}) {
  const config = statusConfig[type];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${config.className} ${config.pillClassName}`}
    >
      {config.icon}
      {status}
    </span>
  );
}

function EnvironmentBadge({ environment }: { environment: string }) {
  return (
    <span className="whitespace-nowrap text-sm text-muted-foreground">
      {environment}
    </span>
  );
}

function TargetLabel({ target }: { target: string }) {
  const Icon = target === "Static site" ? Globe2 : Server;

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-2 py-1 text-xs font-medium text-foreground">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      {target}
    </span>
  );
}

function getStatusType(status: string): StatusType {
  const normalized = status.toLowerCase();

  if (["succeeded", "success"].includes(normalized)) return "success";
  if (normalized === "failed") return "failed";
  if (normalized === "cancelled") return "cancelled";

  if (
    ["queued", "awaiting_approval", "analyzing", "planning"].includes(
      normalized,
    )
  ) {
    return "analyzing";
  }

  return "building";
}

function formatStatus(status: string): string {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatCreatedAt(value: string | null): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatTarget(deployment: ApiDeployment): string {
  const rawTarget =
    deployment.result?.deployment_type ||
    deployment.snapshot?.workload_type ||
    deployment.snapshot?.runtime ||
    "";

  const normalized = rawTarget.toLowerCase().replace(/[-\s]/g, "_");

  if (normalized.includes("static")) return "Static site";
  if (normalized.includes("ssr")) return "SSR application";

  if (!rawTarget) return "—";

  return rawTarget
    .split(/[_-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatShortFingerprint(value: string): string {
  return value.length > 8 ? value.slice(0, 8) : value;
}

function formatShortBundleId(value: string): string {
  if (!value) return "bnd_—";

  return `bnd_${value.slice(0, 6)}…${value.slice(-4)}`;
}

function formatShortId(value: string): string {
  if (!value) return "dpl_—";

  if (value.length <= 8) {
    return `dpl_${value}`;
  }

  return `dpl_${value.slice(0, 4)}…${value.slice(-4)}`;
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = value;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";

      document.body.appendChild(textArea);
      textArea.select();

      const copied = document.execCommand("copy");
      textArea.remove();

      return copied;
    } catch {
      return false;
    }
  }
}

function formatUrl(value: string | undefined): string {
  if (!value) return "—";

  try {
    const url = new URL(
      value.startsWith("http://") || value.startsWith("https://")
        ? value
        : `https://${value}`,
    );

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return "—";
    }

    return url.host;
  } catch {
    return "—";
  }
}

function mapDeployment(
  deployment: ApiDeployment,
  workloads: Map<string, ApiWorkload>,
): DeploymentRow {
  const workload = workloads.get(deployment.workload_id);
  const fullBundleId =
    deployment.snapshot?.source?.kind === "bundle"
      ? deployment.snapshot.source.id || ""
      : "";

  return {
    id: deployment.id,
    workloadId: deployment.workload_id,
    workload: workload?.name || "Unknown workload",
    target: formatTarget(deployment),
    environment:
      deployment.snapshot?.environment || workload?.environment || "—",
    source: deployment.source_fingerprint
      ? formatShortFingerprint(deployment.source_fingerprint)
      : "—",
    bundleId: fullBundleId ? formatShortBundleId(fullBundleId) : "—",
    fullBundleId,
    createdAt: formatCreatedAt(deployment.created_at),
    duration: "—",
    status: formatStatus(deployment.status),
    statusType: getStatusType(deployment.status),
    url: formatUrl(deployment.result?.url),
  };
}

export function DeploymentsTable({
  workloads,
  selectedWorkloadId,
}: {
  workloads: ApiWorkload[];
  selectedWorkloadId: string;
}) {
  const PAGE_SIZE = 5;

  const [currentPage, setCurrentPage] = useState(1);
  const [apiDeployments, setApiDeployments] = useState<ApiDeployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDeployments() {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchAllApiDeployments();

        if (cancelled) return;

        setApiDeployments(data);
        setCurrentPage(1);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load deployments.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDeployments();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedWorkloadId]);

  async function handleCopyId(
    value: string,
    type: "deployment" | "bundle",
    rowId?: string,
  ) {
    const success = await copyText(value);

    if (!success) return;

    const copyKey =
      type === "bundle" ? `bundle:${rowId}:bundle` : `deployment:${value}`;

    setCopiedId(copyKey);

    window.setTimeout(() => {
      setCopiedId((current) => (current === copyKey ? null : current));
    }, 2000);
  }

  const workloadMap = new Map(
    workloads.map((workload) => [workload.id, workload]),
  );

  const allDeployments = apiDeployments.map((deployment) =>
    mapDeployment(deployment, workloadMap),
  );

  const filteredDeployments =
    selectedWorkloadId === "all"
      ? allDeployments
      : allDeployments.filter(
          (deployment) => deployment.workloadId === selectedWorkloadId,
        );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDeployments.length / PAGE_SIZE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const visibleDeployments = filteredDeployments.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function changePage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }

  return (
    <Card
      data-onboarding="deployments-list"
      style={{ scrollMarginBottom: "180px" }}
      className="w-full min-w-0 gap-0 overflow-hidden rounded-xl border-border bg-card py-0 text-card-foreground shadow-none"
    >
      <CardHeader
        data-onboarding="deployments-summary"
        className="flex flex-row items-center justify-between border-b border-border px-4 py-4 sm:px-5"
      >
        <CardTitle className="text-sm font-semibold">
          Recent deployments
        </CardTitle>

        <span className="text-xs text-muted-foreground">
          {filteredDeployments.length} records
        </span>
      </CardHeader>

      <CardContent className="p-0">
        {loading ? (
          <DeploymentsSkeleton />
        ) : error ? (
          <div className="flex min-h-48 items-center justify-center px-4 text-center text-sm text-(--status-failed)">
            {error}
          </div>
        ) : filteredDeployments.length === 0 ? (
          <div className="flex min-h-40 w-full flex-col items-center justify-center px-5 py-12 text-center sm:min-h-70">
            <div className="mb-5 flex size-12 items-center justify-center rounded-xl border border-border bg-muted/30">
              <Server className="size-5 text-muted-foreground" />
            </div>

            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              No deployments yet
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Your deployments will appear here once you deploy your first
              workload.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop and tablet table */}
            <div className="hidden w-full overflow-x-auto md:block">
              <Table className="min-w-287.5">
                <TableHeader className="app-table-header">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="app-table-heading h-11 pl-5 text-xs font-medium">
                      Deployment
                    </TableHead>
                    <TableHead className="app-table-heading text-xs font-medium">
                      Target
                    </TableHead>
                    <TableHead className="app-table-heading text-xs font-medium">
                      Environment
                    </TableHead>
                    <TableHead className="app-table-heading text-xs font-medium">
                      Source
                    </TableHead>
                    <TableHead className="app-table-heading text-xs font-medium">
                      Created
                    </TableHead>
                    <TableHead className="app-table-heading text-xs font-medium">
                      Duration
                    </TableHead>
                    <TableHead className="app-table-heading text-xs font-medium">
                      Status
                    </TableHead>
                    <TableHead className="app-table-heading w-60 min-w-60 pr-5 text-xs font-medium">
                      URL
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {visibleDeployments.map((deployment) => {
                    const deploymentCopyKey = `deployment:${deployment.id}`;
                    const bundleCopyKey = `bundle:${deployment.id}:bundle`;

                    return (
                      <TableRow
                        key={deployment.id}
                        className="app-table-row border-border"
                      >
                        <TableCell className="pl-5">
                          <Link
                            href={`/deployments/${deployment.id}`}
                            className="app-workload-name text-sm font-medium"
                          >
                            {deployment.workload}
                          </Link>

                          <div className="mt-1 flex items-center gap-1.5">
                            <p className="app-table-muted text-[11px]">
                              {formatShortId(deployment.id)}
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyId(deployment.id, "deployment")
                              }
                              title={
                                copiedId === deploymentCopyKey
                                  ? "Copied"
                                  : "Copy deployment ID"
                              }
                              aria-label="Copy deployment ID"
                              className="inline-flex cursor-pointer items-center gap-1 rounded text-muted-foreground transition-colors hover:text-foreground"
                            >
                              {copiedId === deploymentCopyKey ? (
                                <Check className="size-3 text-muted-foreground" />
                              ) : (
                                <Copy className="size-3" />
                              )}
                            </button>
                          </div>
                        </TableCell>

                        <TableCell>
                          <TargetLabel target={deployment.target} />
                        </TableCell>

                        <TableCell>
                          <EnvironmentBadge
                            environment={deployment.environment}
                          />
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="app-table-cell-text whitespace-nowrap font-mono text-xs">
                              {deployment.source}
                            </span>

                            {deployment.bundleId !== "—" && (
                              <div className="flex items-center gap-1.5">
                                <span className="app-table-muted whitespace-nowrap font-mono text-[11px]">
                                  {deployment.bundleId}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleCopyId(
                                      deployment.fullBundleId,
                                      "bundle",
                                      deployment.id,
                                    )
                                  }
                                  title={
                                    copiedId === bundleCopyKey
                                      ? "Copied"
                                      : "Copy bundle ID"
                                  }
                                  aria-label="Copy bundle ID"
                                  className="inline-flex cursor-pointer items-center rounded text-muted-foreground transition-colors hover:text-foreground"
                                >
                                  {copiedId === bundleCopyKey ? (
                                    <Check className="size-3 text-muted-foreground" />
                                  ) : (
                                    <Copy className="size-3" />
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <span className="app-table-cell-text whitespace-nowrap text-xs">
                            {deployment.createdAt}
                          </span>
                        </TableCell>

                        <TableCell>
                          <span className="app-table-muted whitespace-nowrap text-xs">
                            {deployment.duration}
                          </span>
                        </TableCell>

                        <TableCell>
                          <DeploymentStatus
                            status={deployment.status}
                            type={deployment.statusType}
                          />
                        </TableCell>

                        <TableCell className="w-60 min-w-60 pr-5">
                          {deployment.url !== "—" ? (
                            <a
                              href={
                                deployment.url.startsWith("http")
                                  ? deployment.url
                                  : `https://${deployment.url}`
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="app-workload-name block max-w-full truncate text-xs"
                            >
                              {deployment.url}
                            </a>
                          ) : (
                            <span className="app-table-muted text-xs">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-border md:hidden">
              {visibleDeployments.map((deployment) => {
                const deploymentCopyKey = `deployment:${deployment.id}`;
                const bundleCopyKey = `bundle:${deployment.id}:bundle`;

                return (
                  <article key={deployment.id} className="p-4 sm:p-5">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/deployments/${deployment.id}`}
                          className="app-workload-name block truncate text-sm font-semibold"
                        >
                          {deployment.workload}
                        </Link>

                        <div className="mt-1 flex items-center gap-1.5">
                          <p className="app-table-muted text-xs">
                            {formatShortId(deployment.id)}
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              void handleCopyId(deployment.id, "deployment")
                            }
                            title={
                              copiedId === deploymentCopyKey
                                ? "Copied"
                                : "Copy deployment ID"
                            }
                            aria-label="Copy deployment ID"
                            className="inline-flex cursor-pointer items-center gap-1 rounded text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {copiedId === deploymentCopyKey ? (
                              <Check className="size-3 text-muted-foreground" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                          </button>
                        </div>
                      </div>

                      <DeploymentStatus
                        status={deployment.status}
                        type={deployment.statusType}
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <TargetLabel target={deployment.target} />
                      <EnvironmentBadge environment={deployment.environment} />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                      <div className="min-w-0">
                        <p className="app-detail-label text-[11px]">Source</p>
                        <p className="app-detail-value mt-1 truncate font-mono text-xs">
                          {deployment.source}
                        </p>

                        {deployment.bundleId !== "—" && (
                          <div className="flex items-center gap-1.5">
                            <span className="app-table-muted whitespace-nowrap font-mono text-[11px]">
                              {deployment.bundleId}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyId(
                                  deployment.fullBundleId,
                                  "bundle",
                                  deployment.id,
                                )
                              }
                              title={
                                copiedId === bundleCopyKey
                                  ? "Copied"
                                  : "Copy bundle ID"
                              }
                              aria-label="Copy bundle ID"
                              className="inline-flex cursor-pointer items-center rounded text-muted-foreground transition-colors hover:text-foreground"
                            >
                              {copiedId === bundleCopyKey ? (
                                <Check className="size-3 text-muted-foreground" />
                              ) : (
                                <Copy className="size-3" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="app-detail-label text-[11px]">Created</p>
                        <p className="app-detail-value mt-1 text-xs">
                          {deployment.createdAt}
                        </p>
                      </div>

                      <div>
                        <p className="app-detail-label text-[11px]">Duration</p>
                        <p className="app-detail-value mt-1 text-xs">
                          {deployment.duration}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="app-detail-label text-[11px]">URL</p>
                        {deployment.url !== "—" ? (
                          <a
                            href={
                              deployment.url.startsWith("http")
                                ? deployment.url
                                : `https://${deployment.url}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="app-workload-name mt-1 block truncate text-xs"
                          >
                            {deployment.url}
                          </a>
                        ) : (
                          <p className="app-detail-value mt-1 text-xs">—</p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </CardContent>

      <div
        data-onboarding="deployments-pagination"
        className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <p className="app-record-info text-xs">
          Showing {visibleDeployments.length} of {filteredDeployments.length}{" "}
          records
        </p>

        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={safePage <= 1 || loading}
            onClick={() => changePage(safePage - 1)}
            className="app-pagination-button h-10 gap-1.5 rounded-md border px-2.5 text-xs shadow-none disabled:pointer-events-none disabled:opacity-100"
          >
            <ChevronLeft size={14} />
            Previous
          </Button>

          <span className="app-pagination-current flex size-8 shrink-0 items-center justify-center rounded-md border text-xs tabular-nums">
            {safePage}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages || loading}
            onClick={() => changePage(safePage + 1)}
            className="app-pagination-button h-10 gap-1.5 rounded-md border px-2.5 text-xs shadow-none disabled:pointer-events-none disabled:opacity-100"
          >
            Next
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
    </Card>
  );
}
