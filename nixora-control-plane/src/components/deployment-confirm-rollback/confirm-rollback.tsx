"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Info,
  LoaderCircle,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import {
  fetchApiDeployment,
  fetchAllApiDeployments,
  type ApiDeployment,
} from "@/lib/api/deployments";
import { fetchAllApiWorkloads } from "@/lib/api/workloads";
import { createRollback } from "@/lib/api/rollbacks";

function formatDeploymentDate(date: string | null) {
  if (!date) return "Date unavailable";

  return (
    new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC"
  );
}

function shortId(id: string) {
  return id.length > 16 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id;
}

function deploymentDescription(deployment: ApiDeployment) {
  const commit = deployment.snapshot?.source?.commit_sha;
  const date = formatDeploymentDate(deployment.created_at);

  return [shortId(deployment.id), commit ? commit.slice(0, 7) : null, date]
    .filter(Boolean)
    .join(" · ");
}

export function ConfirmRollback() {
  const router = useRouter();
  const params = useParams<{ deploymentId: string }>();
  const deploymentId = params.deploymentId;

  const [source, setSource] = useState<ApiDeployment | null>(null);
  const [targets, setTargets] = useState<ApiDeployment[]>([]);
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [workloadName, setWorkloadName] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const deployment = await fetchApiDeployment(deploymentId);

        const [deploymentsResult, workloadsResult] = await Promise.allSettled([
          fetchAllApiDeployments(deployment.workload_id),
          fetchAllApiWorkloads(),
        ]);

        if (cancelled) return;

        if (deploymentsResult.status === "rejected") {
          throw deploymentsResult.reason;
        }

        const historicalDeployments = deploymentsResult.value
          .filter((item) => {
            if (
              item.id === deployment.id ||
              item.workload_id !== deployment.workload_id ||
              item.deployment_kind !== "deployment" ||
              item.status !== "succeeded" ||
              !item.created_at ||
              !deployment.created_at
            ) {
              return false;
            }

            return (
              new Date(item.created_at).getTime() <
              new Date(deployment.created_at).getTime()
            );
          })
          .sort(
            (a, b) =>
              new Date(b.created_at!).getTime() -
              new Date(a.created_at!).getTime(),
          );

        setSource(deployment);
        setTargets(historicalDeployments);
        setSelectedTargetId(historicalDeployments[0]?.id ?? "");

        if (workloadsResult.status === "fulfilled") {
          const workload = workloadsResult.value.find(
            (item) => item.id === deployment.workload_id,
          );

          setWorkloadName(workload?.name ?? "");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load deployment details.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [deploymentId]);

  const selectedTarget = targets.find((item) => item.id === selectedTargetId);

  const handleRollback = async () => {
    if (!source || !selectedTarget) {
      setError("Please select a previous deployment as the rollback target.");
      return;
    }

    if (!reason.trim()) {
      setError("Please provide a reason for rollback.");
      return;
    }

    if (reason.trim().length > 1000) {
      setError("Reason cannot exceed 1000 characters.");
      return;
    }

    if (!confirmed) {
      setError("Please confirm the rollback before proceeding.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const result = await createRollback(source.id, selectedTarget.id, reason);

      router.push(`/rollbacks/${result.rollback.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start rollback. Please try again.",
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-[#71717A]">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Loading deployment details...
      </div>
    );
  }

  if (!source) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <div className="flex items-center gap-2 text-sm text-[#DC2626]">
          <AlertCircle className="h-4 w-4" />
          {error || "Deployment could not be loaded."}
        </div>
        <Button
          variant="outline"
          onClick={() => router.push("/deployments")}
          className="w-fit"
        >
          Back to deployments
        </Button>
      </div>
    );
  }

  const environment = source.snapshot?.environment;
  const workloadLabel =
    workloadName || source.snapshot?.workload_type || "Workload";

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-6 sm:gap-7">
      {/* Breadcrumb and heading */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#71717A] dark:text-[#92929B]">
          <span>Deployments</span>
          <span>/</span>
          <span>{shortId(source.id)}</span>
          <span>/</span>
          <span className="text-[#18181B] dark:text-[#D4D4D8]">Rollback</span>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-[28px]">
            Confirm rollback
          </h1>
          <p className="app-page-description text-sm">
            {workloadLabel}
            {environment ? ` · ${environment}` : ""}
          </p>
        </div>
      </div>

      <Card className="w-full min-w-0 rounded-xl border border-[#E4E4E7] bg-white text-[#18181B] shadow-none dark:border-[#29292F] dark:bg-card dark:text-[#F4F4F5]">
        <CardContent className="flex flex-col gap-6 p-4 sm:gap-7 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Return to a previous release
            </h2>
            <p className="text-sm text-[#666666] dark:text-[#92929B]">
              This creates a tracked rollback operation.
            </p>
          </div>

          {/* Deployment flow */}
          <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center md:gap-4">
            <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-4 sm:p-5 dark:border-[#29292F] dark:bg-[#101012]">
              <p className="text-xs font-medium uppercase tracking-wide text-[#71717A] dark:text-[#92929B]">
                From · Current deployment
              </p>
              <p className="wrap-break-word text-sm font-medium leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {deploymentDescription(source)}
              </p>
            </div>

            <div className="flex items-center justify-center py-1 md:px-1">
              <ArrowDown className="h-5 w-5 text-[#71717A] md:hidden dark:text-[#92929B]" />
              <ArrowRight className="hidden h-5 w-5 text-[#71717A] md:block dark:text-[#92929B]" />
            </div>

            <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-4 sm:p-5 dark:border-[#29292F] dark:bg-[#101012]">
              <label
                htmlFor="rollback-target"
                className="text-xs font-medium uppercase tracking-wide text-[#71717A] dark:text-[#92929B]"
              >
                To · Previous deployment
              </label>

              {targets.length > 0 ? (
                <>
                  <select
                    id="rollback-target"
                    value={selectedTargetId}
                    onChange={(event) => {
                      setSelectedTargetId(event.target.value);
                      setError("");
                      setConfirmed(false);
                    }}
                    className="w-full min-w-0 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] outline-none focus:ring-2 focus:ring-[#A1A1AA]/20 dark:border-[#29292F] dark:bg-[#101012] dark:text-[#F4F4F5]"
                  >
                    {targets.map((target) => (
                      <option key={target.id} value={target.id}>
                        {deploymentDescription(target)}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-[#71717A] dark:text-[#92929B]">
                    {selectedTarget
                      ? deploymentDescription(selectedTarget)
                      : "Select a target deployment"}
                  </p>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-[#71717A] dark:text-[#92929B]">
                  No older successful deployments were found for this workload.
                </p>
              )}
            </div>
          </div>

          {/* Warning */}
          <div className="flex gap-3 rounded-lg border border-[#F5D08A] bg-[#FFFBEB] p-4 sm:p-5 dark:border-transparent dark:bg-[#1F1607]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A16207] dark:text-[#F5A524]" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-sm font-medium text-[#A16207] dark:text-[#F5A524]">
                Target eligibility will be verified
              </p>
              <p className="text-sm leading-relaxed text-[#A16207] dark:text-[#F5A524]">
                The backend checks whether the selected deployment is retained
                and compatible, and whether the current deployment can be rolled
                back. The rollback will only be created if those checks pass.
              </p>
            </div>
          </div>

          {/* Rollback reason */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="rollback-reason"
              className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]"
            >
              Reason for rollback <span>*</span>
            </label>

            <Textarea
              id="rollback-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setError("");
              }}
              maxLength={1000}
              rows={3}
              className="min-h-27.5 resize-y border-[#E4E4E7] bg-white text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus-visible:ring-[#A1A1AA]/20 dark:border-[#29292F] dark:bg-[#101012] dark:text-[#F4F4F5] dark:placeholder:text-[#92929B] dark:focus-visible:ring-[#52525B]"
              placeholder="Explain why this rollback is needed..."
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#71717A] dark:text-[#92929B]">
                Required · 1–1000 characters
              </p>
              <p className="text-xs tabular-nums text-[#71717A] dark:text-[#92929B]">
                {reason.length}/1000
              </p>
            </div>
          </div>

          {/* Confirmation */}
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E4E4E7] bg-white p-4 transition-colors hover:bg-[#F8F9FC] dark:border-[#29292F] dark:bg-transparent dark:hover:bg-white/[0.02]">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => {
                setConfirmed(event.target.checked);
                setError("");
              }}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-black dark:accent-white"
            />

            <span className="text-sm leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
              I confirm rollback from {shortId(source.id)} to{" "}
              {selectedTarget
                ? shortId(selectedTarget.id)
                : "the selected target"}
              {environment ? ` in ${environment}` : ""}.
            </span>
          </label>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-[#DC2626] dark:text-[#FF6166]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center">
            <Button
              variant="dangerSolid"
              onClick={handleRollback}
              disabled={submitting || !selectedTarget || targets.length === 0}
              className="btn-secondary inline-flex h-11 w-full shrink-0 cursor-pointer items-center gap-3 px-4 text-sm font-medium sm:w-auto"
            >
              {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {submitting ? "Starting rollback..." : "Start rollback"}
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push(`/deployments/${source.id}`)}
              disabled={submitting}
              className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center gap-8 rounded-md border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F2F2] sm:w-auto dark:border-[#222222] dark:bg-[#0F0F0F] dark:text-[#F4F4F5] dark:hover:bg-[#1A1A1D]"
            >
              Back to deployment
            </Button>
          </div>
        </CardContent>
      </Card>

      <p className="text-sm leading-relaxed text-[#71717A] dark:text-[#92929B]">
        A rollback cannot be cancelled from the console. You’ll be taken to the
        operation detail to monitor progress.
      </p>
    </div>
  );
}
