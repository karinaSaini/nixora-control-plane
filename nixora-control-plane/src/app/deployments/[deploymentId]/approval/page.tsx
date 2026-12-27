"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ShieldCheck,
  Clock3,
  GitBranch,
  FileCode2,
  Settings2,
  Server,
  UserRound,
  Copy,
  Check,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import { fetchAllApiWorkloads } from "@/lib/api/workloads";
import { ApprovalDetailSkeleton } from "@/components/deployments/approval/approval-detail-skeleton";
import {
  fetchDeploymentApprovals,
  submitDeploymentApproval,
  type ApiDeploymentApproval,
  type ApprovalStatus,
  type ApprovalDecision,
} from "@/lib/api/approvals";

import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

import {
  ApprovalStatePanel,
  type ApprovalState,
} from "@/components/deployments/approval/approval-state-panel";

import { ApprovalConfirmationDialog } from "@/components/deployments/approval/approval-confirmation-dialog";

type DialogType = "approve" | "reject" | null;

type ApprovalDeployment = {
  id: string;
  workload_id: string;
  status: string;
  config_revision?: number | null;
  source_fingerprint?: string | null;
  snapshot?: {
    provider?: string;
    environment?: string;
    source?: {
      fingerprint?: string;
    };
  } | null;
};

type ApiEnvelope<T> = {
  data: T;
  meta: unknown;
};

function mapApprovalStatus(status: ApprovalStatus): ApprovalState {
  switch (status) {
    case "pending":
      return "eligible";
    case "approved":
    case "cancelled":
      return "already_decided";
    case "rejected":
      return "rejected";
    case "expired":
      return "expired";
    default:
      return "already_decided";
  }
}

function getApiErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;

  const apiError = error as {
    code?: string;
    data?: {
      code?: string;
    };
  };

  return apiError.code ?? apiError.data?.code;
}

function formatApprovalDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return (
    new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(date) + " UTC"
  );
}

export default function ApprovalReviewPage() {
  const params = useParams<{ deploymentId: string }>();
  const router = useRouter();

  const deploymentId = params.deploymentId;

  const [reason, setReason] = useState("");
  const [deploymentIdCopied, setDeploymentIdCopied] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionReasonError, setRejectionReasonError] = useState<
    string | null
  >(null);
  const [approvalState, setApprovalState] = useState<ApprovalState>("eligible");

  const [dialog, setDialog] = useState<DialogType>(null);

  const [decision, setDecision] = useState<"approved" | "rejected" | null>(
    null,
  );

  const [approval, setApproval] = useState<ApiDeploymentApproval | null>(null);

  const [deployment, setDeployment] = useState<ApprovalDeployment | null>(null);

  const [workloadName, setWorkloadName] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchApprovalDetails = useCallback(async () => {
    if (!deploymentId) return;

    setLoading(true);
    setError(null);
    setActionError(null);

    try {
      const [approvals, deploymentResponse] = await Promise.all([
        fetchDeploymentApprovals(deploymentId),

        apiRequest<
          ApiEnvelope<{
            deployment: ApprovalDeployment;
            events: unknown[];
          }>
        >(`/v1/deployments/${encodeURIComponent(deploymentId)}`),
      ]);

      const deploymentData = deploymentResponse.data.deployment;

      setDeployment(deploymentData);

      // Prefer the pending approval. If none exists,
      // show the most recently requested historical approval.
      const sortedApprovals = [...approvals].sort((a, b) => {
        const aTime = a.requested_at ? new Date(a.requested_at).getTime() : 0;

        const bTime = b.requested_at ? new Date(b.requested_at).getTime() : 0;

        return bTime - aTime;
      });

      const currentApproval =
        sortedApprovals.find((item) => item.status === "pending") ??
        sortedApprovals[0] ??
        null;

      if (!currentApproval) {
        setApproval(null);
        setApprovalState("already_decided");
        setError("No approval request was found for this deployment.");
        setWorkloadName(null);
        return;
      }

      setApproval(currentApproval);
      setApprovalState(mapApprovalStatus(currentApproval.status));

      setDecision(
        currentApproval.status === "approved"
          ? "approved"
          : currentApproval.status === "rejected"
            ? "rejected"
            : null,
      );

      setReason(currentApproval.reason ?? "");

      // Workload lookup is supplementary.
      // A workload lookup failure should not block approval details.
      try {
        const workloads = await fetchAllApiWorkloads();

        const matchedWorkload = workloads.find(
          (workload) => workload.id === deploymentData.workload_id,
        );

        setWorkloadName(matchedWorkload?.name ?? null);
      } catch (workloadError) {
        console.error("Unable to load workload name:", workloadError);
        setWorkloadName(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load approval details.",
      );
    } finally {
      setLoading(false);
    }
  }, [deploymentId]);

  useEffect(() => {
    void fetchApprovalDetails();
  }, [fetchApprovalDetails]);

  const handleBackToDeployment = () => {
    router.push(`/deployments/${deploymentId}`);
  };

  const handleConfirm = async () => {
    if (!dialog || !approval || submitting) return;

    const requestedDecision: ApprovalDecision = dialog;

    const decisionReason =
      requestedDecision === "approve" ? reason.trim() : rejectionReason.trim();

    if (requestedDecision === "reject" && !decisionReason) {
      setRejectionReasonError(
        "Please add a reason before rejecting this deployment.",
      );
      return;
    }

    setSubmitting(true);
    setActionError(null);
    setRejectionReasonError(null);

    try {
      const updatedApproval = await submitDeploymentApproval(
        deploymentId,
        requestedDecision,
        decisionReason || undefined,
      );

      setApproval(updatedApproval);

      setApprovalState(mapApprovalStatus(updatedApproval.status));

      setDecision(
        updatedApproval.status === "approved"
          ? "approved"
          : updatedApproval.status === "rejected"
            ? "rejected"
            : null,
      );

      if (requestedDecision === "approve") {
        setReason(updatedApproval.reason ?? decisionReason);
      }

      setDialog(null);
    } catch (err) {
      const errorCode = getApiErrorCode(err);

      const stateByErrorCode: Record<string, ApprovalState> = {
        APPROVER_SEPARATION_REQUIRED: "separation_required",
        APPROVAL_NOT_ALLOWED: "not_eligible",
        APPROVAL_STALE: "stale",
        APPROVAL_ALREADY_DECIDED: "already_decided",
        APPROVAL_POLICY_CONFLICT: "policy_conflict",
      };

      const mappedState = errorCode ? stateByErrorCode[errorCode] : undefined;

      if (mappedState) {
        setApprovalState(mappedState);
      }

      setActionError(
        errorCode === "APPROVER_SEPARATION_REQUIRED"
          ? requestedDecision === "reject"
            ? "The requester cannot reject their own deployment."
            : "The requester cannot approve their own deployment."
          : err instanceof Error && err.message
            ? err.message
            : "Unable to submit the approval decision. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefreshApproval = () => {
    void fetchApprovalDetails();
  };

  const isAvailable =
    !loading &&
    !submitting &&
    approval?.status === "pending" &&
    approvalState === "eligible" &&
    !decision;

  const approvalDetails = [
    {
      label: "Requested by",
      value: approval?.requester_name || "—",
      icon: UserRound,
    },
    {
      label: "Workload",
      value: workloadName ?? "—",
      icon: FileCode2,
    },
    {
      label: "Environment",
      value: approval?.target_environment ?? "—",
      icon: Server,
    },
    {
      label: "Source fingerprint",
      value: approval?.source_fingerprint ?? "—",
      icon: GitBranch,
    },
    {
      label: "Config revision",
      value:
        approval?.config_revision != null
          ? `Revision ${approval.config_revision}`
          : "—",
      icon: Settings2,
    },
    {
      label: "Plan version",
      value: approval?.plan_version ?? "—",
      icon: FileCode2,
    },
    {
      label: "Policy",
      value: approval?.policy_version ?? "—",
      icon: ShieldCheck,
    },
    {
      label: "Target",
      value: deployment?.snapshot?.provider ?? "—",
      icon: Server,
    },
    {
      label: "Decision deadline",
      value: formatApprovalDate(approval?.deadline_at),
      icon: Clock3,
    },
  ];

  if (loading) {
    return (
      <AppLayout>
        <ApprovalDetailSkeleton />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <section className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* Page heading */}
        <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Review deployment approval
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Review the deployment configuration and verify the requested
              changes before making your approval decision.
            </p>
          </div>
        </div>

        {/* API error */}
        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <p className="text-sm font-medium text-destructive">
              Unable to load approval
            </p>

            <p className="mt-1 text-sm text-muted-foreground">{error}</p>

            <Button
              type="button"
              variant="outline"
              onClick={handleRefreshApproval}
              className="mt-3"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Decision feedback */}
        {decision && (
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            {decision === "approved" ? (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" />
            ) : (
              <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
            )}

            <div className="min-w-0">
              <p className="text-sm font-medium">
                {decision === "approved"
                  ? "Approval confirmed"
                  : "Deployment rejected"}
              </p>

              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {decision === "approved"
                  ? "The approval decision has been recorded successfully. The deployment has been queued."
                  : "The rejection decision has been recorded successfully. The deployment has been marked as failed."}
              </p>
            </div>
          </div>
        )}

        {/* Action error */}
        {actionError && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <p className="text-sm text-destructive">{actionError}</p>
          </div>
        )}

        {/* Approval state panel */}
        {approval && (
          <ApprovalStatePanel
            state={approvalState}
            onRefresh={handleRefreshApproval}
            onViewDeployment={handleBackToDeployment}
            onBackToDeployment={handleBackToDeployment}
            decisionDetails={{
              person: approval.approver_name ?? "Not available",
              time: formatApprovalDate(approval.decided_at),
              reason: approval.reason ?? "No reason provided",
            }}
          />
        )}

        {/* Main content */}
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] xl:gap-6">
          {/* Left column */}
          <div className="min-w-0 space-y-5">
            {/* Deployment details */}

            {/* Deployment details */}
            <Card className="min-w-0 bg-card">
              <CardContent className="space-y-6 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold tracking-tight">
                      Deployment details
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Configuration and source information for this deployment
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {approvalDetails.map((item) => (
                    <div
                      key={item.label}
                      className="flex min-h-22 min-w-0 flex-col justify-center rounded-xl border border-border/70 bg-muted/15 px-4 py-3.5 transition-colors hover:bg-muted/30"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </p>

                      <p className="mt-2 min-w-0 break-all text-sm font-medium leading-6 text-card-foreground">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Approval reason */}
            <Card className="bg-card">
              <CardContent className="space-y-2 p-5">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold">Approval reason</h3>

                  <span className="text-xs text-muted-foreground">
                    Optional
                  </span>
                </div>

                <Textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Add context for this approval decision..."
                  rows={4}
                  maxLength={1000}
                  disabled={!isAvailable}
                  className="min-h-27.5 resize-y bg-background"
                />

                <p className="text-right text-xs tabular-nums text-muted-foreground">
                  {reason.length}/1000
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <aside className="min-w-0 lg:sticky lg:top-6">
            <Card className="bg-card">
              <CardContent className="space-y-5 p-5">
                <h3 className="text-base font-semibold">Approval decision</h3>

                {/* Request details */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <div className="min-w-0 rounded-xl border border-border/70 bg-muted/20 p-4">
                    <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground">
                      DEPLOYMENT ID
                    </p>

                    <p className="break-all font-mono text-xs leading-6 text-foreground">
                      {deploymentId}
                      <button
                        type="button"
                        aria-label="Copy deployment ID"
                        title={
                          deploymentIdCopied ? "Copied" : "Copy deployment ID"
                        }
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(deploymentId);
                            setDeploymentIdCopied(true);
                            window.setTimeout(
                              () => setDeploymentIdCopied(false),
                              1800,
                            );
                          } catch {
                            setDeploymentIdCopied(false);
                          }
                        }}
                        className="ml-1 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md align-middle text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {deploymentIdCopied ? (
                          <Check className="size-3.5 text-muted-foreground" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </p>
                  </div>

                  <div className="min-w-0 rounded-xl border border-border/70 bg-muted/20 p-4">
                    <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground">
                      REQUESTED BY
                    </p>

                    <p className="wrap-break-word text-sm font-semibold leading-6 text-foreground">
                      {approval?.requester_name || "—"}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2.5">
                  <Button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => {
                      setActionError(null);
                      setRejectionReasonError(null);
                      setDialog("approve");
                    }}
                    className="h-11 w-full btn-primary cursor-pointer"
                  >
                    {submitting ? "Submitting..." : "Approve deployment"}
                  </Button>

                  <Button
                    type="button"
                    variant="destructive"
                    disabled={!isAvailable}
                    onClick={() => {
                      setActionError(null);
                      setRejectionReason("");
                      setRejectionReasonError(null);
                      setDialog("reject");
                    }}
                    className="h-11 w-full btn-surface cursor-pointer"
                  >
                    Reject deployment
                  </Button>
                </div>

                <p className="text-center text-xs leading-relaxed text-muted-foreground">
                  Both open a final confirmation. Approval queues the
                  deployment; rejection fails it.
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>

        {/* Confirmation dialog */}
        <ApprovalConfirmationDialog
          type={dialog}
          deploymentId={deploymentId}
          approvalReason={reason}
          rejectionReason={rejectionReason}
          rejectionReasonError={rejectionReasonError}
          actionError={actionError}
          submitting={submitting}
          onRejectionReasonChange={(value) => {
            setRejectionReason(value);

            if (value.trim()) {
              setRejectionReasonError(null);
            }
          }}
          onCancel={() => {
            setDialog(null);
            setRejectionReasonError(null);
          }}
          onConfirm={handleConfirm}
        />
      </section>
    </AppLayout>
  );
}
