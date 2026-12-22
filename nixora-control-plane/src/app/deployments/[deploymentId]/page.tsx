"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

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
import { DeploymentDetailSkeleton } from "@/components/deployments/detail/deployment-detail-skeleton";
import { fetchAllApiWorkloads } from "@/lib/api/workloads";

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

type DeploymentEvent = {
  id: string;
  sequence: number;
  type: string;
  from_status?: string | null;
  to_status?: string | null;
  payload?: Record<string, unknown> | null;
  created_at?: string | null;
};

type DeploymentDetailResponse = {
  deployment: DeploymentRecord;
  events: DeploymentEvent[];
};

type ApiEnvelope<T> = {
  data: T;
};

function mapDeploymentStatus(
  status: BackendDeploymentStatus,
): DeploymentStatus {
  return status === "succeeded" ? "success" : status;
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

function formatEventPayload(payload?: Record<string, unknown> | null) {
  if (!payload || Object.keys(payload).length === 0) return null;

  return JSON.stringify(payload, null, 2);
}

export default function DeploymentDetailPage() {
  const params = useParams<{ deploymentId: string }>();
  const router = useRouter();
  const deploymentId = params.deploymentId;

  const [data, setData] = useState<DeploymentDetailResponse | null>(null);
  const [workloadName, setWorkloadName] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DeploymentTab>("overview");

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

  useEffect(() => {
    void fetchDeployment();
  }, [fetchDeployment]);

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
          sourceType={sourceType}
          sourceRevision={source?.commit_sha ?? source?.id}
          target={result?.deployment_type}
          liveUpdatedAt={formatDate(deployment.updated_at)}
          deploymentUrl={deploymentUrl}
          onReviewApproval={() =>
            router.push(`/deployments/${deploymentId}/approval`)
          }
          onCreateDeployment={handleCreateDeployment}
        />

        <DeploymentStatusBanner
          status={status}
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
              <DeploymentWorkflow status={status} />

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
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-sm font-semibold text-foreground">
                Deployment events
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Events recorded for this deployment.
              </p>
            </div>

            {events.length === 0 ? (
              <p className="py-5 text-sm text-muted-foreground">
                No deployment events are available yet.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {events.map((event) => {
                  const payloadText = formatEventPayload(event.payload);

                  return (
                    <div
                      key={event.id}
                      className="space-y-2 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="break-all text-sm font-medium text-foreground">
                            {event.type}
                          </p>

                          {(event.from_status || event.to_status) && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {event.from_status ?? "—"} →{" "}
                              {event.to_status ?? "—"}
                            </p>
                          )}
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-xs tabular-nums text-muted-foreground">
                            #{event.sequence}
                          </p>
                          {event.created_at && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {formatDate(event.created_at)}
                            </p>
                          )}
                        </div>
                      </div>

                      {payloadText && (
                        <pre className="overflow-x-auto rounded-lg bg-muted/60 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                          {payloadText}
                        </pre>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "logs" && (
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="text-sm font-medium text-foreground">
              Deployment logs
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Log data is not connected yet.
            </p>
          </div>
        )}

        {activeTab === "steps" && (
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="text-sm font-medium text-foreground">
              Deployment steps
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Step data will be connected through the deployment step API.
            </p>
          </div>
        )}
      </section>
    </AppLayout>
  );
}
