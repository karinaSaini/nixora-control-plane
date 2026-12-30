"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

import { Skeleton } from "@/components/ui/skeleton";
import { WorkloadSelector } from "@/components/deployments/workload-selector";

import { ArrowRight, Clock3, ShieldCheck } from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  DeploymentWorkload,
  type WorkloadDetails,
} from "@/components/deployments/deployment-workload";

import {
  DeploymentSource,
  type SourceType,
  type BundleSource,
  type GitHubSource,
} from "@/components/deployments/deployment-source";

import { DeploymentOptions } from "@/components/deployments/deployment-options";
import { apiRequest } from "@/lib/api";
import { fetchAllApiWorkloads, type ApiWorkload } from "@/lib/api/workloads";
import { useDeploymentLimits } from "@/hooks/use-deployment-limits";

type ApiSourceBundle = {
  id: string;
  filename: string | null;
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

type GitHubConnectionsResponse = {
  data: {
    connections: {
      connection_id: string;
      account_login: string;
      status: string;
    }[];
  };
};

function formatLabel(value: string | null | undefined) {
  if (!value) return "Not configured";

  return value
    .split(/[_\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function NewDeploymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loading: deploymentLimitLoading, blocked: deploymentLimitBlocked, reason: deploymentLimitReason } = useDeploymentLimits();

  const selectedWorkloadId = searchParams.get("workload_id") ?? "";
  const initialBundleId = searchParams.get("source_bundle_id") ?? "";

  const githubSourceReferenceId =
    searchParams.get("github_source_reference_id") ?? "";

  const [workload, setWorkload] = useState<WorkloadDetails | null>(null);
  const [workloadLoading, setWorkloadLoading] = useState(true);
  const [workloadError, setWorkloadError] = useState("");

  const [availableWorkloads, setAvailableWorkloads] = useState<ApiWorkload[]>(
    [],
  );
  const [workloadsLoading, setWorkloadsLoading] = useState(false);
  const [workloadsError, setWorkloadsError] = useState("");

  const [bundles, setBundles] = useState<ApiSourceBundle[]>([]);
  const [selectedBundleId, setSelectedBundleId] = useState(initialBundleId);
  const [bundle, setBundle] = useState<BundleSource | null>(null);
  const [bundleLoading, setBundleLoading] = useState(false);
  const [bundleError, setBundleError] = useState("");

  const [sourceType, setSourceType] = useState<SourceType>(
    githubSourceReferenceId ? "github" : "bundle",
  );

  const [githubConnected, setGithubConnected] = useState(false);
  const [githubConnectionLoading, setGithubConnectionLoading] = useState(true);
  const [githubError, setGithubError] = useState("");

  const [sourceError, setSourceError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [target, setTarget] = useState("auto");
  const [framework, setFramework] = useState("Vite");
  const [outputDirectory, setOutputDirectory] = useState("dist");

  const cardClass =
    "rounded-xl border border-border bg-card text-card-foreground shadow-none";

  // Load available workloads when no workload context is provided.
  useEffect(() => {
    if (selectedWorkloadId) {
      setAvailableWorkloads([]);
      return;
    }

    let cancelled = false;

    async function loadAvailableWorkloads() {
      try {
        setWorkloadsLoading(true);
        setWorkloadsError("");

        const data = await fetchAllApiWorkloads();

        if (cancelled) return;

        setAvailableWorkloads(data.filter((item) => item.status === "active"));
      } catch (error) {
        if (!cancelled) {
          setWorkloadsError(
            error instanceof Error
              ? error.message
              : "Unable to load workloads.",
          );
        }
      } finally {
        if (!cancelled) {
          setWorkloadsLoading(false);
        }
      }
    }

    void loadAvailableWorkloads();

    return () => {
      cancelled = true;
    };
  }, [selectedWorkloadId]);

  // Load workload details from the workload context in the URL.
  useEffect(() => {
    if (!selectedWorkloadId) {
      setWorkload(null);
      setWorkloadError("");
      setWorkloadLoading(false);
      return;
    }

    let cancelled = false;

    async function loadWorkload() {
      try {
        setWorkloadLoading(true);
        setWorkloadError("");

        const response = await apiRequest<GetWorkloadResponse>(
          `/v1/workloads/${encodeURIComponent(selectedWorkloadId)}`,
          { method: "GET" },
        );

        if (cancelled) return;

        const item = response.data.workload;

        if (item.id !== selectedWorkloadId) {
          throw new Error("The server returned an unexpected workload.");
        }

        if (item.status !== "active") {
          throw new Error(
            "This workload is not active and cannot be deployed.",
          );
        }

        setWorkload({
          name: item.name,
          environment: formatLabel(item.environment),
          provider: formatLabel(item.provider),
          runtime: formatLabel(item.runtime_target),
          revision: `Revision ${item.config_revision}`,
        });
      } catch (err) {
        if (!cancelled) {
          setWorkload(null);
          setWorkloadError(
            err instanceof Error
              ? err.message
              : "Unable to load workload details.",
          );
        }
      } finally {
        if (!cancelled) setWorkloadLoading(false);
      }
    }

    void loadWorkload();

    return () => {
      cancelled = true;
    };
  }, [selectedWorkloadId, retryCount]);

  // Load source bundles for the current workload.
  useEffect(() => {
    if (!selectedWorkloadId) {
      setBundles([]);
      setSelectedBundleId("");
      setBundle(null);
      setBundleLoading(false);
      return;
    }

    let cancelled = false;

    async function loadBundles() {
      try {
        setBundleLoading(true);
        setBundleError("");
        setBundles([]);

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

          if (response.data.source_bundles.length === 0) break;
        }

        if (!cancelled) {
          setBundles(allBundles);

          if (
            selectedBundleId &&
            !allBundles.some(
              (item) =>
                item.id === selectedBundleId && item.status === "verified",
            )
          ) {
            setSelectedBundleId("");
            setBundle(null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setBundleError(
            err instanceof Error
              ? err.message
              : "Unable to load source bundles.",
          );
        }
      } finally {
        if (!cancelled) setBundleLoading(false);
      }
    }

    void loadBundles();

    return () => {
      cancelled = true;
    };
  }, [selectedWorkloadId, retryCount]);

  // Load the selected verified bundle details.
  useEffect(() => {
    if (!selectedBundleId || !selectedWorkloadId || sourceType !== "bundle") {
      setBundle(null);
      return;
    }

    let cancelled = false;

    async function loadBundleDetails() {
      try {
        setBundleLoading(true);
        setBundleError("");

        const response = await apiRequest<GetSourceBundleResponse>(
          `/v1/source-bundles/${encodeURIComponent(selectedBundleId)}`,
          { method: "GET" },
        );

        if (cancelled) return;

        const item = response.data.source_bundle;

        if (item.id !== selectedBundleId) {
          throw new Error("The server returned an unexpected source bundle.");
        }

        if (item.workload_id !== selectedWorkloadId) {
          throw new Error(
            "The selected source bundle does not belong to this workload.",
          );
        }

        if (item.status !== "verified") {
          throw new Error(
            `This source bundle is not verified. Current status: ${item.status}.`,
          );
        }

        setBundle({
          id: item.id,
          fileName: item.filename ?? "Unnamed bundle",
          rootDirectory: item.project_root ?? ".",
          checksum: item.checksum_sha256 ?? "Unavailable",
          verified: true,
        });
      } catch (err) {
        if (!cancelled) {
          setBundle(null);
          setBundleError(
            err instanceof Error
              ? err.message
              : "Unable to load source bundle details.",
          );
        }
      } finally {
        if (!cancelled) setBundleLoading(false);
      }
    }

    void loadBundleDetails();

    return () => {
      cancelled = true;
    };
  }, [selectedBundleId, selectedWorkloadId, sourceType, retryCount]);

  // Check whether the organization has an active GitHub connection.
  useEffect(() => {
    let cancelled = false;

    async function loadGitHubConnection() {
      try {
        setGithubConnectionLoading(true);
        setGithubError("");

        const response = await apiRequest<GitHubConnectionsResponse>(
          "/v1/source-providers/github/connections",
          { method: "GET" },
        );

        if (cancelled) return;

        setGithubConnected(
          response.data.connections.some(
            (connection) => connection.status === "active",
          ),
        );
      } catch (err) {
        if (!cancelled) {
          setGithubConnected(false);
          setGithubError(
            err instanceof Error
              ? err.message
              : "Unable to check GitHub connection.",
          );
        }
      } finally {
        if (!cancelled) setGithubConnectionLoading(false);
      }
    }

    void loadGitHubConnection();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const requiresProductionApproval = ["production", "prod"].includes(
    workload?.environment?.trim().toLowerCase() ?? "",
  );

  const verifiedBundles = bundles.filter((item) => item.status === "verified");

  const sourceReady =
    sourceType === "bundle"
      ? Boolean(bundle?.verified && bundle.id)
      : Boolean(githubSourceReferenceId);

  const githubSource: GitHubSource | null = githubSourceReferenceId
    ? {
        account: searchParams.get("github_account") ?? "Connected account",
        repository:
          searchParams.get("github_repository") ?? "GitHub repository",
        commitMessage: searchParams.get("github_commit_message") ?? "",
        committedAt: searchParams.get("github_committed_at") ?? "",
        sha: searchParams.get("github_commit_sha") ?? "",
        branch: searchParams.get("github_branch") ?? "",
        deploysTo: workload?.environment ?? "",
        sourceReferenceId: githubSourceReferenceId,
        fingerprint: searchParams.get("github_fingerprint") ?? "",
      }
    : null;

  const handleWorkloadSelect = (value: string | null) => {
    if (!value) return;

    const query = new URLSearchParams(searchParams.toString());

    query.set("workload_id", value);

    // A source selected for another workload must not carry over.
    query.delete("source_bundle_id");
    query.delete("github_source_reference_id");
    query.delete("github_account");
    query.delete("github_repository");
    query.delete("github_commit_message");
    query.delete("github_committed_at");
    query.delete("github_commit_sha");
    query.delete("github_branch");
    query.delete("github_fingerprint");

    router.replace(`/deployments/new?${query.toString()}`);
  };

  const handleSourceTypeChange = (nextType: SourceType) => {
    setSourceType(nextType);
    setBundleError("");
    setSourceError("");

    if (nextType === "bundle") {
      return;
    }

    setBundle(null);
  };

  const openGitHubWizard = () => {
    if (!selectedWorkloadId) {
      setSourceError("Workload context is missing.");
      return;
    }

    router.push(
      `/deployments/new/github-source?workload_id=${encodeURIComponent(selectedWorkloadId)}`,
    );
  };

  const handleCreateDeployment = () => {
    if (!selectedWorkloadId || !sourceReady) return;

    const query = new URLSearchParams({
      workload_id: selectedWorkloadId,
    });

    if (sourceType === "bundle" && bundle) {
      query.set("source_bundle_id", bundle.id);
    } else if (sourceType === "github" && githubSourceReferenceId) {
      query.set("github_source_reference_id", githubSourceReferenceId);
    } else {
      return;
    }

    router.push(`/deployments/new/pre-flight?${query.toString()}`);
  };

  const retry = () => {
    setRetryCount((count) => count + 1);
  };

  const showPageError = workloadError || sourceError;

  useEffect(() => {
    if (!deploymentLimitLoading && deploymentLimitBlocked) {
      router.replace(`/deployments?limit=${encodeURIComponent(deploymentLimitReason ?? "Deployment limit reached.")}`);
    }
  }, [deploymentLimitBlocked, deploymentLimitLoading, router]);

  if (deploymentLimitLoading || deploymentLimitBlocked) {
    return (
      <AppLayout>
        <section className="flex min-h-[calc(100dvh-64px)] items-center justify-center px-4 py-8">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card px-6 py-8 text-center shadow-sm">
            <div className="mx-auto mb-4 size-9 animate-spin rounded-full border-2 border-primary/20 border-t-primary" aria-hidden="true" />
            <p className="font-medium">{deploymentLimitLoading ? "Checking deployment availability" : "Deployment limit reached"}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {deploymentLimitLoading ? "Taking you back to deployments…" : deploymentLimitReason}
            </p>
          </div>
        </section>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="w-full">
          <header className="mb-6" data-onboarding="new-deployment-header">
            <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-[28px]">
              New deployment
            </h1>

            <p className="app-page-description mt-1.5 text-sm leading-relaxed">
              Deploy a verified bundle or a pinned GitHub commit to Cloudflare.
            </p>
          </header>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_350px] lg:gap-5">
            <div className="min-w-0 space-y-4 sm:space-y-5">
              {!selectedWorkloadId ? (
                <div data-onboarding="new-deployment-workload-selector">
                  <WorkloadSelector
                    workloads={availableWorkloads}
                    loading={workloadsLoading}
                    error={workloadsError}
                    onSelect={handleWorkloadSelect}
                    onCreateWorkload={() => router.push("/workloads/create")}
                  />
                </div>
              ) : workloadLoading ? (
                <div className="space-y-4 sm:space-y-5">
                  {/* Workload details skeleton */}
                  <Card className={cardClass}>
                    <CardContent className="space-y-4 p-4 sm:p-5">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-10 rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Skeleton className="h-12 rounded-lg" />
                        <Skeleton className="h-12 rounded-lg" />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Source selection skeleton */}
                  <Card className={cardClass}>
                    <CardContent className="space-y-4 p-4 sm:p-5">
                      <Skeleton className="h-5 w-36" />
                      <Skeleton className="h-4 w-64 max-w-full" />
                      <div className="grid grid-cols-2 gap-3">
                        <Skeleton className="h-20 rounded-lg" />
                        <Skeleton className="h-20 rounded-lg" />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Source bundle skeleton */}
                  <Card className={cardClass}>
                    <CardContent className="space-y-4 p-4 sm:p-5">
                      <Skeleton className="h-5 w-40" />
                      <Skeleton className="h-11 w-full rounded-lg" />
                    </CardContent>
                  </Card>

                  {/* Deployment options skeleton */}
                  <Card className={cardClass}>
                    <CardContent className="space-y-4 p-4 sm:p-5">
                      <Skeleton className="h-5 w-40" />
                      <Skeleton className="h-11 w-full rounded-lg" />
                      <Skeleton className="h-11 w-full rounded-lg" />
                    </CardContent>
                  </Card>
                </div>
              ) : workload ? (
                <>
                  <div data-onboarding="new-deployment-workload">
                    <DeploymentWorkload workload={workload} />
                  </div>

                  <div data-onboarding="new-deployment-source">
                    <DeploymentSource
                      sourceType={sourceType}
                      onSourceTypeChange={handleSourceTypeChange}
                      bundle={bundle}
                      githubConnected={githubConnected}
                      githubSource={githubSource}
                      onConnectGitHub={openGitHubWizard}
                      onChangeCommit={openGitHubWizard}
                    />
                  </div>

                  {sourceType === "bundle" && (
                    <Card
                      className={cardClass}
                      data-onboarding="new-deployment-bundle"
                    >
                      <CardContent className="space-y-4 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-1">
                            <h2 className="text-[15px] font-semibold">
                              Select source bundle
                            </h2>
                            <p className="text-xs text-muted-foreground">
                              Only verified bundles can be deployed.
                            </p>
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full bg-(--status-success)/10 px-2 py-0.5 text-[10px] font-medium text-(--status-success)">
                            <ShieldCheck className="size-3.5" />
                            {verifiedBundles.length} verified
                          </span>
                        </div>

                        <Select
                          value={selectedBundleId}
                          onValueChange={(value) => {
                            if (value !== null) setSelectedBundleId(value);
                          }}
                          disabled={
                            bundleLoading || verifiedBundles.length === 0
                          }
                        >
                          <SelectTrigger className="h-11 w-full cursor-pointer rounded-lg border-border bg-background text-sm shadow-none disabled:cursor-not-allowed">
                            <SelectValue
                              placeholder={
                                bundleLoading
                                  ? "Loading bundles..."
                                  : "Select a verified bundle"
                              }
                            />
                          </SelectTrigger>

                          <SelectContent>
                            {verifiedBundles.map((item) => (
                              <SelectItem
                                key={item.id}
                                value={item.id}
                                className="cursor-pointer"
                              >
                                {item.filename ?? "Unnamed bundle"} ·{" "}
                                {item.id.slice(0, 8)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {bundleLoading && (
                          <p className="text-xs text-muted-foreground">
                            Loading source bundles...
                          </p>
                        )}

                        {!bundleLoading && bundles.length === 0 && (
                          <p className="text-xs text-muted-foreground">
                            No source bundles are available for this workload.
                          </p>
                        )}

                        {!bundleLoading &&
                          bundles.length > 0 &&
                          verifiedBundles.length === 0 && (
                            <p className="text-xs text-muted-foreground">
                              No verified bundles are available for this
                              workload.
                            </p>
                          )}

                        {bundle && (
                          <div className="rounded-lg border border-border bg-muted/40 p-3">
                            <p className="text-xs font-medium">
                              Selected source bundle
                            </p>
                            <p className="mt-1 break-all text-sm text-muted-foreground">
                              {bundle.fileName}
                            </p>
                            <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">
                              {bundle.id}
                            </p>
                          </div>
                        )}

                        {bundleError && (
                          <div
                            role="alert"
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                          >
                            <p className="text-sm text-destructive">
                              {bundleError}
                            </p>
                            <button
                              type="button"
                              onClick={retry}
                              className="text-sm font-medium text-foreground underline underline-offset-4"
                            >
                              Retry
                            </button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {sourceType === "github" && (
                    <Card className={cardClass}>
                      <CardContent className="space-y-3 p-4 sm:p-5">
                        <h2 className="text-[15px] font-semibold">
                          GitHub source
                        </h2>

                        {githubConnectionLoading ? (
                          <p className="text-sm text-muted-foreground">
                            Checking GitHub connection...
                          </p>
                        ) : githubConnected ? (
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                              An active GitHub connection is available.
                            </p>
                            <button
                              type="button"
                              onClick={openGitHubWizard}
                              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-sm font-medium text-foreground transition-all duration-200 hover:bg-muted hover:text-primary active:scale-[0.98]"
                            >
                              Choose repository and commit
                              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                              Connect GitHub to select a repository, branch and
                              commit.
                            </p>
                            <button
                              type="button"
                              onClick={openGitHubWizard}
                              className="text-sm font-medium text-foreground underline underline-offset-4"
                            >
                              Connect GitHub
                            </button>
                          </div>
                        )}

                        {githubError && (
                          <p role="alert" className="text-sm text-destructive">
                            {githubError}
                          </p>
                        )}

                        {githubSourceReferenceId && (
                          <p className="break-all font-mono text-xs text-muted-foreground">
                            Source reference: {githubSourceReferenceId}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  <div data-onboarding="new-deployment-options">
                    <DeploymentOptions
                      target={target}
                      onTargetChange={setTarget}
                      framework={framework}
                      onFrameworkChange={setFramework}
                      outputDirectory={outputDirectory}
                      onOutputDirectoryChange={setOutputDirectory}
                    />
                  </div>
                  {requiresProductionApproval && (
                    <Card
                      data-onboarding="new-deployment-approval"
                      className="rounded-xl border border-[#F5A524]/20 bg-[#FFF6E5] text-[#9A5B00] shadow-none dark:border-[#F5A524]/20 dark:bg-[#1F1607] dark:text-[#F5A524]"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Clock3 className="mt-0.5 size-4 shrink-0 text-[#9A5B00] dark:text-[#F5A524]" />
                          <div>
                            <p className="text-[13px] font-semibold text-[#9A5B00] dark:text-[#F5A524]">
                              Production deployments wait for approval
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                              After you create it, an eligible admin other than
                              you must approve before analysis and build start.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div
                    data-onboarding="new-deployment-actions"
                    className="flex flex-wrap items-center gap-5 pt-0.5"
                  >
                    <button
                      type="button"
                      disabled={!sourceReady || bundleLoading}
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
                </>
              ) : (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                >
                  <p className="text-sm text-destructive">
                    {workloadError || "Unable to load workload details."}
                  </p>
                  <button
                    type="button"
                    onClick={retry}
                    className="text-sm font-medium text-foreground underline underline-offset-4"
                  >
                    Retry
                  </button>
                </div>
              )}

              {showPageError && workload && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                >
                  <p className="text-sm text-destructive">{showPageError}</p>
                  <button
                    type="button"
                    onClick={retry}
                    className="text-sm font-medium text-foreground underline underline-offset-4"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>

            <Card
              data-onboarding="new-deployment-summary"
              className={`${cardClass} lg:sticky lg:top-6`}
            >
              <CardContent className="p-4 sm:p-5">
                <h2 className="text-[15px] font-semibold text-card-foreground">
                  Deployment request
                </h2>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Deployment will use the workload context and selected source
                  reference for pre-flight checks.
                </p>

                <div className="mt-3 space-y-1 break-all rounded-lg border border-border bg-muted p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  <p>workload_id</p>
                  <p>{selectedWorkloadId || "Missing workload context"}</p>

                  <p className="pt-2">source_type</p>
                  <p>{sourceType}</p>

                  {sourceType === "bundle" ? (
                    <>
                      <p className="pt-2">source_bundle_id</p>
                      <p>{bundle?.id ?? "Not selected"}</p>
                    </>
                  ) : (
                    <>
                      <p className="pt-2">github_source_reference_id</p>
                      <p>{githubSourceReferenceId || "Not selected"}</p>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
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
