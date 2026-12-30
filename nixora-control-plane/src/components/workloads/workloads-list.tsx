"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Box,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  History,
  MoreHorizontal,
  Search,
  Settings2,
  CircleCheck,
  Layers3,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import type { Workload } from "@/lib/types/workload";
import { ArchiveWorkloadDialog } from "./archive-workload-dialog";
import { WorkloadsToolbar } from "./workloads-toolbar";
import { WorkloadsErrorState } from "./workloads-unavailable";
import { WorkloadsLoadingSkeleton } from "./workloads-loading-skeleton";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PAGE_SIZE = 5;

const rowIcons = [Code2, Box, Settings2, Box, Code2];

type ApiWorkload = {
  id: string;
  name: string;
  slug: string;
  type: string;
  environment: string;
  provider: string | null;
  runtime_target: string | null;
  status: "active" | "archived";
  config_revision: number;
  latest_deployment_id: string | null;
  created_at: string | null;
  updated_at: string | null;
  archived_at?: string | null;
};

type WorkloadsResponse = {
  data: {
    workloads: ApiWorkload[];
    pagination: {
      next_cursor: string | null;
      has_more: boolean;
    };
  };
};

type ArchiveResponse = {
  data: {
    workload: ApiWorkload;
  };
};

const workloadTypeLabels: Record<string, Workload["type"]> = {
  backend_api: "Backend API",
  frontend_app: "Frontend app",
  grpc_service: "gRPC service",
  background_worker: "Background worker",
  scheduled_job: "Scheduled job",
  ai_agent: "AI agent",
  internal_service: "Internal service",
  multi_service_app: "Multi-service app",
};

function formatUpdatedAt(value: string | null): {
  label: string;
  timestamp: number;
} {
  if (!value) {
    return { label: "Not updated", timestamp: 0 };
  }

  const date = new Date(value);
  const timestamp = date.getTime();

  if (Number.isNaN(timestamp)) {
    return { label: "Not updated", timestamp: 0 };
  }

  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const absoluteSeconds = Math.abs(seconds);

  let amount: number;
  let unit: Intl.RelativeTimeFormatUnit;

  if (absoluteSeconds < 60) {
    amount = Math.round(seconds);
    unit = "second";
  } else if (absoluteSeconds < 3600) {
    amount = Math.round(seconds / 60);
    unit = "minute";
  } else if (absoluteSeconds < 86400) {
    amount = Math.round(seconds / 3600);
    unit = "hour";
  } else if (absoluteSeconds < 2592000) {
    amount = Math.round(seconds / 86400);
    unit = "day";
  } else {
    amount = Math.round(seconds / 2592000);
    unit = "month";
  }

  return {
    label: new Intl.RelativeTimeFormat("en", {
      numeric: "auto",
    }).format(amount, unit),
    timestamp,
  };
}

function mapApiWorkload(item: ApiWorkload): Workload {
  const updated = formatUpdatedAt(item.updated_at);

  const providerTarget = [item.provider, item.runtime_target]
    .filter((value): value is string => Boolean(value))
    .filter((value, index, values) => values.indexOf(value) === index)
    .join(" / ");

  return {
    id: item.id,
    name: item.name,
    type: workloadTypeLabels[item.type] ?? "Frontend app",
    environment: item.environment,
    provider: providerTarget || "—",
    deployment: item.latest_deployment_id ?? "—",
    updatedAt: updated.label,
    updatedTimestamp: updated.timestamp,
    status: item.status === "archived" ? "Archived" : "Ready",
    configurationRevision: item.config_revision,
    archivedAt: item.archived_at ?? undefined,
  };
}

async function fetchAllWorkloads(): Promise<Workload[]> {
  const result: Workload[] = [];
  let cursor: string | null = null;

  do {
    const params = new URLSearchParams({ limit: "100" });

    if (cursor) {
      params.set("cursor", cursor);
    }

    const response = await apiRequest<WorkloadsResponse>(
      `/v1/workloads?${params.toString()}`,
    );

    result.push(...response.data.workloads.map(mapApiWorkload));

    const pagination = response.data.pagination;

    cursor =
      pagination.has_more && pagination.next_cursor
        ? pagination.next_cursor
        : null;
  } while (cursor);

  return result;
}

export function WorkloadsList({ showError }: { showError: boolean }) {
  const router = useRouter();

  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);
  const [unarchiveError, setUnarchiveError] = useState<string | null>(null);
  const [isUnarchiving, setIsUnarchiving] = useState(false);

  const [search, setSearch] = useState("");
  const [environment, setEnvironment] = useState("All");
  const environments = useMemo(
    () =>
      [
        ...new Set(
          workloads.map((workload) => workload.environment).filter(Boolean),
        ),
      ].sort((a, b) => a.localeCompare(b)),
    [workloads],
  );
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortDescending, setSortDescending] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const [archiveTarget, setArchiveTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Initial workload loading
  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const result = await fetchAllWorkloads();

        if (isMounted) {
          setWorkloads(result);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load workloads. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  // Retry workload loading
  async function retryLoadWorkloads() {
    setIsLoading(true);
    setLoadError(null);

    try {
      const result = await fetchAllWorkloads();
      setWorkloads(result);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load workloads. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const filteredWorkloads = useMemo(() => {
    return workloads
      .filter((workload) => {
        const searchValue = search.toLowerCase().trim();

        const matchesSearch = workload.name.toLowerCase().includes(searchValue);

        const matchesEnvironment =
          environment === "All" || workload.environment === environment;

        const matchesType = type === "All" || workload.type === type;

        const matchesStatus = status === "All" || workload.status === status;

        return (
          matchesSearch && matchesEnvironment && matchesType && matchesStatus
        );
      })
      .sort((a, b) =>
        sortDescending
          ? b.updatedTimestamp - a.updatedTimestamp
          : a.updatedTimestamp - b.updatedTimestamp,
      );
  }, [workloads, search, environment, type, status, sortDescending]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWorkloads.length / PAGE_SIZE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const visibleWorkloads = filteredWorkloads.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  if (showError) {
    return <WorkloadsErrorState />;
  }

  function clearFilters() {
    setSearch("");
    setEnvironment("All");
    setType("All");
    setStatus("All");
    setSortDescending(true);
    setCurrentPage(1);
  }

  function changePage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }

  function openArchiveDialog(id: string, name: string) {
    setArchiveError(null);
    setArchiveTarget({ id, name });
  }

  async function confirmArchive(reason: string) {
    if (!archiveTarget || isArchiving) return;

    setIsArchiving(true);
    setArchiveError(null);

    try {
      const response = await apiRequest<ArchiveResponse>(
        `/v1/workloads/${archiveTarget.id}/archive`,
        {
          method: "POST",
          headers: {
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify({
            reason: reason.trim() || null,
          }),
        },
      );

      const updatedWorkload = mapApiWorkload(response.data.workload);

      setWorkloads((previous) =>
        previous.map((workload) =>
          workload.id === updatedWorkload.id ? updatedWorkload : workload,
        ),
      );

      setArchiveTarget(null);
    } catch (error) {
      setArchiveError(
        error instanceof Error
          ? error.message
          : "Unable to archive workload. Please try again.",
      );
    } finally {
      setIsArchiving(false);
    }
  }

  async function unarchiveWorkload(id: string) {
    if (isUnarchiving) return;

    setIsUnarchiving(true);
    setUnarchiveError(null);

    try {
      const response = await apiRequest<ArchiveResponse>(
        `/v1/workloads/${id}/unarchive`,
        {
          method: "POST",
          headers: {
            "Idempotency-Key": crypto.randomUUID(),
          },
        },
      );

      const updatedWorkload = mapApiWorkload(response.data.workload);

      setWorkloads((previous) =>
        previous.map((workload) =>
          workload.id === updatedWorkload.id ? updatedWorkload : workload,
        ),
      );
    } catch (error) {
      setUnarchiveError(
        error instanceof Error
          ? error.message
          : "Unable to unarchive workload. Please try again.",
      );
    } finally {
      setIsUnarchiving(false);
    }
  }

  function closeArchiveDialog(open: boolean) {
    if (!open && !isArchiving) {
      setArchiveTarget(null);
      setArchiveError(null);
    }
  }

  function viewWorkload(id: string) {
    router.push(`/workloads/${id}`);
  }

  function viewDeploymentHistory(id: string) {
    router.push(`/workloads/${id}#recent-deployments`);
  }

  function editConfiguration(id: string) {
    router.push(`/workloads/${id}/configuration/edit`);
  }
  if (isLoading) {
    return <WorkloadsLoadingSkeleton />;
  }

  if (loadError) {
    return (
      <Card className="rounded-card">
        <CardContent className="flex flex-col items-center gap-3 px-4 py-10 text-center">
          <p className="text-sm font-medium">Unable to load workloads</p>
          <p className="app-table-muted max-w-md text-xs">{loadError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void retryLoadWorkloads()}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="w-full min-w-0 space-y-7 sm:space-y-8">
        {/* Toolbar */}
        <div data-onboarding="workloads-toolbar" className="w-full min-w-0">
          <WorkloadsToolbar
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
            environment={environment}
            environments={environments}
            onEnvironmentChange={(value) => {
              setEnvironment(value);
              setCurrentPage(1);
            }}
            type={type}
            onTypeChange={(value) => {
              setType(value);
              setCurrentPage(1);
            }}
            status={status}
            onStatusChange={(value) => {
              setStatus(value);
              setCurrentPage(1);
            }}
            sortDescending={sortDescending}
            onSortChange={() => setSortDescending((previous) => !previous)}
            onClear={clearFilters}
          />
        </div>

        <div
          data-onboarding="workloads-list"
          style={{ scrollMarginTop: "420px" }}
        >
          {/* Desktop and laptop table */}
          <Card className="hidden overflow-hidden rounded-card bg-card p-0 shadow-none md:block">
            <CardContent className="min-w-0 p-0">
              <div className="w-full overflow-x-auto">
                <Table className="min-w-225">
                  <TableHeader className="app-table-header">
                    <TableRow className="app-table-row h-11 hover:bg-transparent">
                      <TableHead className="app-table-heading h-11 min-w-47.5 px-4 py-0 text-xs font-medium xl:px-5">
                        Name
                      </TableHead>

                      <TableHead className="app-table-heading h-11 whitespace-nowrap px-4 py-0 text-xs font-medium xl:px-5">
                        Type
                      </TableHead>

                      <TableHead className="app-table-heading h-11 whitespace-nowrap px-4 py-0 text-xs font-medium xl:px-5">
                        Environment
                      </TableHead>

                      <TableHead className="app-table-heading h-11 whitespace-nowrap px-4 py-0 text-xs font-medium xl:px-5">
                        Provider / Target
                      </TableHead>

                      <TableHead className="app-table-heading h-11 whitespace-nowrap px-4 py-0 text-xs font-medium xl:px-5">
                        Active Deployment
                      </TableHead>

                      <TableHead className="app-table-heading h-11 whitespace-nowrap px-4 py-0 text-xs font-medium xl:px-5">
                        Updated
                      </TableHead>

                      <TableHead className="app-table-heading h-11 whitespace-nowrap px-4 py-0 text-xs font-medium xl:px-5">
                        Status
                      </TableHead>

                      <TableHead className="h-11 w-12 px-4 py-0 xl:px-5" />
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {visibleWorkloads.map((workload, index) => {
                      const Icon = rowIcons[index % rowIcons.length];

                      return (
                        <TableRow
                          key={workload.id}
                          className="app-table-row border-b bg-transparent"
                        >
                          <TableCell className="px-4 py-3.5 xl:px-5">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="app-workload-icon flex size-9 shrink-0 items-center justify-center rounded-lg">
                                <Icon size={17} strokeWidth={1.8} />
                              </div>

                              <button
                                type="button"
                                onClick={() => viewWorkload(workload.id)}
                                className="app-workload-name max-w-45 cursor-pointer truncate text-left text-sm font-medium"
                              >
                                {workload.name}
                              </button>
                            </div>
                          </TableCell>

                          <TableCell className="app-table-cell-text whitespace-nowrap px-4 py-3.5 text-sm xl:px-5">
                            {workload.type}
                          </TableCell>

                          <TableCell className="px-4 py-3.5 xl:px-5">
                            <EnvironmentBadge
                              environment={workload.environment}
                            />
                          </TableCell>

                          <TableCell className="app-table-cell-text max-w-40 truncate px-4 py-3.5 text-sm xl:px-5">
                            {workload.provider}
                          </TableCell>

                          <TableCell className="app-table-cell-text max-w-40 truncate px-4 py-3.5 text-sm xl:px-5">
                            {workload.deployment}
                          </TableCell>

                          <TableCell className="app-table-muted whitespace-nowrap px-4 py-3.5 text-sm xl:px-5">
                            {workload.updatedAt}
                          </TableCell>

                          <TableCell className="px-4 py-3.5 xl:px-5">
                            <WorkloadStatus status={workload.status} />
                          </TableCell>

                          <TableCell className="px-4 py-3.5 xl:px-5">
                            <WorkloadActions
                              name={workload.name}
                              status={workload.status}
                              onView={() => viewWorkload(workload.id)}
                              onHistory={() =>
                                viewDeploymentHistory(workload.id)
                              }
                              onEdit={() => editConfiguration(workload.id)}
                              onArchive={() =>
                                openArchiveDialog(workload.id, workload.name)
                              }
                              onUnarchive={() => unarchiveWorkload(workload.id)}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}

                    {visibleWorkloads.length === 0 && (
                      <TableRow className="bg-transparent hover:bg-transparent">
                        <TableCell colSpan={8} className="h-40 text-center">
                          <EmptyState isFiltered={workloads.length > 0} />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Desktop footer */}
              <div className="flex flex-col gap-3 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                <RecordInfo total={filteredWorkloads.length} />

                <Pagination
                  currentPage={safePage}
                  totalPages={totalPages}
                  onPageChange={changePage}
                />
              </div>
            </CardContent>
          </Card>

          {/* Mobile workload cards */}
          <div className="space-y-3 md:hidden">
            {visibleWorkloads.map((workload, index) => {
              const Icon = rowIcons[index % rowIcons.length];

              return (
                <Card key={workload.id} className="overflow-hidden rounded-xl">
                  <CardContent className="p-3.5 sm:p-4">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <div className="app-workload-icon flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12">
                        <Icon
                          size={19}
                          strokeWidth={1.8}
                          className="sm:hidden"
                        />
                        <Icon
                          size={22}
                          strokeWidth={1.8}
                          className="hidden sm:block"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => viewWorkload(workload.id)}
                          className="app-workload-name block max-w-full cursor-pointer truncate text-left text-sm font-medium sm:text-base"
                        >
                          {workload.name}
                        </button>

                        <p className="app-table-muted mt-0.5 truncate text-xs sm:text-sm">
                          {workload.type}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        <WorkloadStatus status={workload.status} />

                        <WorkloadActions
                          name={workload.name}
                          status={workload.status}
                          onView={() => viewWorkload(workload.id)}
                          onHistory={() => viewDeploymentHistory(workload.id)}
                          onEdit={() => editConfiguration(workload.id)}
                          onArchive={() =>
                            openArchiveDialog(workload.id, workload.name)
                          }
                          onUnarchive={() => unarchiveWorkload(workload.id)}
                        />
                      </div>
                    </div>

                    <div className="app-mobile-divider my-3.5 h-px sm:my-4" />

                    <div className="space-y-3.5 sm:space-y-4">
                      <MobileDetail
                        label="Environment"
                        value={workload.environment}
                      />

                      <MobileDetail
                        label="Provider / Target"
                        value={workload.provider}
                      />

                      <MobileDetail
                        label="Active deployment"
                        value={workload.deployment}
                      />

                      <MobileDetail
                        label="Updated"
                        value={workload.updatedAt}
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {visibleWorkloads.length === 0 && (
              <Card className="rounded-xl">
                <CardContent className="px-4 py-10 text-center">
                  <EmptyState isFiltered={workloads.length > 0} />
                </CardContent>
              </Card>
            )}

            {/* Mobile footer */}
            <div className="flex flex-col gap-3 px-1 pt-2">
              <RecordInfo total={filteredWorkloads.length} />

              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={changePage}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Archive error */}
      {archiveError && (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {archiveError}
        </p>
      )}

      {/* Unarchive error */}
      {unarchiveError && (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {unarchiveError}
        </p>
      )}

      {/* Archive dialog */}
      <ArchiveWorkloadDialog
        open={!!archiveTarget}
        workloadName={archiveTarget?.name ?? ""}
        onOpenChange={closeArchiveDialog}
        onConfirm={confirmArchive}
      />
    </>
  );
}

/* Mobile detail row */

function MobileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <span className="app-detail-label min-w-0 shrink text-xs sm:text-sm">
        {label}
      </span>

      <span className="app-detail-value min-w-0 max-w-[58%] truncate text-right text-xs sm:text-sm">
        {value}
      </span>
    </div>
  );
}

/* Environment badge */

function EnvironmentBadge({ environment }: { environment: string }) {
  return (
    <Badge
      variant="outline"
      className={`whitespace-nowrap rounded-md border px-2 py-1 text-[10px] font-normal ${
        environment.toLowerCase() === "production"
          ? "app-environment-production"
          : "app-environment-other"
      }`}
    >
      <span className="capitalize">{environment}</span>
    </Badge>
  );
}

/* Workload status */

function WorkloadStatus({ status }: { status: "Ready" | "Archived" }) {
  const isReady = status === "Ready";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
        isReady
          ? "bg-emerald-500/10 text-emerald-400"
          : "bg-muted/70 text-muted-foreground"
      }`}
    >
      {isReady ? (
        <CircleCheck className="size-3" />
      ) : (
        <Archive className="size-3" />
      )}

      {status}
    </span>
  );
}
/* Workload actions */

function WorkloadActions({
  name,
  status,
  onView,
  onHistory,
  onEdit,
  onArchive,
  onUnarchive,
}: {
  name: string;
  status: "Ready" | "Archived";
  onView: () => void;
  onHistory: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onUnarchive: () => void;
}) {
  const isArchived = status === "Archived";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${name}`}
        className="app-workload-action-trigger inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <MoreHorizontal size={17} />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="app-workload-dropdown z-50 min-w-52 p-1.5 shadow-xl"
      >
        <DropdownMenuItem
          onClick={onView}
          className="app-workload-dropdown-item cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-xs"
        >
          <Eye size={15} className="app-workload-dropdown-icon" />
          View workload
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={onHistory}
          className="app-workload-dropdown-item cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-xs"
        >
          <History size={15} className="app-workload-dropdown-icon" />
          Deployment history
        </DropdownMenuItem>

        {isArchived && (
          <DropdownMenuItem
            onClick={onUnarchive}
            className="app-workload-dropdown-item cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-xs"
          >
            <Archive size={15} className="app-workload-dropdown-icon" />
            Unarchive workload
          </DropdownMenuItem>
        )}

        {!isArchived && (
          <>
            <DropdownMenuItem
              onClick={onEdit}
              className="app-workload-dropdown-item cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-xs"
            >
              <Settings2 size={15} className="app-workload-dropdown-icon" />
              Edit configuration
            </DropdownMenuItem>

            <div className="app-workload-dropdown-divider my-1 h-px" />

            <DropdownMenuItem
              onClick={onArchive}
              className="cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-xs text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <Archive size={15} />
              Archive workload
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* Record information */

function RecordInfo({ total }: { total: number }) {
  return (
    <p className="app-record-info text-xs leading-5">
      Showing {total} records. Archived records are read-only.
    </p>
  );
}

/* Empty state */

function EmptyState({ isFiltered }: { isFiltered: boolean }) {
  if (isFiltered) {
    return (
      <>
        <Search className="app-empty-icon mx-auto mb-2 size-5" />

        <p className="app-empty-title text-sm font-medium">
          No workloads found
        </p>

        <p className="app-empty-description mt-1 text-xs">
          Try adjusting your search or filters.
        </p>
      </>
    );
  }

  return (
    <div className="flex min-h-40 w-full flex-col items-center justify-center px-5 py-8 text-center sm:min-h-70">
      <div className="mb-5 flex size-12 items-center justify-center rounded-xl border border-border bg-muted/30">
        <Layers3 className="size-5 text-muted-foreground" />
      </div>

      <h3 className="text-sm font-semibold tracking-tight text-foreground">
        No workloads yet
      </h3>

      <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground sm:text-sm">
        Your workloads will appear here once you create your first workload.
      </p>
    </div>
  );
}

/* Pagination */

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="app-pagination-button h-10 cursor-pointer gap-1.5 rounded-md border px-2.5 text-xs shadow-none transition-colors duration-150 disabled:pointer-events-none disabled:opacity-100"
      >
        <ChevronLeft size={14} />
        Previous
      </Button>

      <span className="app-pagination-current flex size-8 shrink-0 items-center justify-center rounded-md border text-xs tabular-nums">
        {currentPage}
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="app-pagination-button h-10 cursor-pointer gap-1.5 rounded-md border px-2.5 text-xs shadow-none transition-colors duration-150 disabled:pointer-events-none disabled:opacity-100"
      >
        Next
        <ChevronRight size={14} />
      </Button>
    </div>
  );
}
