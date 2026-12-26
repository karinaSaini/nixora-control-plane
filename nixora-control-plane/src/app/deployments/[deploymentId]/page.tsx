"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { fetchDeploymentApprovals } from "@/lib/api/approvals";

import { AppLayout } from "@/components/layout/app-layout";
import { DeploymentHeader } from "@/components/deployments/detail/deployment-header";
import { DeploymentStatusBanner } from "@/components/deployments/detail/deployment-status-banner";
import {
  DeploymentDetailTabs,
  type DeploymentTab,
} from "@/components/deployments/detail/deployment-detail-tabs";
import { DeploymentSiteUrl } from "@/components/deployments/detail/deployment-site-url";
import { DeploymentSnapshot } from "@/components/deployments/detail/deployment-snapshot";
import { DeploymentWorkflow } from "@/components/deployments/detail/deployment-workflow";
import {
  DeploymentSecurityChecks,
  type SecurityCheckStatus,
} from "@/components/deployments/detail/deployment-security-checks";
import { DeploymentDetailSkeleton } from "@/components/deployments/detail/deployment-detail-skeleton";
import { DeploymentReleaseChanges } from "@/components/deployments/detail/deployment-release-changes";
import { fetchAllApiWorkloads } from "@/lib/api/workloads";
import { DeploymentLogs } from "@/components/deployments/detail/deployment-logs";
import {
  DeploymentEvents,
  type DeploymentEvent,
} from "@/components/deployments/detail/deployment-events";
import { DeploymentSteps } from "@/components/deployments/detail/deployment-steps";
import { streamDeploymentEvents } from "@/lib/api/deployment-events";

import {
  fetchDeploymentStep,
  fetchDeploymentWorkflowStep,
  type ClientBundleScanReport,
  type DeploymentStep,
  type DeploymentWorkflowStep,
  type ReleaseDiffReport,
} from "@/lib/api/deployment-steps";
import { apiRequest } from "@/lib/api";

type DeploymentStatus =
  | "awaiting_approval"
  | "queued"
  | "analyzing"
  | "planning"
  | "building"
  | "scanning"
  | "deploying"
  | "verifying"
  | "success"
  | "failed"
  | "cancelled";

type BackendDeploymentStatus =
  | "awaiting_approval"
  | "queued"
  | "analyzing"
  | "planning"
  | "building"
  | "deploying"
  | "verifying"
  | "succeeded"
  | "failed"
  | "cancelled";

type DeploymentSource = {
  kind?: "bundle" | "github";
  id?: string;
  repository?: string;
  commit_sha?: string;
  fingerprint?: string;
  manifest?: Record<string, unknown>;
};

type DeploymentSnapshotData = {
  provider?: string;
  runtime?: string;
  region?: string;
  environment?: string;
  workload_type?: string;
  plan_version?: string;
  source?: DeploymentSource;
};

type DeploymentResult = {
  deployment_type?: string;
  provider?: string;
  product?: string;
  resource_name?: string;
  url?: string;
  status?: string;
  health?: {
    status?: string;
    url?: string;
    reason?: string;
    failure_code?: string;
    message?: string;
  };
};

type DeploymentRecord = {
  id: string;
  workload_id: string;
  status: BackendDeploymentStatus;
  state_version: number;
  operation_id: string;
  config_revision?: number | null;
  source_fingerprint?: string | null;
  snapshot?: DeploymentSnapshotData | null;
  failure_code?: string | null;
  result?: DeploymentResult | null;
  created_at?: string | null;
  updated_at?: string | null;
};

type DeploymentDetailResponse = {
  deployment: DeploymentRecord;
  events: DeploymentEvent[];
};

type ApiEnvelope<T> = {
  data: T;
};

type ComparisonStatus =
  | "compared"
  | "partial"
  | "no_baseline"
  | "comparing"
  | "waiting"
  | "failed"
  | "error";

function mapDeploymentStatus(
  status: BackendDeploymentStatus,
): DeploymentStatus {
  return status === "succeeded" ? "success" : status;
}

function mapSecurityCheckStatus(
  step: DeploymentWorkflowStep | undefined,
  report: ClientBundleScanReport | null,
  failureCode?: string | null,
): SecurityCheckStatus {
  if (step?.status === "running") {
    return "running";
  }

  if (report) {
    switch (report.status) {
      case "passed":
        return "passed";

      case "warnings":
        return report.policy_action === "report_only"
          ? "report_only"
          : "warnings";

      case "blocked":
        return "blocked";

      case "unavailable":
        return "unavailable";

      case "skipped":
        return "skipped";
    }
  }

  if (failureCode === "CLIENT_BUNDLE_SECRET_DETECTED") {
    return "blocked";
  }

  if (failureCode === "CLIENT_BUNDLE_SCAN_UNAVAILABLE") {
    return "unavailable";
  }

  if (step?.status === "failed" || step?.status === "succeeded") {
    return "unavailable";
  }

  return "queued";
}

function formatDate(value?: string | null) {
  if (!value) return undefined;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return (
    date.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC"
  );
}

function getErrorStatus(error: unknown): number | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }

  return undefined;
}

function getStepErrorMessage(step: DeploymentStep): string {
  if (typeof step.error === "string") {
    return step.error;
  }

  if (
    typeof step.error === "object" &&
    step.error !== null &&
    "message" in step.error &&
    typeof step.error.message === "string"
  ) {
    return step.error.message;
  }

  return "The release comparison step failed.";
}

export default function DeploymentDetailPage() {
  const params = useParams<{ deploymentId: string }>();
  const router = useRouter();
  const deploymentId = params.deploymentId;

  const [data, setData] = useState<DeploymentDetailResponse | null>(null);
  const [workloadName, setWorkloadName] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approvalDeadline, setApprovalDeadline] = useState<string | null>(null);
  const [requestedBy, setRequestedBy] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DeploymentTab>("overview");

  const [releaseDiff, setReleaseDiff] = useState<ReleaseDiffReport | null>(
    null,
  );
  const [releaseStep, setReleaseStep] = useState<DeploymentStep | null>(null);
  const [workflowSteps, setWorkflowSteps] = useState<
    Record<string, DeploymentWorkflowStep>
  >({});
  const [comparisonStatus, setComparisonStatus] =
    useState<ComparisonStatus>("waiting");
  const [comparisonError, setComparisonError] = useState<string | null>(null);
  const [comparisonRefreshKey, setComparisonRefreshKey] = useState(0);
  const [workflowRefreshKey, setWorkflowRefreshKey] = useState(0);

  const fetchDeployment = useCallback(async () => {
    if (!deploymentId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest<ApiEnvelope<DeploymentDetailResponse>>(
        `/v1/deployments/${encodeURIComponent(deploymentId)}`,
      );

      setData(response.data);
      setWorkloadName(undefined);

      try {
        const workloads = await fetchAllApiWorkloads();

        const matchedWorkload = workloads.find(
          (workload) => workload.id === response.data.deployment.workload_id,
        );

        setWorkloadName(matchedWorkload?.name);
      } catch (workloadError) {
        console.error("Unable to load workload name:", workloadError);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load deployment details.",
      );
    } finally {
      setLoading(false);
    }
  }, [deploymentId]);

  const refreshDeployment = useCallback(async () => {
    if (!deploymentId) return;

    try {
      const response = await apiRequest<ApiEnvelope<DeploymentDetailResponse>>(
        `/v1/deployments/${encodeURIComponent(deploymentId)}`,
      );

      setData(response.data);
    } catch (err) {
      console.error("Unable to refresh deployment details:", err);
    }
  }, [deploymentId]);

  useEffect(() => {
    void fetchDeployment();
  }, [fetchDeployment]);

  useEffect(() => {
    if (!deploymentId || !data?.deployment) return;

    let cancelled = false;
    let lastEventId: string | null = null;
    let currentStatus: string = data.deployment.status;
    const controller = new AbortController();

    const isTerminal = (status: string) =>
      ["succeeded", "failed", "cancelled"].includes(status);

    const connect = async () => {
      while (!cancelled && !isTerminal(currentStatus)) {
        try {
          await streamDeploymentEvents(deploymentId, {
            lastEventId,
            signal: controller.signal,

            onEvent: (event) => {
              lastEventId = String(event.sequence);

              if (event.to_status) {
                currentStatus = event.to_status;

                setData((current) => {
                  if (!current) return current;

                  return {
                    ...current,
                    deployment: {
                      ...current.deployment,
                      status: event.to_status as BackendDeploymentStatus,
                    },
                    events: [
                      ...current.events.filter(
                        (item) =>
                          item.id !== event.event_id &&
                          item.sequence !== event.sequence,
                      ),
                      {
                        id: event.event_id,
                        sequence: event.sequence,
                        type: event.type,
                        from_status: event.from_status,
                        to_status: event.to_status,
                        payload: event.payload,
                        created_at: event.created_at,
                      },
                    ],
                  };
                });
              } else {
                setData((current) => {
                  if (!current) return current;

                  return {
                    ...current,
                    events: [
                      ...current.events.filter(
                        (item) =>
                          item.id !== event.event_id &&
                          item.sequence !== event.sequence,
                      ),
                      {
                        id: event.event_id,
                        sequence: event.sequence,
                        type: event.type,
                        from_status: event.from_status,
                        to_status: event.to_status,
                        payload: event.payload,
                        created_at: event.created_at,
                      },
                    ],
                  };
                });
              }

              void refreshDeployment();
              setWorkflowRefreshKey((value) => value + 1);
            },
          });
        } catch (err) {
          if (cancelled || controller.signal.aborted) return;

          const status = getErrorStatus(err);

          if ([401, 403, 404].includes(status ?? 0)) {
            console.error("Deployment event stream stopped:", err);
            return;
          }

          if (status === 410) {
            lastEventId = null;
            void refreshDeployment();
          } else {
            console.error("Deployment event stream disconnected:", err);
          }
        }

        if (cancelled || isTerminal(currentStatus)) return;

        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    };

    void connect();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [deploymentId, data?.deployment.id, refreshDeployment]);

  useEffect(() => {
    if (!deploymentId || !data?.deployment) {
      setApprovalDeadline(null);
      setRequestedBy(null);
      return;
    }

    let cancelled = false;

    async function loadApprovalDetails() {
      try {
        const approvals = await fetchDeploymentApprovals(deploymentId);

        const latestApproval = approvals[approvals.length - 1];
        const pendingApproval = approvals.find(
          (approval) => approval.status === "pending",
        );

        if (!cancelled) {
          setRequestedBy(latestApproval?.requester_name ?? null);
          setApprovalDeadline(
            data?.deployment.status === "awaiting_approval"
              ? (pendingApproval?.deadline_at ?? null)
              : null,
          );
        }
      } catch (err) {
        if (!cancelled) {
          setApprovalDeadline(null);
          setRequestedBy(null);
          console.error("Unable to load deployment approval details:", err);
        }
      }
    }

    void loadApprovalDetails();

    return () => {
      cancelled = true;
    };
  }, [deploymentId, data?.deployment]);

  useEffect(() => {
    if (!deploymentId) return;

    let cancelled = false;
    let attempts = 0;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const loadReleaseDiff = async () => {
      try {
        const result = await fetchDeploymentStep(deploymentId, "release_diff");

        if (cancelled) return;

        setReleaseStep(result);
        setComparisonError(null);

        if (result.status === "failed") {
          setReleaseDiff(null);
          setComparisonStatus("failed");
          setComparisonError(getStepErrorMessage(result));
          return;
        }

        if (result.status === "pending" || result.status === "running") {
          setComparisonStatus("comparing");
        } else {
          if (!result.output) {
            setReleaseDiff(null);
            setComparisonStatus("error");
            setComparisonError(
              "The release comparison step returned no report.",
            );
            return;
          }

          setReleaseDiff(result.output);
          setComparisonStatus(
            result.output.status === "ready"
              ? "compared"
              : result.output.status,
          );
          return;
        }
      } catch (err) {
        if (cancelled) return;

        if (getErrorStatus(err) === 404) {
          setComparisonStatus("waiting");
        } else {
          setReleaseDiff(null);
          setComparisonStatus("error");
          setComparisonError(
            err instanceof Error
              ? err.message
              : "Unable to load the release comparison.",
          );
          return;
        }
      }

      attempts += 1;

      if (attempts < 30) {
        timeout = setTimeout(loadReleaseDiff, 3000);
      } else {
        setComparisonStatus("error");
        setComparisonError(
          "The release comparison has not become available yet. Try again.",
        );
      }
    };

    setReleaseDiff(null);
    setReleaseStep(null);
    setComparisonError(null);
    setComparisonStatus("comparing");

    void loadReleaseDiff();

    return () => {
      cancelled = true;

      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [deploymentId, comparisonRefreshKey]);

  useEffect(() => {
    if (!deploymentId) return;

    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const stepNames = [
      "analyzer",
      "planner",
      "builder",
      "client_bundle_secret_scan",
      "cloudflare_deployer",
      "health_verifier",
    ];

    const isTerminal = ["succeeded", "failed", "cancelled"].includes(
      data?.deployment.status ?? "",
    );

    const loadWorkflowSteps = async () => {
      const results = await Promise.allSettled(
        stepNames.map((stepName) =>
          fetchDeploymentWorkflowStep(deploymentId, stepName),
        ),
      );

      if (cancelled) return;

      const updatedSteps: Record<string, DeploymentWorkflowStep> = {};

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          updatedSteps[stepNames[index]] = result.value;
        } else {
          const error = result.reason;

          if (getErrorStatus(error) !== 404) {
            console.error(
              `Unable to load deployment step ${stepNames[index]}:`,
              error,
            );
          }
        }
      });

      setWorkflowSteps((current) => ({
        ...current,
        ...updatedSteps,
      }));

      if (!cancelled && !isTerminal) {
        timeout = setTimeout(loadWorkflowSteps, 3000);
      }
    };

    void loadWorkflowSteps();

    return () => {
      cancelled = true;

      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [deploymentId, workflowRefreshKey, data?.deployment.status]);

  const handleCreateDeployment = () => {
    router.push("/deployments/new");
  };

  if (loading) {
    return (
      <AppLayout>
        <DeploymentDetailSkeleton />
      </AppLayout>
    );
  }

  if (error || !data?.deployment) {
    return (
      <AppLayout>
        <section className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-border bg-card p-6">
            <h1 className="text-base font-semibold text-foreground">
              Unable to load deployment
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {error ?? "Deployment details were not returned by the API."}
            </p>

            <button
              type="button"
              onClick={() => void fetchDeployment()}
              className="mt-4 rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-muted"
            >
              Try again
            </button>
          </div>
        </section>
      </AppLayout>
    );
  }

  const deployment = data.deployment;
  const snapshot = deployment.snapshot;
  const source = snapshot?.source;
  const result = deployment.result;

  const status = mapDeploymentStatus(deployment.status);

  const securityStep = workflowSteps["client_bundle_secret_scan"];

  const securityReport =
    securityStep?.output &&
    typeof securityStep.output === "object" &&
    !Array.isArray(securityStep.output)
      ? (securityStep.output as ClientBundleScanReport)
      : null;

  const securityStatus = mapSecurityCheckStatus(
    securityStep,
    securityReport,
    deployment.failure_code,
  );

  const sourceType =
    source?.kind === "github" || source?.kind === "bundle"
      ? source.kind
      : undefined;

  const sourceName = source?.repository ?? source?.id;

  const sourceReference =
    source?.commit_sha ?? source?.fingerprint ?? source?.id;

  const providerProduct = [result?.provider, result?.product]
    .filter(Boolean)
    .join(" · ");

  const deploymentUrl =
    typeof result?.url === "string" && result.url.length > 0
      ? result.url
      : undefined;

  const events = [...(data.events ?? [])].sort(
    (a, b) => a.sequence - b.sequence,
  );

  return (
    <AppLayout>
      <section className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <DeploymentHeader
          deploymentId={deploymentId}
          workloadName={workloadName}
          environment={snapshot?.environment}
          status={status}
          requestedBy={requestedBy ?? undefined}
          sourceType={sourceType}
          sourceRevision={source?.commit_sha ?? source?.id}
          target={result?.deployment_type}
          liveUpdatedAt={formatDate(deployment.updated_at)}
          deploymentUrl={deploymentUrl}
          onReviewApproval={() =>
            router.push(`/deployments/${deploymentId}/approval`)
          }
          onCreateDeployment={handleCreateDeployment}
          onRollback={() =>
            router.push(`/deployments/${deploymentId}/rollback`)
          }
        />

        <DeploymentStatusBanner
          status={status}
          decisionDeadline={approvalDeadline}
          onReviewApproval={() =>
            router.push(`/deployments/${deploymentId}/approval`)
          }
          onCreateDeployment={handleCreateDeployment}
        />

        <DeploymentDetailTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(340px,1fr)]">
            <div className="min-w-0 space-y-5">
              <DeploymentWorkflow
                status={status}
                workflowSteps={workflowSteps}
              />

              <DeploymentSecurityChecks
                status={securityStatus}
                report={securityReport}
                isDeploymentFailed={deployment.status === "failed"}
              />

              <DeploymentReleaseChanges
                comparisonStatus={comparisonStatus}
                report={releaseDiff}
                comparedAt={releaseStep?.finished_at ?? null}
                errorMessage={comparisonError}
                onViewChanges={() =>
                  router.push(`/deployments/${deploymentId}/release-changes`)
                }
                onRetry={() => setComparisonRefreshKey((value) => value + 1)}
              />

              {deployment.failure_code && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                  <p className="text-sm font-medium text-foreground">
                    Deployment failure code
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                    {deployment.failure_code}
                  </p>
                </div>
              )}

              {result?.health && (
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium text-foreground">
                    Health verification
                  </p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Status: {result.health.status ?? "Not available"}
                  </p>

                  {result.health.message && (
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {result.health.message}
                    </p>
                  )}

                  {result.health.failure_code && (
                    <p className="mt-2 break-all font-mono text-xs text-muted-foreground">
                      {result.health.failure_code}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-5">
              <DeploymentSiteUrl
                url={deploymentUrl}
                provider={providerProduct || undefined}
                status={status}
              />

              <DeploymentSnapshot
                workloadId={deployment.workload_id}
                sourceType={sourceType}
                sourceName={sourceName}
                sourceReference={sourceReference}
                target={result?.deployment_type}
                environment={snapshot?.environment}
                configRevision={
                  deployment.config_revision != null
                    ? String(deployment.config_revision)
                    : undefined
                }
                providerProduct={providerProduct || undefined}
                planVersion={snapshot?.plan_version}
                region={snapshot?.region}
              />
            </div>
          </div>
        )}

        {activeTab === "events" && (
          <DeploymentEvents events={events} formatDate={formatDate} />
        )}

        {activeTab === "logs" && (
          <DeploymentLogs
            deploymentId={deploymentId}
            deploymentStatus={deployment.status}
          />
        )}

        {activeTab === "steps" && (
          <DeploymentSteps
            workflowSteps={workflowSteps}
            releaseStep={releaseStep}
          />
        )}
      </section>
    </AppLayout>
  );
}
