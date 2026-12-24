"use client";

import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { ApiWorkload } from "@/lib/api/workloads";

export type ApiSourceBundle = {
  id: string;
  filename: string | null;
  project_root: string;
  status: string;
};

type DeploymentSourceSelectorProps = {
  workloads: ApiWorkload[];
  selectedWorkloadId: string;
  bundles: ApiSourceBundle[];
  selectedBundleId: string;
  selectionLoading: boolean;
  bundleLoading: boolean;
  error: string;
  onWorkloadChange: (id: string) => void;
  onBundleChange: (id: string) => void;
  onRetry: () => void;
  onContinue: () => void;
};

export function DeploymentSourceSelector({
  workloads,
  selectedWorkloadId,
  bundles,
  selectedBundleId,
  selectionLoading,
  bundleLoading,
  error,
  onWorkloadChange,
  onBundleChange,
  onRetry,
  onContinue,
}: DeploymentSourceSelectorProps) {
  const verifiedBundles = bundles.filter(
    (bundle) => bundle.status === "verified",
  );

  const selectedWorkload = workloads.find(
    (workload) => workload.id === selectedWorkloadId,
  );

  const selectedBundle = verifiedBundles.find(
    (bundle) => bundle.id === selectedBundleId,
  );

  const canContinue =
    Boolean(selectedWorkload && selectedBundle) &&
    !selectionLoading &&
    !bundleLoading;

  return (
    <div className="w-full max-w-3xl">
      <Card className="overflow-hidden rounded-xl border border-border bg-card shadow-none">
        <CardContent className="space-y-6 p-4 sm:p-6 lg:p-7">
          {/* Header */}
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
              Select deployment source
            </h2>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Choose an active workload and a verified source bundle to
              configure your deployment.
            </p>
          </div>

          <div className="space-y-6">
            {/* Workload */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-medium text-foreground">
                  Workload
                </label>

                <span className="text-xs text-muted-foreground">
                  {workloads.length} active{" "}
                  {workloads.length === 1 ? "workload" : "workloads"}
                </span>
              </div>

              <Select
                value={selectedWorkloadId}
                onValueChange={(value) => {
                  if (value !== null) onWorkloadChange(value);
                }}
                disabled={selectionLoading}
              >
                <SelectTrigger className="h-11 w-full rounded-lg border-border bg-background text-sm shadow-none focus:ring-1 focus:ring-ring">
                  <SelectValue
                    placeholder={
                      selectionLoading
                        ? "Loading workloads..."
                        : "Select a workload"
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {workloads.map((workload) => (
                    <SelectItem key={workload.id} value={workload.id}>
                      {workload.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectionLoading && (
                <p className="text-xs text-muted-foreground">
                  Loading available workloads...
                </p>
              )}

              {!selectionLoading && workloads.length === 0 && !error && (
                <p className="text-xs text-muted-foreground">
                  No active workloads are available.
                </p>
              )}

              {selectedWorkload && (
                <p className="text-xs text-muted-foreground">
                  Selected workload:{" "}
                  <span className="font-medium text-foreground">
                    {selectedWorkload.name}
                  </span>
                </p>
              )}
            </div>

            {/* Source bundle */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-medium text-foreground">
                  Source bundle
                </label>

                <span className="text-xs text-muted-foreground">
                  Verified bundles only
                </span>
              </div>

              <Select
                value={selectedBundleId}
                onValueChange={(value) => {
                  if (value !== null) onBundleChange(value);
                }}
                disabled={
                  !selectedWorkloadId ||
                  bundleLoading ||
                  verifiedBundles.length === 0
                }
              >
                <SelectTrigger className="h-11 w-full rounded-lg border-border bg-background text-sm shadow-none focus:ring-1 focus:ring-ring">
                  <SelectValue
                    placeholder={
                      !selectedWorkloadId
                        ? "Select a workload first"
                        : bundleLoading
                          ? "Loading source bundles..."
                          : "Select a verified bundle"
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {verifiedBundles.map((bundle) => (
                    <SelectItem key={bundle.id} value={bundle.id}>
                      {bundle.filename ?? "Unnamed bundle"} ·{" "}
                      {bundle.id.slice(0, 8)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {bundleLoading && (
                <p className="text-xs text-muted-foreground">
                  Loading source bundles...
                </p>
              )}

              {selectedWorkloadId &&
                !bundleLoading &&
                bundles.length === 0 &&
                !error && (
                  <p className="text-xs text-muted-foreground">
                    No source bundles are available for this workload.
                  </p>
                )}

              {selectedWorkloadId &&
                !bundleLoading &&
                bundles.length > 0 &&
                verifiedBundles.length === 0 &&
                !error && (
                  <p className="text-xs text-muted-foreground">
                    No verified bundles are available. Only verified bundles can
                    be deployed.
                  </p>
                )}

              {selectedBundle && (
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                  <p className="text-xs font-medium text-foreground">
                    Selected source bundle
                  </p>

                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    {selectedBundle.filename ?? "Unnamed bundle"}
                  </p>

                  <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">
                    {selectedBundle.id}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-destructive">{error}</p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="w-full shrink-0 sm:w-auto"
              >
                Retry
              </Button>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-6 pt-5">
            <Link
              href="/deployments"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </Link>

            <Button
              type="button"
              onClick={onContinue}
              disabled={!canContinue}
              className="w-auto min-w-28 btn-primary h-10 cursor-pointer"
            >
              Continue
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
