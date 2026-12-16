"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  Clock3,
  GitBranch,
  FileCode2,
  Settings2,
  Server,
  UserRound,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { Card, CardContent } from "@/components/ui/card";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  ApprovalStatePanel,
  type ApprovalState,
} from "@/components/deployments/approval/approval-state-panel";

import { ApprovalConfirmationDialog } from "@/components/deployments/approval/approval-confirmation-dialog";

type DialogType = "approve" | "reject" | null;

const stateOptions: { value: ApprovalState; label: string }[] = [
  { value: "eligible", label: "Eligible" },
  { value: "not_eligible", label: "Not eligible" },
  { value: "separation_required", label: "Separation of duties" },
  { value: "stale", label: "Stale" },
  { value: "policy_conflict", label: "Policy conflict" },
  { value: "already_decided", label: "Already decided" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
];

export default function ApprovalReviewPage() {
  const params = useParams<{ deploymentId: string }>();
  const router = useRouter();

  const deploymentId = params.deploymentId;

  const [reason, setReason] = useState("");
  const [approvalState, setApprovalState] = useState<ApprovalState>("eligible");

  const [dialog, setDialog] = useState<DialogType>(null);

  const [decision, setDecision] = useState<"approved" | "rejected" | null>(
    null,
  );

  const approvalDetails = [
    {
      label: "Requested by",
      value: "Alex Lee",
      icon: UserRound,
    },
    {
      label: "Workload",
      value: "storefront",
      icon: FileCode2,
    },
    {
      label: "Environment",
      value: "Production",
      icon: Server,
    },
    {
      label: "Source fingerprint",
      value: "sha256:8f3a...d921",
      icon: GitBranch,
    },
    {
      label: "Config revision",
      value: "Revision 4",
      icon: Settings2,
    },
    {
      label: "Plan version",
      value: "v1",
      icon: FileCode2,
    },
    {
      label: "Policy",
      value: "Production deployment policy",
      icon: ShieldCheck,
    },
    {
      label: "Target",
      value: "Cloudflare",
      icon: Server,
    },
    {
      label: "Decision deadline",
      value: "Nov 2, 10:28 UTC",
      icon: Clock3,
    },
  ];

  const isAvailable = approvalState === "eligible" && !decision;

  const handleStateChange = (state: ApprovalState) => {
    setApprovalState(state);
    setDecision(null);
    setDialog(null);
    setReason("");
  };

  const handleConfirm = () => {
    if (!dialog) return;

    setDecision(dialog === "approve" ? "approved" : "rejected");
    setDialog(null);
  };

  const handleRefreshPreview = () => {
    // Frontend preview only. Replace with API refetch later.
    handleStateChange("eligible");
  };

  const handleBackToDeployment = () => {
    router.push(`/deployments/${deploymentId}`);
  };

  const statusLabel =
    decision === "approved"
      ? "Approved"
      : decision === "rejected"
        ? "Rejected"
        : approvalState === "eligible"
          ? "Awaiting decision"
          : stateOptions.find((item) => item.value === approvalState)?.label;

  const statusClass =
    decision === "approved"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      : decision === "rejected" ||
          (approvalState !== "eligible" && approvalState !== "already_decided")
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

  return (
    <AppLayout>
      <section className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* Back navigation */}
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleBackToDeployment}
            className="-ml-2 gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to deployment
          </Button>
        </div>

        {/* Preview control */}
        <div className="flex flex-col gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium">Approval state preview</p>

            <p className="mt-1 text-xs text-muted-foreground">
              Temporary control for testing different approval states.
            </p>
          </div>

          <Select
            value={approvalState}
            onValueChange={(value) => handleStateChange(value as ApprovalState)}
          >
            <SelectTrigger className="w-full sm:w-55">
              <SelectValue placeholder="Select approval state" />
            </SelectTrigger>

            <SelectContent>
              {stateOptions.map((state) => (
                <SelectItem key={state.value} value={state.value}>
                  {state.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Page heading */}
        <div className="flex flex-col gap-4  pb-6 sm:flex-row sm:items-start sm:justify-between">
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
                  ? "The approval decision has been recorded in this frontend preview. Deployment processing is not connected yet."
                  : "The rejection decision has been recorded in this frontend preview. No backend action has been performed."}
              </p>
            </div>
          </div>
        )}

        {/* Approval state panel */}
        <ApprovalStatePanel
          state={approvalState}
          onRefresh={handleRefreshPreview}
          onViewDeployment={handleBackToDeployment}
          onBackToDeployment={handleBackToDeployment}
          decisionDetails={{
            person: "Alex Lee",
            time: "Nov 2, 10:28 UTC",
            reason: "No reason provided",
          }}
        />

        {/* Main content */}
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] xl:gap-6">
          {/* Left column */}
          <div className="min-w-0 space-y-5">
            {/* Deployment details */}
            <Card className="min-w-0 bg-card">
              <CardContent className="space-y-5 p-5">
                <h3 className="text-base font-semibold">Deployment details</h3>

                <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                  {approvalDetails.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        {item.label}
                      </p>

                      <p className="mt-1 wrap-break-word text-sm font-medium leading-relaxed text-card-foreground">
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      Deployment ID
                    </p>

                    <p className="mt-1 break-all font-mono text-xs leading-relaxed">
                      {deploymentId}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      Requested by
                    </p>

                    <p className="mt-1 text-sm font-medium">Alex Lee</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2.5">
                  <Button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setDialog("approve")}
                    className="h-11 w-full btn-primary cursor-pointer"
                  >
                    Approve deployment
                  </Button>

                  <Button
                    type="button"
                    variant="destructive"
                    disabled={!isAvailable}
                    onClick={() => setDialog("reject")}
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
          reason={reason}
          onCancel={() => setDialog(null)}
          onConfirm={handleConfirm}
        />
      </section>
    </AppLayout>
  );
}
