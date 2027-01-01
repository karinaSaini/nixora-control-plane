"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Layers3,
  Plus,
  Search,
} from "lucide-react";

import type { ApiWorkload } from "@/lib/api/workloads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type WorkloadSelectorProps = {
  workloads: ApiWorkload[];
  loading: boolean;
  error: string;
  onSelect: (workloadId: string) => void;
  onCreateWorkload: () => void;
};

const WORKLOADS_PER_PAGE = 6;

function formatLabel(value: string | null | undefined) {
  if (!value) return "Not configured";

  return value
    .split(/[_\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function WorkloadSelector({
  workloads,
  loading,
  error,
  onSelect,
  onCreateWorkload,
}: WorkloadSelectorProps) {
  const [selectedWorkloadId, setSelectedWorkloadId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredWorkloads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return workloads;

    return workloads.filter(
      (workload) =>
        workload.name.toLowerCase().includes(query) ||
        workload.slug.toLowerCase().includes(query),
    );
  }, [workloads, searchQuery]);

  const totalPages = Math.ceil(filteredWorkloads.length / WORKLOADS_PER_PAGE);

  const startIndex = (currentPage - 1) * WORKLOADS_PER_PAGE;

  const visibleWorkloads = filteredWorkloads.slice(
    startIndex,
    startIndex + WORKLOADS_PER_PAGE,
  );

  return (
    <section className="w-full min-w-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5 lg:p-6">
      {/* Header and Search */}
      <div className="mb-5 flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="min-w-0 space-y-1"
          data-onboarding="workload-selector-heading"
        >
          <h2 className="text-base font-semibold tracking-tight">
            Select workload
          </h2>

          <p className="text-sm leading-relaxed text-muted-foreground">
            Choose the workload you want to deploy to.
          </p>
        </div>

        {workloads.length > 0 && (
          <div
            data-onboarding="workload-selector-search"
            className="relative w-full min-w-0 sm:w-85 sm:shrink-0"
          >
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search workloads by name or slug..."
              aria-label="Search workloads by name or slug"
              className="h-11 w-full rounded-lg border border-border bg-white text-black dark:bg-black! dark:text-white pl-10 pr-3 text-sm shadow-none outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/10"
            />
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div
          className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2"
          role="status"
          aria-label="Loading workloads"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="min-w-0 rounded-xl border border-border bg-background p-3.5 sm:p-4"
            >
              {/* Workload name and slug */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-lg" />

                  <div className="min-w-0 flex-1 space-y-2 pt-1">
                    <Skeleton className="h-4 w-3/5" />
                    <Skeleton className="h-3 w-4/5" />
                  </div>
                </div>

                <Skeleton className="size-6 shrink-0 rounded-full" />
              </div>

              {/* Environment and type */}
              <div className="mt-4 flex gap-2">
                <Skeleton className="h-6 w-20 rounded-md" />
                <Skeleton className="h-6 w-24 rounded-md" />
              </div>

              {/* Provider and runtime */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-4 w-20" />
                </div>

                <div className="space-y-2">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>

              {/* Configuration */}
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="py-4 text-sm text-destructive">
          {error}
        </p>
      ) : workloads.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-5 py-9 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted">
            <Layers3 className="size-5 text-muted-foreground" />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-semibold">No workloads yet</h3>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              Create your first workload before starting a deployment.
            </p>
          </div>

          <Button
            type="button"
            onClick={onCreateWorkload}
            className="btn-primary mt-1 h-10 w-full cursor-pointer gap-2 px-4 sm:w-auto"
          >
            <Plus className="size-4" />
            Create your first workload
          </Button>
        </div>
      ) : filteredWorkloads.length === 0 ? (
        /* Search Empty State */
        <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center">
          <Search className="mx-auto mb-2 size-5 text-muted-foreground" />

          <h3 className="text-sm font-semibold">No workloads found</h3>

          <p className="mt-1 text-xs text-muted-foreground">
            Try searching with a different name or slug.
          </p>
        </div>
      ) : (
        <>
          {/* Workload Cards */}
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleWorkloads.map((workload, index) => {
              const isSelected = selectedWorkloadId === workload.id;

              return (
                <button
                  key={workload.id}
                  type="button"
                  aria-pressed={isSelected}
                  data-onboarding={
                    index === 0 ? "workload-selector-list" : undefined
                  }
                  onClick={() => setSelectedWorkloadId(workload.id)}
                  className={`group w-full min-w-0 cursor-pointer rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-4 ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background hover:border-primary/40 hover:bg-accent/40"
                  }`}
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg border ${
                          isSelected
                            ? "border-primary/30 bg-primary/10"
                            : "border-border bg-muted/50"
                        }`}
                      >
                        <Layers3
                          className={`size-4 ${
                            isSelected
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <h3 className="wrap-break-word text-sm font-semibold">
                          {workload.name}
                        </h3>

                        <p className="break-all text-xs text-muted-foreground">
                          {workload.slug}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-transparent"
                      }`}
                    >
                      <Check className="size-3.5" />
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="max-w-full wrap-break-word rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] font-medium text-foreground">
                      {formatLabel(workload.environment)}
                    </span>

                    <span className="max-w-full wrap-break-word rounded-md bg-muted/40 px-2 py-1 text-[11px] text-muted-foreground">
                      {formatLabel(workload.type)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] text-muted-foreground">
                        Provider
                      </p>

                      <p className="wrap-break-word text-xs font-medium">
                        {formatLabel(workload.provider)}
                      </p>
                    </div>

                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] text-muted-foreground">
                        Runtime
                      </p>

                      <p className="wrap-break-word text-xs font-medium">
                        {formatLabel(workload.runtime_target)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <span className="text-[11px] text-muted-foreground">
                      Configuration
                    </span>

                    <span className="text-xs font-medium tabular-nums">
                      Revision {workload.config_revision}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="mt-5 flex flex-col gap-4  pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-center text-xs text-muted-foreground sm:text-left">
              Showing {startIndex + 1} to{" "}
              {Math.min(
                startIndex + WORKLOADS_PER_PAGE,
                filteredWorkloads.length,
              )}{" "}
              of {filteredWorkloads.length} workloads
            </p>

            <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="btn-dark h-9 min-w-0 flex-1 cursor-pointer gap-1.5 px-2 sm:flex-none sm:px-3"
              >
                <ArrowLeft className="size-3.5 shrink-0" />
                Previous
              </Button>

              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {currentPage} / {totalPages}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="btn-dark h-9 min-w-0 flex-1 cursor-pointer gap-1.5 px-2 sm:flex-none sm:px-3"
              >
                Next
                <ArrowRight className="size-3.5 shrink-0" />
              </Button>
            </div>
          </div>

          {/* Continue */}
          <div
            data-onboarding="workload-selector-continue"
            className="mt-4 flex justify-end"
          >
            <Button
              type="button"
              disabled={!selectedWorkloadId}
              onClick={() => onSelect(selectedWorkloadId)}
              className="btn-primary h-10 w-full cursor-pointer gap-2 px-5 disabled:cursor-not-allowed sm:w-auto"
            >
              Continue
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
