"use client";

import { useState } from "react";

import { ApprovalsTableSkeleton } from "@/components/approvals/approvals-table-skeleton";

import {
  AlertCircle,
  ArrowUpRight,
  Ban,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Search,
  ShieldCheck,
  Timer,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type {
  ApiOrganizationApproval,
  ApprovalStatus,
} from "@/lib/api/approvals";

export type StatusFilter = "all" | ApprovalStatus;

type ApprovalsTableProps = {
  approvals: ApiOrganizationApproval[];
  filteredApprovals: ApiOrganizationApproval[];
  loading: boolean;
  error: string | null;
  search: string;
  statusFilter: StatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
  onReview: (deploymentId: string) => void;
  onRetry: () => void;
  onClearFilters: () => void;
};

const statusStyles: Record<ApprovalStatus, string> = {
  pending: "bg-amber-500/10 text-amber-500",
  approved: "bg-emerald-500/10 text-emerald-500",
  rejected: "bg-red-500/10 text-red-500",
  expired: "bg-orange-500/10 text-orange-500",
  cancelled: "bg-zinc-500/10 text-zinc-500",
};

const statusIcons: Record<ApprovalStatus, typeof Clock3> = {
  pending: Clock3,
  approved: CheckCircle2,
  rejected: XCircle,
  expired: Timer,
  cancelled: Ban,
};

function formatStatus(status: string) {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(date);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  })
    .format(date)
    .toLowerCase();

  return `${formattedDate}, ${formattedTime} UTC`;
}

function formatDeploymentId(value: string) {
  const compactId = value.replace(/-/g, "");
  return `dpl_${compactId.slice(0, 4)}…${compactId.slice(-4)}`;
}

function StatusBadge({ status }: { status: ApprovalStatus }) {
  const Icon = statusIcons[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
      {formatStatus(status)}
    </span>
  );
}

function EmptyState({
  hasApprovals,
  hasFilters,
  onClearFilters,
}: {
  hasApprovals: boolean;
  hasFilters: boolean;
  onClearFilters: () => void;
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-10 text-center">
      <ShieldCheck
        aria-hidden="true"
        className="mb-4 size-8 text-muted-foreground"
        strokeWidth={1.5}
      />

      <h3 className="text-sm font-semibold text-card-foreground">
        {hasApprovals ? "No matching requests" : "No approval requests yet"}
      </h3>

      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {hasApprovals
          ? "Try changing your search or status filter."
          : "Deployment approval requests will appear here when they are created."}
      </p>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          onClick={onClearFilters}
          className="mt-4 btn-surface h-10 cursor-pointer"
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}

export function ApprovalsTable({
  approvals,
  filteredApprovals,
  loading,
  error,
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onReview,
  onRetry,
  onClearFilters,
}: ApprovalsTableProps) {
  const [copiedDeploymentId, setCopiedDeploymentId] = useState<string | null>(
    null,
  );

  const hasFilters = Boolean(search.trim()) || statusFilter !== "all";

  const handleCopyDeploymentId = async (deploymentId: string) => {
    try {
      await navigator.clipboard.writeText(deploymentId);

      setCopiedDeploymentId(deploymentId);

      setTimeout(() => {
        setCopiedDeploymentId((current) =>
          current === deploymentId ? null : current,
        );
      }, 1500);
    } catch (error) {
      console.error("Failed to copy deployment ID:", error);
    }
  };

  const DeploymentId = ({ deploymentId }: { deploymentId: string }) => (
    <div className="mt-1 flex items-center gap-1.5">
      <p className="font-mono text-xs text-muted-foreground">
        {formatDeploymentId(deploymentId)}
      </p>

      <button
        type="button"
        aria-label="Copy deployment ID"
        title="Copy deployment ID"
        onClick={() => void handleCopyDeploymentId(deploymentId)}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
      >
        {copiedDeploymentId === deploymentId ? (
          <Check
            aria-hidden="true"
            className="size-3.5 text-muted-foreground"
          />
        ) : (
          <Copy aria-hidden="true" className="size-3.5" />
        )}
      </button>
    </div>
  );

  return (
    <Card className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border-border bg-card p-0">
      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-card-foreground">
              Approval requests
            </h2>

            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
              {filteredApprovals.length}
            </span>
          </div>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Organization-wide approval activity
          </p>
        </div>

        <div
          data-onboarding="approvals-toolbar"
          className="flex w-full min-w-0 flex-col gap-4 sm:flex-row lg:w-auto"
        >
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-0 flex h-10 w-4 items-center text-muted-foreground"
            />

            <Input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search requests..."
              aria-label="Search approval requests"
              className="h-10 w-full rounded-md border border-border bg-[#0a0a0a] pl-10 text-sm text-foreground placeholder:text-muted-foreground shadow-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/30"
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(value) => onStatusChange(value as StatusFilter)}
          >
            <SelectTrigger
              aria-label="Filter approvals by status"
              className="h-10 w-full min-w-0 border-border bg-[#0a0a0a] text-sm text-foreground shadow-none focus:ring-1 focus:ring-ring/30 sm:w-40 cursor-pointer"
            >
              <SelectValue placeholder="All statuses">
                {statusFilter === "all"
                  ? "All statuses"
                  : formatStatus(statusFilter)}
              </SelectValue>
            </SelectTrigger>

            <SelectContent
              side="bottom"
              align="start"
              sideOffset={4}
              className="border-border bg-[#0a0a0a] text-foreground"
            >
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <ApprovalsTableSkeleton />
      ) : error ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-10 text-center">
          <AlertCircle
            aria-hidden="true"
            className="mb-3 size-7 text-destructive"
            strokeWidth={1.6}
          />

          <h3 className="text-sm font-semibold text-card-foreground">
            Unable to load approvals
          </h3>

          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            {error}
          </p>

          <Button type="button" onClick={onRetry} className="btn-primary mt-4">
            Try again
          </Button>
        </div>
      ) : filteredApprovals.length === 0 ? (
        <EmptyState
          hasApprovals={approvals.length > 0}
          hasFilters={hasFilters}
          onClearFilters={onClearFilters}
        />
      ) : (
        <div data-onboarding="approvals-records" className="min-w-0">
          {/* Mobile approval cards */}
          <div className="flex flex-col gap-3 p-4 md:hidden">
            {filteredApprovals.map((approval) => (
              <div
                key={approval.id}
                className="rounded-xl border border-border bg-background/40 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 break-words text-sm font-semibold text-[#A78BFA]">
                    {approval.workload_name || "—"}
                  </p>

                  <StatusBadge status={approval.status} />
                </div>

                <DeploymentId deploymentId={approval.deployment_id} />

                <div className="my-4 border-t border-border" />

                <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Environment</p>
                    <p className="mt-1 break-words text-sm text-card-foreground">
                      {approval.target_environment || "—"}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Deployment</p>
                    <p className="mt-1 break-words text-sm text-muted-foreground">
                      {approval.deployment_status
                        ? formatStatus(approval.deployment_status)
                        : "—"}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Requested</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatDate(approval.requested_at)}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Deadline</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatDate(approval.deadline_at)}
                    </p>
                  </div>
                </div>

                <div className="my-4 border-t border-border" />

                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onReview(approval.deployment_id)}
                    className="h-8 gap-1.5 text-xs text-primary hover:bg-primary/10 hover:text-primary cursor-pointer"
                  >
                    Review
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop approval table */}
          <div className="hidden w-full overflow-x-auto md:block">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#0a0a0a] hover:bg-[#0a0a0a]">
                  <TableHead className="h-11 px-5 text-xs font-medium text-muted-foreground">
                    Workload / Deployment
                  </TableHead>

                  <TableHead className="h-11 text-xs font-medium text-muted-foreground">
                    Environment
                  </TableHead>

                  <TableHead className="h-11 text-xs font-medium text-muted-foreground">
                    Deployment
                  </TableHead>

                  <TableHead className="h-11 text-xs font-medium text-muted-foreground">
                    Requested
                  </TableHead>

                  <TableHead className="h-11 text-xs font-medium text-muted-foreground">
                    Deadline
                  </TableHead>

                  <TableHead className="h-11 text-xs font-medium text-muted-foreground">
                    Status
                  </TableHead>

                  <TableHead className="h-11 pr-5 text-right text-xs font-medium text-muted-foreground">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredApprovals.map((approval) => (
                  <TableRow
                    key={approval.id}
                    className="border-border transition-colors hover:bg-muted/30"
                  >
                    <TableCell className="px-5 py-4">
                      <div className="min-w-[150px]">
                        <p className="font-medium text-[#A78BFA]">
                          {approval.workload_name || "—"}
                        </p>

                        <DeploymentId deploymentId={approval.deployment_id} />
                      </div>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {approval.target_environment}
                    </TableCell>

                    <TableCell>
                      <span className="whitespace-nowrap text-xs text-muted-foreground">
                        {approval.deployment_status
                          ? formatStatus(approval.deployment_status)
                          : "—"}
                      </span>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(approval.requested_at)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(approval.deadline_at)}
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={approval.status} />
                    </TableCell>

                    <TableCell className="pr-5 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onReview(approval.deployment_id)}
                        className="h-8 gap-1.5 text-xs text-primary hover:bg-primary/10 hover:text-primary cursor-pointer"
                      >
                        Review
                        <ArrowUpRight aria-hidden="true" className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </Card>
  );
}
