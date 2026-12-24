"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Clock3 } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent } from "@/components/ui/card";

import {
  DeploymentWorkload,
  type WorkloadDetails,
} from "@/components/deployments/deployment-workload";

import {
  DeploymentSource,
  type SourceType,
  type BundleSource,
} from "@/components/deployments/deployment-source";

import { DeploymentOptions } from "@/components/deployments/deployment-options";
import { apiRequest } from "@/lib/api";
import { fetchAllApiWorkloads, type ApiWorkload } from "@/lib/api/workloads";

import {
  DeploymentSourceSelector,
  type ApiSourceBundle,
} from "@/components/deployments/new-deployment/deployment-source-selector";

type SourceBundlesResponse = {
  data: {
    workload_id: string;
    source_bundles: ApiSourceBundle[];
    pagination: {
      limit: number;
      offset: number;
      has_more: boolean;
    };
  };
};

type GetWorkloadResponse = {
  data: {
    workload: ApiWorkload & {
      metadata: Record<string, unknown>;
    };
  };
};

type GetSourceBundleResponse = {
  data: {
    source_bundle: {
      id: string;
      workload_id: string;
      filename: string | null;
      checksum_sha256: string | null;
      project_root: string | null;
      status: string;
    };
  };
};

function formatLabel(value: string | null) {
  if (!value) return "Not configured";

  return value
    .split(/[_\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function NewDeploymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const workloadId = searchParams.get("workload_id");
  const sourceBundleId = searchParams.get("source_bundle_id");

  const hasPreselectedContext = Boolean(workloadId && sourceBundleId);
  const hasPartialContext = Boolean(workloadId) !== Boolean(sourceBundleId);

  const [workload, setWorkload] = useState<WorkloadDetails | null>(null);
  const [bundle, setBundle] = useState<BundleSource | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [selectionWorkloads, setSelectionWorkloads] = useState<ApiWorkload[]>(
    [],
  );
  const [selectedWorkloadId, setSelectedWorkloadId] = useState("");
  const [selectionBundles, setSelectionBundles] = useState<ApiSourceBundle[]>(
    [],
  );
  const [selectedBundleId, setSelectedBundleId] = useState("");
  const [selectionLoading, setSelectionLoading] = useState(true);
  const [bundleLoading, setBundleLoading] = useState(false);
  const [selectionError, setSelectionError] = useState("");
  const [selectionRetryCount, setSelectionRetryCount] = useState(0);

  const [sourceType, setSourceType] = useState<SourceType>("bundle");

  const [target, setTarget] = useState("auto");
  const [framework, setFramework] = useState("Vite");
  const [outputDirectory, setOutputDirectory] = useState("dist");

  // Load active workloads when the page is opened without preselected IDs.
  useEffect(() => {
    if (hasPreselectedContext || hasPartialContext) return;

    let cancelled = false;

    async function loadWorkloads() {
      try {
        setSelectionLoading(true);
        setSelectionError("");

        const response = await fetchAllApiWorkloads();

        if (!cancelled) {
          setSelectionWorkloads(
            response.filter((item) => item.status === "active"),
          );
        }
      } catch (err) {
        if (!cancelled) {
          setSelectionError(
            err instanceof Error ? err.message : "Unable to load workloads.",
          );
        }
      } finally {
        if (!cancelled) {
          setSelectionLoading(false);
        }
      }
    }

    loadWorkloads();

    return () => {
      cancelled = true;
    };
  }, [hasPreselectedContext, hasPartialContext, selectionRetryCount]);

  // Load source bundles for the selected workload.
  useEffect(() => {
    if (!selectedWorkloadId || hasPreselectedContext || hasPartialContext) {
      setSelectionBundles([]);
      setSelectedBundleId("");
      return;
    }

    let cancelled = false;

    async function loadBundles() {
      try {
        setBundleLoading(true);
        setSelectionError("");
        setSelectionBundles([]);
        setSelectedBundleId("");

        const allBundles: ApiSourceBundle[] = [];
        const limit = 100;
        let offset = 0;
        let hasMore = true;

        while (hasMore) {
          const response = await apiRequest<SourceBundlesResponse>(
            `/v1/source-bundles?workload_id=${encodeURIComponent(selectedWorkloadId)}&limit=${limit}&offset=${offset}`,
            { method: "GET" },
          );

          if (cancelled) return;

          if (response.data.workload_id !== selectedWorkloadId) {
            throw new Error(
              "The server returned bundles for an unexpected workload.",
            );
          }

          allBundles.push(...response.data.source_bundles);

          hasMore = response.data.pagination.has_more;
          offset += response.data.pagination.limit;

          if (response.data.source_bundles.length === 0) {
            break;
          }
        }

        if (!cancelled) {
          setSelectionBundles(allBundles);
        }
      } catch (err) {
        if (!cancelled) {
          setSelectionError(
            err instanceof Error
              ? err.message
              : "Unable to load source bundles.",
          );
        }
      } finally {
        if (!cancelled) {
          setBundleLoading(false);
        }
      }
    }

    loadBundles();

    return () => {
      cancelled = true;
    };
  }, [
    selectedWorkloadId,
    hasPreselectedContext,
    hasPartialContext,
    selectionRetryCount,
  ]);

  // Existing flow: validate workload and verified bundle by their IDs.
  const fetchDeploymentContext = useCallback(async () => {
    if (!hasPreselectedContext) {
      if (hasPartialContext) {
        setError("Both workload ID and source bundle ID are required.");
      }
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setWorkload(null);
    setBundle(null);

    try {
      const [workloadResponse, bundleResponse] = await Promise.all([
        apiRequest<GetWorkloadResponse>(
          `/v1/workloads/${encodeURIComponent(workloadId!)}`,
          { method: "GET" },
        ),
        apiRequest<GetSourceBundleResponse>(
          `/v1/source-bundles/${encodeURIComponent(sourceBundleId!)}`,
          { method: "GET" },
        ),
      ]);

      const apiWorkload = workloadResponse.data.workload;
      const apiBundle = bundleResponse.data.source_bundle;

      if (apiWorkload.id !== workloadId) {
        throw new Error("The server returned an unexpected workload.");
      }

      if (apiBundle.id !== sourceBundleId) {
        throw new Error("The server returned an unexpected source bundle.");
      }

      if (apiBundle.workload_id !== apiWorkload.id) {
        throw new Error(
          "The selected source bundle does not belong to this workload.",
        );
      }

      if (apiWorkload.status !== "active") {
        throw new Error("This workload is not active and cannot be deployed.");
      }

      if (apiBundle.status !== "verified") {
        throw new Error(
          `This source bundle is not verified. Current status: ${apiBundle.status}.`,
        );
      }

      setWorkload({
        name: apiWorkload.name,
        environment: formatLabel(apiWorkload.environment),
        provider: formatLabel(apiWorkload.provider),
        runtime: formatLabel(apiWorkload.runtime_target),
        revision: `Revision ${apiWorkload.config_revision}`,
      });

      setBundle({
        id: apiBundle.id,
        fileName: apiBundle.filename ?? "Unnamed bundle",
        rootDirectory: apiBundle.project_root ?? ".",
        checksum: apiBundle.checksum_sha256 ?? "Unavailable",
        verified: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load deployment details.",
      );
    } finally {
      setLoading(false);
    }
  }, [workloadId, sourceBundleId, hasPreselectedContext, hasPartialContext]);

  useEffect(() => {
    fetchDeploymentContext();
  }, [fetchDeploymentContext, retryCount]);

  const verifiedBundles = selectionBundles.filter(
    (item) => item.status === "verified",
  );

  const selectedWorkload = selectionWorkloads.find(
    (item) => item.id === selectedWorkloadId,
  );

  const cardClass =
    "rounded-xl border border-border bg-card text-card-foreground shadow-none";

  const sourceReady = sourceType === "bundle" && bundle?.verified === true;

  const handleContinueSelection = () => {
    const selectedBundle = verifiedBundles.find(
      (item) => item.id === selectedBundleId,
    );

    if (!selectedWorkload || !selectedBundle) return;

    const query = new URLSearchParams({
      workload_id: selectedWorkload.id,
      source_bundle_id: selectedBundle.id,
    });

    router.push(`/deployments/new?${query.toString()}`);
  };

  const handleCreateDeployment = () => {
    if (!sourceReady || !workloadId || !sourceBundleId) return;

    const query = new URLSearchParams({
      workload_id: workloadId,
      source_bundle_id: sourceBundleId,
    });

    router.push(`/deployments/new/pre-flight?${query.toString()}`);
  };

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="w-full">
          <header className="mb-6">
            <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-[28px]">
              New deployment
            </h1>

            <p className="app-page-description mt-1.5 text-sm leading-relaxed">
              Deploy a verified bundle or a pinned GitHub commit to Cloudflare.
            </p>
          </header>

          {!hasPreselectedContext && !hasPartialContext ? (
            <DeploymentSourceSelector
              workloads={selectionWorkloads}
              selectedWorkloadId={selectedWorkloadId}
              bundles={selectionBundles}
              selectedBundleId={selectedBundleId}
              selectionLoading={selectionLoading}
              bundleLoading={bundleLoading}
              error={selectionError}
              onWorkloadChange={(id) => {
                setSelectedWorkloadId(id);
                setSelectedBundleId("");
                setSelectionBundles([]);
                setSelectionError("");
              }}
              onBundleChange={setSelectedBundleId}
              onRetry={() => setSelectionRetryCount((count) => count + 1)}
              onContinue={handleContinueSelection}
            />
          ) : loading ? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <p className="text-sm text-muted-foreground">
                Loading workload and source bundle...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4">
              <p className="max-w-lg text-center text-sm text-destructive">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
              >
                Try again
              </button>

              <Link
                href="/deployments"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Back to deployments
              </Link>
            </div>
          ) : workload && bundle ? (
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_350px] lg:gap-5">
              <div className="min-w-0 space-y-4 sm:space-y-5">
                <DeploymentWorkload workload={workload} />

                <DeploymentSource
                  sourceType={sourceType}
                  onSourceTypeChange={setSourceType}
                  bundle={bundle}
                  githubConnected={false}
                  githubSource={null}
                />

                <DeploymentOptions
                  target={target}
                  onTargetChange={setTarget}
                  framework={framework}
                  onFrameworkChange={setFramework}
                  outputDirectory={outputDirectory}
                  onOutputDirectoryChange={setOutputDirectory}
                />

                <Card className="rounded-xl border border-[#F5A524]/20 bg-[#FFF6E5] text-[#9A5B00] shadow-none dark:border-[#F5A524]/20 dark:bg-[#1F1607] dark:text-[#F5A524]">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Clock3 className="mt-0.5 size-4 shrink-0 text-[#9A5B00] dark:text-[#F5A524]" />

                      <div>
                        <p className="text-[13px] font-semibold text-[#9A5B00] dark:text-[#F5A524]">
                          Production deployments wait for approval
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          After you create it, an eligible admin other than you
                          must approve before analysis and build start.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex flex-wrap items-center gap-5 pt-0.5">
                  <button
                    type="button"
                    disabled={!sourceReady}
                    onClick={handleCreateDeployment}
                    className="btn-primary flex h-10 cursor-pointer items-center justify-center px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Run pre-flight checks
                  </button>

                  <Link
                    href="/deployments"
                    className="cursor-pointer text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Cancel
                  </Link>
                </div>
              </div>

              <Card className={`${cardClass} lg:sticky lg:top-6`}>
                <CardContent className="p-4 sm:p-5">
                  <h2 className="text-[15px] font-semibold text-card-foreground">
                    Request
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    POST /v1/preflights creates a pre-deployment analysis for
                    the selected workload and verified source bundle.
                  </p>

                  <div className="mt-3 space-y-1 wrap-break-word rounded-lg border border-border bg-muted p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                    <p>workload_id</p>
                    <p>{workloadId}</p>
                    <p className="pt-2">source_bundle_id</p>
                    <p>{bundle.id}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      </section>
    </AppLayout>
  );
}

export default function NewDeploymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
          Loading deployment setup...
        </div>
      }
    >
      <NewDeploymentContent />
    </Suspense>
  );
}
