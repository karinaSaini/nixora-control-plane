"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Copy,
  ExternalLink,
  File,
  Globe,
  LoaderCircle,
  Settings2,
  XCircle,
  Upload,
  Archive,
} from "lucide-react";

import { fetchApiDeployment, type ApiDeployment } from "@/lib/api/deployments";

import { AppLayout } from "@/components/layout/app-layout";
import { DeleteWorkloadDialog } from "@/components/workloads/delete-workload-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest, ApiError } from "@/lib/api";
import type { Workload } from "@/lib/types/workload";
import { WorkloadDetailsLoadingSkeleton } from "@/components/workloads/workload-details-loading-skeleton";
import { RecentDeployments } from "@/components/workloads/recent-deployments";

type Tab = "overview" | "sources" | "configuration";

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

type WorkloadDetailsResponse = {
  data: {
    workload: ApiWorkload;
  };
};

type ApiSourceBundle = {
  id: string;
  filename: string;
  project_root: string;
  status: string;
};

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

function mapApiWorkload(item: ApiWorkload): Workload {
  const updatedTimestamp = item.updated_at
    ? new Date(item.updated_at).getTime()
    : 0;

  return {
    id: item.id,
    name: item.name,
    type: workloadTypeLabels[item.type] ?? "Frontend app",
    environment: item.environment,
    provider:
      [item.provider, item.runtime_target]
        .filter((value): value is string => Boolean(value))
        .filter((value, index, values) => values.indexOf(value) === index)
        .join(" / ") || "—",
    deployment: item.latest_deployment_id ?? "—",
    updatedAt: item.updated_at
      ? new Intl.DateTimeFormat("en", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(item.updated_at))
      : "Not updated",
    updatedTimestamp: Number.isNaN(updatedTimestamp) ? 0 : updatedTimestamp,
    status: item.status === "archived" ? "Archived" : "Ready",
    configurationRevision: item.config_revision,
    archivedAt: item.archived_at ?? undefined,
  };
}

export default function WorkloadDetailsPage() {
  const params = useParams<{ workloadId: string }>();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [apiWorkload, setApiWorkload] = useState<ApiWorkload | null>(null);
  const [activeDeployment, setActiveDeployment] =
    useState<ApiDeployment | null>(null);
  const [activeDeploymentError, setActiveDeploymentError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);

  const [sourceBundles, setSourceBundles] = useState<ApiSourceBundle[]>([]);
  const [isSourceBundlesLoading, setIsSourceBundlesLoading] = useState(true);
  const [sourceBundlesError, setSourceBundlesError] = useState("");

  const [sourceBundlesOffset, setSourceBundlesOffset] = useState(0);
  const [hasMoreSourceBundles, setHasMoreSourceBundles] = useState(false);

  const SOURCE_BUNDLES_PAGE_SIZE = 10;

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchWorkload() {
      try {
        setIsLoading(true);
        setLoadError("");
        setIsNotFound(false);
        setApiWorkload(null);

        const response = await apiRequest<WorkloadDetailsResponse>(
          `/v1/workloads/${encodeURIComponent(params.workloadId)}`,
        );

        if (!cancelled) {
          setApiWorkload(response.data.workload);
        }
      } catch (error) {
        if (!cancelled) {
          if (error instanceof ApiError && error.status === 404) {
            setIsNotFound(true);
          } else {
            setLoadError(
              error instanceof Error
                ? error.message
                : "Unable to load workload details.",
            );
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchWorkload();

    return () => {
      cancelled = true;
    };
  }, [params.workloadId]);

  useEffect(() => {
    let cancelled = false;

    async function refreshWorkload() {
      try {
        const response = await apiRequest<WorkloadDetailsResponse>(
          `/v1/workloads/${encodeURIComponent(params.workloadId)}`,
        );

        if (!cancelled) {
          setApiWorkload(response.data.workload);
        }
      } catch {
        // Keep the last successfully loaded workload data.
      }
    }

    const intervalId = window.setInterval(refreshWorkload, 10_000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [params.workloadId]);

  useEffect(() => {
    const deploymentId = apiWorkload?.latest_deployment_id;

    if (!deploymentId) {
      setActiveDeployment(null);
      setActiveDeploymentError("");
      return;
    }

    let cancelled = false;

    async function loadActiveDeployment() {
      try {
        setActiveDeploymentError("");

        const deployment = await fetchApiDeployment(deploymentId!);

        if (!cancelled) {
          setActiveDeployment(deployment);
        }
      } catch (error) {
        if (!cancelled) {
          setActiveDeployment(null);
          setActiveDeploymentError(
            error instanceof Error
              ? error.message
              : "Unable to load active deployment.",
          );
        }
      }
    }

    loadActiveDeployment();

    return () => {
      cancelled = true;
    };
  }, [apiWorkload?.latest_deployment_id]);

  // Fetch actual source bundles for the current workload.
  useEffect(() => {
    let cancelled = false;

    async function fetchSourceBundles() {
      try {
        setIsSourceBundlesLoading(true);
        setSourceBundlesError("");
        setSourceBundles([]);
        setHasMoreSourceBundles(false);

        const response = await apiRequest<SourceBundlesResponse>(
          `/v1/source-bundles?workload_id=${encodeURIComponent(params.workloadId)}&limit=${SOURCE_BUNDLES_PAGE_SIZE}&offset=${sourceBundlesOffset}`,
        );

        if (!cancelled) {
          setSourceBundles(response.data.source_bundles);
          setHasMoreSourceBundles(response.data.pagination.has_more);
        }
      } catch (error) {
        if (!cancelled) {
          setSourceBundlesError(
            error instanceof Error
              ? error.message
              : "Unable to load source bundles.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsSourceBundlesLoading(false);
        }
      }
    }

    fetchSourceBundles();

    return () => {
      cancelled = true;
    };
  }, [params.workloadId, sourceBundlesOffset]);

  const workload = apiWorkload ? mapApiWorkload(apiWorkload) : null;
  const overviewSourceBundles = sourceBundles.slice(0, 5);

  const activeSource = activeDeployment?.snapshot?.source;
  const activeResult = activeDeployment?.result;

  const activeDeploymentUrl = activeResult?.url ?? "";

  const activeProviderLabel =
    [activeResult?.provider, activeResult?.product]
      .filter(Boolean)
      .join(" · ") || "Provider not available";

  const activeDeploymentDate =
    activeDeployment?.updated_at ?? activeDeployment?.created_at;

  const activeDeploymentDateLabel = activeDeploymentDate
    ? `${new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      }).format(new Date(activeDeploymentDate))} UTC`
    : "Date unavailable";

  // The current detail API does not return active_operation.
  // Keep this false until a backend endpoint provides that information.
  const isOperationInProgress = false;

  function showMessage(text: string) {
    setMessage(text);
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedFile(file.name);
    showMessage(
      `${file.name} selected. Upload workflow will be connected later.`,
    );

    event.target.value = "";
  }

  async function copySiteUrl() {
    if (!activeDeploymentUrl) return;

    try {
      await navigator.clipboard.writeText(activeDeploymentUrl);
      showMessage("Site URL copied to clipboard.");
    } catch {
      showMessage("Unable to copy the URL in this browser.");
    }
  }

  function openSite() {
    if (!activeDeploymentUrl) return;

    window.open(activeDeploymentUrl, "_blank", "noopener,noreferrer");
  }

  if (isLoading) {
    return (
      <AppLayout>
        <PageContainer>
          <WorkloadDetailsLoadingSkeleton />
        </PageContainer>
      </AppLayout>
    );
  }

  if (isNotFound || !workload || !apiWorkload) {
    return (
      <AppLayout>
        <PageContainer>
          <div className="flex flex-1 items-center justify-center">
            <Card className="w-full rounded-xl border-border bg-card px-5 py-12 text-center shadow-none">
              <h1 className="text-base font-semibold text-card-foreground">
                Workload not found
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                This workload may have been removed or the URL is incorrect.
              </p>
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => router.push("/workloads")}
              >
                Back to workloads
              </Button>
            </Card>
          </div>
        </PageContainer>
      </AppLayout>
    );
  }

  if (loadError) {
    return (
      <AppLayout>
        <PageContainer>
          <div className="flex flex-1 items-center justify-center">
            <Card className="w-full rounded-xl border-border bg-card px-5 py-12 text-center shadow-none">
              <CircleAlert className="mx-auto size-6 text-destructive" />
              <h1 className="mt-3 text-base font-semibold text-card-foreground">
                Unable to load workload
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">{loadError}</p>
              <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={() => router.push("/workloads")}
                >
                  Back to workloads
                </Button>
                <Button onClick={() => window.location.reload()}>
                  Try again
                </Button>
              </div>
            </Card>
          </div>
        </PageContainer>
      </AppLayout>
    );
  }

  if (workload.type !== "Frontend app") {
    return (
      <AppLayout>
        <PageContainer>
          <div className="flex flex-1 items-center justify-center">
            <Card className="w-full rounded-xl border-border bg-card px-5 py-12 text-center shadow-none">
              <h1 className="text-base font-semibold text-card-foreground">
                Frontend App workload only
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                This detail layout is currently designed for Frontend App
                workloads.
              </p>
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => router.push("/workloads")}
              >
                Back to workloads
              </Button>
            </Card>
          </div>
        </PageContainer>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageContainer>
        {/* Workload header */}
        <section
          data-onboarding="workload-header"
          className="flex min-w-0 flex-col gap-5"
        >
          <div className="flex min-w-0 flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="wrap-break-word text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {workload.name}
                </h1>
                <StatusBadge status={workload.status} />
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                <span>{workload.type}</span>
                <span>·</span>
                <span>{apiWorkload.provider || "Provider not specified"}</span>
                <span>·</span>
                <span>{workload.environment}</span>
              </div>

              <div className="mt-2">
                <MetaChip>
                  <Globe className="size-3.5" />
                  {apiWorkload.runtime_target || "Runtime not specified"}
                </MetaChip>
              </div>
            </div>

            <div
              data-onboarding="workload-actions"
              className="flex w-full flex-col gap-4 sm:flex-row xl:w-auto"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip,.tar,.gz,.tgz"
                className="hidden"
                onChange={handleFileChange}
              />

              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  router.push(
                    `/workloads/${encodeURIComponent(params.workloadId)}/sources/upload`,
                  )
                }
                className="h-10 w-full gap-2 sm:w-auto btn-surface cursor-pointer"
              >
                <Upload className="size-4" />
                Upload source bundle
              </Button>

              <Button
                type="button"
                disabled={isOperationInProgress}
                onClick={() => router.push("/deployments/new")}
                className="h-10 w-full gap-2 sm:w-auto btn-primary cursor-pointer"
              >
                New deployment
              </Button>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="advanced-tabs min-w-0 max-w-full overflow-x-auto">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "sources", label: "Sources" },
              { id: "configuration", label: "Configuration" },
            ] as { id: Tab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setMessage("");

                if (tab.id === "overview") {
                  setSourceBundlesOffset(0);
                }
              }}
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={`advanced-tab shrink-0 whitespace-nowrap ${
                activeTab === tab.id
                  ? "advanced-tab-active"
                  : "advanced-tab-inactive"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Frontend-only feedback */}
        {message && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-lg border border-[#7D57EF]/20 bg-[#7D57EF]/6 px-4 py-3 text-xs leading-relaxed text-[#A78BFA]"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Deployment in progress */}
        {isOperationInProgress && (
          <div className="mt-5 flex min-w-0 flex-col gap-4 rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex min-w-0 items-start gap-3">
              <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin text-blue-500" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Deployment is in progress
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  A deployment is building for this workload. New deployments
                  are unavailable until it finishes
                  (WORKLOAD_OPERATION_IN_PROGRESS).
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() =>
                showMessage("Deployment details will be available later.")
              }
              className="h-9 w-full shrink-0 sm:w-auto"
            >
              View deployment
            </Button>
          </div>
        )}

        {/* Overview tab */}
        {activeTab === "overview" && (
          <div className="mt-5 grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
            {/* Main column */}
            <div className="flex min-w-0 flex-col gap-5 order-last sm:order-0">
              {/* Active deployment */}
              <Card
                data-onboarding="workload-active-deployment"
                className="min-w-0 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none"
              >
                <SectionHeading
                  title="Active deployment"
                  description="Details for the deployment currently serving this workload."
                />

                <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                  {activeDeployment &&
                  activeDeployment.id === apiWorkload?.latest_deployment_id ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={activeDeployment.status} />

                        <span className="font-mono text-xs text-muted-foreground break-all">
                          {activeDeployment.id}
                        </span>

                        {activeSource?.kind === "bundle" && activeSource.id && (
                          <>
                            <span className="text-muted-foreground">·</span>
                            <span className="font-mono text-xs text-muted-foreground break-all">
                              {activeSource.id}
                            </span>
                          </>
                        )}

                        {activeSource?.repository && (
                          <>
                            <span className="text-muted-foreground">·</span>
                            <span className="font-mono text-xs text-muted-foreground">
                              {activeSource.repository}
                            </span>
                          </>
                        )}

                        {activeSource?.commit_sha && (
                          <>
                            <span className="text-muted-foreground">·</span>
                            <span className="font-mono text-xs text-muted-foreground">
                              {activeSource.commit_sha.slice(0, 7)}
                            </span>
                          </>
                        )}

                        <span className="text-muted-foreground">·</span>
                        <span className="text-xs text-muted-foreground">
                          config rev. {activeDeployment.config_revision}
                        </span>
                      </div>

                      <div className="mt-4 rounded-lg border border-border bg-background p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-muted-foreground">
                            Site URL
                          </span>

                          <span className="rounded-md border border-border bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">
                            {activeProviderLabel}
                          </span>
                        </div>

                        <div className="mt-3 flex min-w-0 items-start gap-2">
                          {activeDeploymentUrl ? (
                            <a
                              href={activeDeploymentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="break-all text-sm text-foreground transition-colors hover:text-[#A78BFA]"
                            >
                              {activeDeploymentUrl}
                            </a>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              Deployment URL not available.
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-xs text-muted-foreground">
                          {activeDeploymentDateLabel}
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <Button
                            type="button"
                            onClick={openSite}
                            disabled={!activeDeploymentUrl}
                            className="h-9 gap-2"
                          >
                            Open site
                            <ExternalLink className="size-3.5" />
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            onClick={copySiteUrl}
                            disabled={!activeDeploymentUrl}
                            className="h-9 gap-2"
                          >
                            <Copy className="size-3.5" />
                            Copy URL
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-lg border border-border bg-background p-4">
                      <p className="text-sm text-muted-foreground">
                        {activeDeploymentError
                          ? "Unable to load active deployment."
                          : apiWorkload?.latest_deployment_id
                            ? "Loading active deployment..."
                            : "No active deployment yet."}
                      </p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Recent deployments */}
              <RecentDeployments
                workloadId={params.workloadId}
                onViewAll={() => router.push("/deployments")}
              />

              {/* Danger zone */}
              {apiWorkload.status !== "archived" && (
                <DeleteWorkloadDialog
                  workloadId={apiWorkload.id}
                  workloadName={apiWorkload.name}
                />
              )}
            </div>

            {/* Side column */}
            <div className="flex min-w-0 flex-col gap-5">
              {/* Workload configuration */}
              <Card
                data-onboarding="workload-configuration"
                className="min-w-0 overflow-hidden rounded-xl border-border bg-card p-0"
              >
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <div>
                    <h2 className="text-sm font-semibold text-card-foreground">
                      Workload configuration
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Runtime and environment settings.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      router.push(
                        `/workloads/${encodeURIComponent(params.workloadId)}/configuration/edit`,
                      )
                    }
                    className="h-9 shrink-0 gap-1.5 px-2.5 btn-surface cursor-pointer"
                  >
                    <Settings2 className="size-3.5" />
                    Edit configuration
                  </Button>
                </div>

                <div className=" px-4 pb-2 sm:px-5">
                  <ConfigRow label="Type" value={apiWorkload.type} />
                  <ConfigRow
                    label="Provider"
                    value={apiWorkload.provider || "—"}
                  />
                  <ConfigRow
                    label="Runtime target"
                    value={apiWorkload.runtime_target || "—"}
                  />
                  <ConfigRow
                    label="Environment"
                    value={apiWorkload.environment}
                  />
                  <ConfigRow
                    label="Config revision"
                    value={String(apiWorkload.config_revision)}
                  />
                  <ConfigRow label="Workload ID" value={apiWorkload.id} mono />
                </div>
              </Card>

              {/* Source bundles */}
              <Card
                data-onboarding="workload-source-bundles"
                className="min-w-0 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none"
              >
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <div>
                    <h2 className="text-sm font-semibold text-card-foreground">
                      Source bundles
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Uploaded source packages.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("sources");
                      setMessage("");
                      setSourceBundlesOffset(0);
                    }}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#A78BFA] transition-colors hover:text-foreground cursor-pointer"
                  >
                    View all
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>

                <div className="border-t border-border">
                  {isSourceBundlesLoading ? (
                    <p className="px-4 py-4 text-xs text-muted-foreground sm:px-5">
                      Loading source bundles...
                    </p>
                  ) : sourceBundlesError ? (
                    <p className="px-4 py-4 text-xs text-red-400 sm:px-5">
                      {sourceBundlesError}
                    </p>
                  ) : sourceBundles.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-muted-foreground sm:px-5">
                      No source bundles uploaded yet.
                    </p>
                  ) : (
                    overviewSourceBundles.map((bundle) => (
                      <button
                        key={bundle.id}
                        type="button"
                        onClick={() =>
                          router.push(
                            `/workloads/${encodeURIComponent(params.workloadId)}/sources/${encodeURIComponent(bundle.id)}`,
                          )
                        }
                        className="flex w-full min-w-0 cursor-pointer flex-col gap-3 border-b border-border px-4 py-4 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7D57EF] last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                            <File className="size-4 text-muted-foreground" />
                          </div>

                          <div className="min-w-0">
                            <p
                              className="font-mono text-xs text-foreground"
                              title={bundle.id}
                            >
                              Bundle ID ·{" "}
                              {bundle.id.length > 16
                                ? `${bundle.id.slice(0, 8)}...${bundle.id.slice(-4)}`
                                : bundle.id}
                            </p>
                            <p className="mt-1 break-all text-xs text-muted-foreground">
                              {bundle.filename}
                            </p>
                            <p className="mt-1 break-all text-[11px] text-muted-foreground">
                              {bundle.project_root}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:shrink-0">
                          <StatusBadge status={bundle.status} />
                          <ChevronRight className="size-4 text-muted-foreground" />
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <div className="flex items-start gap-2 border-t border-border bg-muted/30 px-4 py-3 sm:px-5">
                  <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    GitHub sources aren&apos;t processed for frontend workloads
                    yet. Deploy from a verified bundle.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Sources tab */}
        {activeTab === "sources" && (
          <Card className="mt-5 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none">
            <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <h2 className="text-sm font-semibold text-card-foreground">
                  Source bundles
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Uploaded bundles and their verification status.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  router.push(
                    `/workloads/${encodeURIComponent(params.workloadId)}/sources/upload`,
                  )
                }
                className="h-10 w-full gap-2 sm:w-auto btn-surface cursor-pointer"
              >
                <Upload className="size-3.5" />
                Upload source bundle
              </Button>
            </div>

            <div className="border-t border-border">
              {isSourceBundlesLoading ? (
                <div className="divide-y divide-border">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex min-w-0 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="size-9 shrink-0 animate-pulse rounded-lg bg-muted" />

                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                          <div className="h-3 w-36 animate-pulse rounded bg-muted" />
                          <div className="h-3 w-48 max-w-full animate-pulse rounded bg-muted" />
                          <div className="h-2.5 w-32 max-w-full animate-pulse rounded bg-muted" />
                        </div>
                      </div>

                      <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
                    </div>
                  ))}
                </div>
              ) : sourceBundlesError ? (
                <p className="px-4 py-5 text-xs text-red-400 sm:px-5">
                  {sourceBundlesError}
                </p>
              ) : sourceBundles.length === 0 ? (
                <p className="px-4 py-5 text-xs text-muted-foreground sm:px-5">
                  No source bundles uploaded yet.
                </p>
              ) : (
                sourceBundles.map((bundle) => (
                  <button
                    key={bundle.id}
                    type="button"
                    onClick={() =>
                      router.push(
                        `/workloads/${encodeURIComponent(params.workloadId)}/sources/${encodeURIComponent(bundle.id)}`,
                      )
                    }
                    className="flex w-full min-w-0 cursor-pointer flex-col gap-3 border-b border-border px-4 py-4 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7D57EF] last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                        <File className="size-4 text-muted-foreground" />
                      </div>

                      <div className="min-w-0">
                        <p className="font-mono text-xs text-foreground">
                          {bundle.id}
                        </p>
                        <p className="mt-1 break-all text-xs text-muted-foreground">
                          {bundle.filename}
                        </p>
                        <p className="mt-1 break-all text-[11px] text-muted-foreground">
                          {bundle.project_root}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:shrink-0">
                      <StatusBadge status={bundle.status} />
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </div>
                  </button>
                ))
              )}
            </div>
            {(sourceBundlesOffset > 0 || hasMoreSourceBundles) && (
              <div className="flex items-center justify-center gap-3 border-t border-border px-4 py-4">
                <button
                  type="button"
                  disabled={sourceBundlesOffset === 0 || isSourceBundlesLoading}
                  onClick={() =>
                    setSourceBundlesOffset((current) =>
                      Math.max(0, current - SOURCE_BUNDLES_PAGE_SIZE),
                    )
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-muted/30 px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="size-4 rotate-180" />
                  Previous
                </button>

                <span className="flex h-11 min-w-14 items-center justify-center rounded-xl border border-border bg-background px-4 font-mono text-sm text-foreground">
                  {Math.floor(sourceBundlesOffset / SOURCE_BUNDLES_PAGE_SIZE) +
                    1}
                </span>

                <button
                  type="button"
                  disabled={!hasMoreSourceBundles || isSourceBundlesLoading}
                  onClick={() =>
                    setSourceBundlesOffset(
                      (current) => current + SOURCE_BUNDLES_PAGE_SIZE,
                    )
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-muted/30 px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}

            <div className="flex items-start gap-2 border-t border-border bg-muted/30 px-4 py-4 sm:px-5">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                GitHub sources aren&apos;t processed for frontend workloads yet.
                Deploy from a verified bundle.
              </p>
            </div>
          </Card>
        )}

        {/* Configuration tab */}
        {activeTab === "configuration" && (
          <Card className="mt-5 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none">
            <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <h2 className="text-sm font-semibold text-card-foreground">
                  Workload configuration
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Current configuration for this frontend workload.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  router.push(
                    `/workloads/${encodeURIComponent(params.workloadId)}/configuration/edit`,
                  )
                }
                className="h-10 w-full gap-2 sm:w-auto btn-surface cursor-pointer"
              >
                <Settings2 className="size-3.5" />
                Edit configuration
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-6 border-t border-border p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
              <InfoItem label="Workload name" value={workload.name} />
              <InfoItem label="Workload type" value={apiWorkload.type} />
              <InfoItem label="Provider" value={apiWorkload.provider || "—"} />
              <InfoItem
                label="Runtime target"
                value={apiWorkload.runtime_target || "—"}
              />
              <InfoItem label="Environment" value={apiWorkload.environment} />
              <InfoItem
                label="Configuration revision"
                value={String(apiWorkload.config_revision)}
              />
              <InfoItem label="Workload ID" value={apiWorkload.id} mono />
            </div>
          </Card>
        )}

        {selectedFile && (
          <p className="mt-3 break-all text-xs text-muted-foreground">
            Selected file: {selectedFile}
          </p>
        )}
      </PageContainer>
    </AppLayout>
  );
}

function PageContainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-360 flex-1 flex-col px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
      {children}
    </div>
  );
}

function MetaChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
      {children}
    </span>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="px-4 pb-4 pt-4 sm:px-5 sm:pt-5">
      <h2 className="text-sm font-semibold text-card-foreground">{title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = status.toLowerCase();

  const statusStyles: Record<string, string> = {
    ready: "bg-emerald-500/10 text-emerald-400",
    archived: "bg-muted/70 text-muted-foreground",
    succeeded: "bg-emerald-500/10 text-emerald-400",
    verified: "bg-emerald-500/10 text-emerald-400",
    building: "bg-blue-500/10 text-blue-400",
    failed: "bg-red-500/10 text-red-400",
    rejected: "bg-red-500/10 text-red-400",
    cancelled: "bg-muted/70 text-muted-foreground",
  };

  const Icon =
    normalizedStatus === "archived"
      ? Archive
      : normalizedStatus === "building"
        ? LoaderCircle
        : normalizedStatus === "failed" ||
            normalizedStatus === "rejected" ||
            normalizedStatus === "cancelled"
          ? XCircle
          : CheckCircle2;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
        statusStyles[normalizedStatus] ?? "bg-muted/70 text-muted-foreground"
      }`}
    >
      <Icon
        className={`size-3 ${
          normalizedStatus === "building" ? "animate-spin" : ""
        }`}
      />
      {status}
    </span>
  );
}

function ConfigRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 border-b border-border py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={`min-w-0 break-all text-left text-xs text-foreground sm:text-right ${
          mono ? "font-mono" : "font-medium"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function InfoItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p
        className={`mt-2 break-all text-sm text-foreground ${
          mono ? "font-mono text-xs" : "font-medium"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
