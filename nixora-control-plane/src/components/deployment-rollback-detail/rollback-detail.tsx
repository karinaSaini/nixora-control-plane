"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Info,
  LoaderCircle,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { fetchApiDeployment, type ApiDeployment } from "@/lib/api/deployments";
import { fetchRollback, type RollbackDetails } from "@/lib/api/rollbacks";

interface RollbackDetailProps {
  rollbackId: string;
}

type Tab = "Overview" | "Events" | "Logs";

type ApiDeploymentEvent = {
  id: string;
  sequence: number;
  type: string;
  from_status: string | null;
  to_status: string | null;
  payload: Record<string, unknown>;
  created_at: string | null;
};

type DeploymentDetailsResponse = {
  data: {
    deployment: ApiDeployment;
    events: ApiDeploymentEvent[];
  };
};

type RollbackPageData = {
  rollbackDetails: RollbackDetails;
  rollbackDeployment: ApiDeployment;
  sourceDeployment: ApiDeployment;
  targetDeployment: ApiDeployment;
  events: ApiDeploymentEvent[];
};

function formatStatus(status?: string | null) {
  if (!status) return "Not available";

  return status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString();
}

function getCommit(deployment: ApiDeployment) {
  return (
    deployment.snapshot?.source?.commit_sha ||
    deployment.source_fingerprint ||
    "Not available"
  );
}

export function RollbackDetail({ rollbackId }: RollbackDetailProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [data, setData] = useState<RollbackPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRollbackDetails() {
      try {
        setLoading(true);
        setError(null);

        const rollbackDetails = await fetchRollback(rollbackId);

        const sourceId = rollbackDetails.rollback.source_deployment_id;
        const targetId = rollbackDetails.rollback.target_deployment_id;
        const rollbackDeploymentId =
          rollbackDetails.rollback.rollback_deployment_id;

        const [sourceDeployment, targetDeployment, deploymentResponse] =
          await Promise.all([
            fetchApiDeployment(sourceId),
            fetchApiDeployment(targetId),
            apiRequest<DeploymentDetailsResponse>(
              `/v1/deployments/${encodeURIComponent(rollbackDeploymentId)}`,
            ),
          ]);

        if (cancelled) return;

        setData({
          rollbackDetails,
          sourceDeployment,
          targetDeployment,
          rollbackDeployment: deploymentResponse.data.deployment,
          events: [...deploymentResponse.data.events].sort(
            (a, b) => a.sequence - b.sequence,
          ),
        });
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load rollback details.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRollbackDetails();

    return () => {
      cancelled = true;
    };
  }, [rollbackId]);

  const rollback = data?.rollbackDetails.rollback;
  const rollbackDeployment = data?.rollbackDeployment;
  const sourceDeployment = data?.sourceDeployment;
  const targetDeployment = data?.targetDeployment;

  const status = rollback?.status || rollbackDeployment?.status;
  const isSucceeded = status === "succeeded";
  const isFailed = status === "failed";

  const environment =
    rollbackDeployment?.snapshot?.environment ||
    sourceDeployment?.snapshot?.environment ||
    "Not available";

  const provider =
    rollbackDeployment?.result?.provider ||
    rollbackDeployment?.snapshot?.provider ||
    sourceDeployment?.snapshot?.provider ||
    "Not available";

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-7xl items-center justify-center py-24">
        <div className="flex items-center gap-3 text-sm text-[#92929B]">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#B4A0FF]" />
          Loading rollback details...
        </div>
      </div>
    );
  }

  if (
    error ||
    !data ||
    !rollback ||
    !sourceDeployment ||
    !targetDeployment ||
    !rollbackDeployment
  ) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <div className="rounded-xl border border-[#7F1D1D]/40 bg-[#1F1010] p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-[#F87171]">
                Unable to load rollback
              </p>
              <p className="break-words text-sm text-[#D4A3A3]">
                {error || "Rollback details were not returned by the API."}
              </p>
              <p className="mt-2 break-all text-xs text-[#92929B]">
                Rollback ID: {rollbackId}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-6 sm:gap-7">
      {/* Breadcrumb and heading */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#92929B]">
          <span>Deployments</span>
          <span className="text-[#55555F]">/</span>
          <span>{sourceDeployment?.id || rollback.source_deployment_id}</span>
          <span className="text-[#55555F]">/</span>
          <span>{rollbackId}</span>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="break-all text-2xl font-semibold tracking-tight text-[#F4F4F5] sm:text-[28px]">
            Rollback {rollbackId}
          </h1>
          <p className="text-sm text-[#92929B]">
            Requested by {rollback.requested_by}
          </p>
        </div>
      </div>

      {/* Actual rollback status */}
      <div
        className={`flex items-start gap-3 rounded-xl p-4 sm:p-5 ${
          isSucceeded
            ? "bg-[#102016]"
            : isFailed
              ? "bg-[#1F1010]"
              : "bg-[#1F1607]"
        }`}
      >
        {isSucceeded ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#45D483]" />
        ) : isFailed ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
        ) : (
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A524]" />
        )}

        <div className="flex min-w-0 flex-col gap-1">
          <p
            className={`text-sm font-medium ${
              isSucceeded
                ? "text-[#45D483]"
                : isFailed
                  ? "text-[#F87171]"
                  : "text-[#F5A524]"
            }`}
          >
            {formatStatus(status)}
          </p>

          <p className="break-words text-sm leading-relaxed text-[#B4B4BC]">
            {isSucceeded
              ? "The rollback is reported as successful by the backend."
              : isFailed
                ? rollback.failure?.message ||
                  "The backend reports that the rollback failed."
                : "The rollback has not reached a successful terminal status. Check the events below for the latest recorded state."}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="advanced-tabs">
        {(["Overview", "Events", "Logs"] as Tab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`advanced-tab ${
              activeTab === tab
                ? "advanced-tab-active"
                : "advanced-tab-inactive"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "Overview" && (
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
          {/* Rollback progress */}
          <Card className="w-full min-w-0 rounded-xl shadow-none">
            <CardContent className="flex flex-col gap-7 p-4 sm:p-6">
              <h2 className="text-base font-semibold text-[#F4F4F5]">
                Rollback progress
              </h2>

              {data.events.length > 0 ? (
                <div className="flex flex-col">
                  {data.events.map((event, index) => {
                    const isLast = index === data.events.length - 1;

                    return (
                      <div
                        key={event.id}
                        className={`relative ml-[9px] border-l border-[#29292F] pl-6 ${
                          isLast ? "border-transparent pb-0" : "pb-7"
                        }`}
                      >
                        <CheckCircle2 className="absolute -left-[9px] top-0 h-[18px] w-[18px] bg-background text-[#B4A0FF]" />

                        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                          <div className="flex min-w-0 flex-col gap-1">
                            <p className="break-words text-sm font-medium text-[#F4F4F5]">
                              {formatStatus(event.type)}
                            </p>

                            <p className="text-sm leading-relaxed text-[#92929B]">
                              {event.from_status || event.to_status
                                ? `${formatStatus(event.from_status)}${
                                    event.from_status && event.to_status
                                      ? " → "
                                      : ""
                                  }${formatStatus(event.to_status)}`
                                : "Deployment event recorded."}
                            </p>
                          </div>

                          <span className="shrink-0 text-xs tabular-nums text-[#92929B]">
                            {formatDate(event.created_at)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-lg border border-[#29292F] p-4">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#92929B]" />
                  <p className="text-sm leading-relaxed text-[#92929B]">
                    No deployment events have been recorded for this rollback
                    deployment yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Operation snapshot */}
          <Card className="w-full min-w-0 rounded-xl shadow-none">
            <CardContent className="flex flex-col gap-6 p-4 sm:p-6">
              <h2 className="text-base font-semibold text-[#F4F4F5]">
                Operation snapshot
              </h2>

              <div className="flex flex-col gap-2 border-b border-[#29292F] pb-5">
                <p className="text-sm text-[#92929B]">Source → Target</p>
                <p className="break-all font-mono text-sm leading-relaxed text-[#F4F4F5]">
                  {sourceDeployment.id} · {getCommit(sourceDeployment)}
                </p>
                <p className="break-all font-mono text-sm leading-relaxed text-[#F4F4F5]">
                  {targetDeployment.id} · {getCommit(targetDeployment)}
                </p>
              </div>

              <div className="flex flex-col gap-2 border-b border-[#29292F] pb-5">
                <p className="text-sm text-[#92929B]">Environment / Provider</p>
                <p className="break-words text-sm text-[#F4F4F5]">
                  {formatStatus(environment)} / {formatStatus(provider)}
                </p>
              </div>

              <div className="flex flex-col gap-2 border-b border-[#29292F] pb-5">
                <p className="text-sm text-[#92929B]">Rollback deployment</p>
                <p className="break-all font-mono text-sm text-[#F4F4F5]">
                  {rollbackDeployment.id}
                </p>
                <p className="text-sm text-[#92929B]">
                  Status: {formatStatus(rollbackDeployment.status)}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-sm text-[#92929B]">Requested at</p>
                <p className="text-sm text-[#F4F4F5]">
                  {formatDate(rollback.created_at)}
                </p>
              </div>

              {rollback.failure && (
                <div className="flex flex-col gap-2 border-t border-[#29292F] pt-5">
                  <p className="text-sm text-[#92929B]">Failure</p>
                  <p className="text-sm font-medium text-[#F87171]">
                    {rollback.failure.code}
                  </p>
                  <p className="break-words text-sm leading-relaxed text-[#F4F4F5]">
                    {rollback.failure.message}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Support details */}
          <div className="xl:col-span-2">
            <div className="border-t border-[#29292F] px-5 py-4 sm:px-6">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm text-[#92929B] transition-colors hover:text-[#E4E4E7] [&::-webkit-details-marker]:hidden">
                  <span>Support details</span>
                  <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>

                <div className="mt-4 rounded-lg border border-white/6 bg-white/2 p-4">
                  <div className="flex flex-col gap-3 text-sm text-[#A1A1AA]">
                    <p className="break-all">Rollback ID: {rollbackId}</p>
                    <p className="break-all">
                      Source deployment ID: {sourceDeployment.id}
                    </p>
                    <p className="break-all">
                      Target deployment ID: {targetDeployment.id}
                    </p>
                    <p className="break-all">
                      Rollback deployment ID: {rollbackDeployment.id}
                    </p>
                    <p className="break-all">
                      Requested by: {rollback.requested_by}
                    </p>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
      )}

      {/* Events */}
      {activeTab === "Events" && (
        <Card className="w-full min-w-0 rounded-xl shadow-none">
          <CardContent className="flex flex-col gap-7 p-4 sm:p-6">
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              Rollback events
            </h2>

            {data.events.length > 0 ? (
              <div className="flex flex-col">
                {data.events.map((event, index) => (
                  <div
                    key={event.id}
                    className={`relative ml-[9px] flex min-w-0 gap-6 border-l border-[#29292F] pl-6 ${
                      index === data.events.length - 1
                        ? "border-transparent pb-0"
                        : "pb-7"
                    }`}
                  >
                    <CheckCircle2 className="absolute -left-[9px] top-0 h-4 w-4 bg-background text-[#B4A0FF]" />

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="break-words text-sm font-medium text-[#F4F4F5]">
                        {formatStatus(event.type)}
                      </p>

                      <p className="text-sm leading-relaxed text-[#92929B]">
                        {event.from_status || event.to_status
                          ? `${formatStatus(event.from_status)}${
                              event.from_status && event.to_status ? " → " : ""
                            }${formatStatus(event.to_status)}`
                          : "Deployment event recorded."}
                      </p>

                      <p className="text-xs text-[#92929B]">
                        Sequence: {event.sequence}
                      </p>
                    </div>

                    <span className="shrink-0 text-xs tabular-nums text-[#92929B]">
                      {formatDate(event.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[#92929B]">
                No events are available for this rollback deployment.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Logs */}
      {activeTab === "Logs" && (
        <Card className="w-full min-w-0 rounded-xl shadow-none">
          <CardContent className="flex flex-col gap-4 p-4 sm:p-6">
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              Rollback logs
            </h2>

            <div className="flex items-start gap-3 rounded-lg border border-[#29292F] p-4">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#92929B]" />
              <p className="text-sm leading-relaxed text-[#92929B]">
                Logs are not available through the verified rollback API
                contract yet.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
