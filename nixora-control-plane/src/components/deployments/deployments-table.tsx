"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Globe2,
  LoaderCircle,
  Server,
} from "lucide-react";
import type { ReactNode } from "react";

import { deployments } from "./deployments-data";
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

const statusConfig: Record<StatusType, { icon: ReactNode; className: string }> =
  {
    success: {
      icon: <CheckCircle2 className="size-3.5" />,
      className: "text-[var(--status-success)]",
    },
    analyzing: {
      icon: <LoaderCircle className="size-3.5 animate-spin" />,
      className: "text-[var(--status-building)]",
    },
    building: {
      icon: <LoaderCircle className="size-3.5 animate-spin" />,
      className: "text-[var(--status-building)]",
    },
    failed: {
      icon: <CircleX className="size-3.5" />,
      className: "text-[var(--status-failed)]",
    },
    cancelled: {
      icon: <Ban className="size-3.5" />,
      className: "text-[var(--status-neutral)]",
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
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium ${config.className}`}
    >
      {config.icon}
      {status}
    </span>
  );
}

function EnvironmentBadge({ environment }: { environment: string }) {
  return (
    <span
      className={`app-environment-${environment.toLowerCase() === "production" ? "production" : "other"} inline-flex whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium`}
    >
      {environment}
    </span>
  );
}

function TargetLabel({ target }: { target: string }) {
  const Icon = target === "Static site" ? Globe2 : Server;

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-foreground">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      {target}
    </span>
  );
}

export function DeploymentsTable() {
  const PAGE_SIZE = 5;
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(deployments.length / PAGE_SIZE));

  const safePage = Math.min(currentPage, totalPages);

  const visibleDeployments = deployments.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function changePage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }

  return (
    <Card className="w-full min-w-0 gap-0 overflow-hidden rounded-xl border-border bg-card py-0 text-card-foreground shadow-none">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-4 sm:px-5">
        <CardTitle className="text-sm font-semibold">
          Recent deployments
        </CardTitle>

        <span className="text-xs text-muted-foreground">
          {deployments.length} records
        </span>
      </CardHeader>

      <CardContent className="p-0">
        {/* Desktop and tablet table */}
        <div className="hidden w-full overflow-x-auto md:block">
          <Table className="min-w-262.5">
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
                <TableHead className="app-table-heading pr-5 text-xs font-medium">
                  URL
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {visibleDeployments.map((deployment) => (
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
                    <p className="app-table-muted mt-1 text-[11px]">
                      {deployment.id}
                    </p>
                  </TableCell>

                  <TableCell>
                    <TargetLabel target={deployment.target} />
                  </TableCell>

                  <TableCell>
                    <EnvironmentBadge environment={deployment.environment} />
                  </TableCell>

                  <TableCell>
                    <span className="app-table-cell-text whitespace-nowrap font-mono text-xs">
                      {deployment.source}
                    </span>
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

                  <TableCell className="pr-5">
                    {deployment.url !== "—" ? (
                      <a
                        href={`https://${deployment.url}`}
                        target="_blank"
                        rel="noreferrer"
                        className="app-workload-name block max-w-47.5 truncate text-xs"
                      >
                        {deployment.url}
                      </a>
                    ) : (
                      <span className="app-table-muted text-xs">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-border md:hidden">
          {visibleDeployments.map((deployment) => (
            <article key={deployment.id} className="p-4 sm:p-5">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/deployments/${deployment.id}`}
                    className="app-workload-name block truncate text-sm font-semibold"
                  >
                    {deployment.workload}
                  </Link>

                  <p className="app-table-muted mt-1 text-xs">
                    {deployment.id}
                  </p>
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
                      href={`https://${deployment.url}`}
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
          ))}
        </div>
      </CardContent>

      <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="app-record-info text-xs">
          Showing {visibleDeployments.length} of {deployments.length} records
        </p>

        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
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
            disabled={safePage >= totalPages}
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
