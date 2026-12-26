"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { XCircle } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ApprovalConfirmationDialogProps = {
  type: "approve" | "reject" | null;
  deploymentId: string;
  approvalReason: string;
  rejectionReason: string;
  rejectionReasonError: string | null;
  actionError: string | null;
  submitting: boolean;
  onRejectionReasonChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ApprovalConfirmationDialog({
  type,
  deploymentId,
  approvalReason,
  rejectionReason,
  rejectionReasonError,
  actionError,
  submitting,
  onRejectionReasonChange,
  onCancel,
  onConfirm,
}: ApprovalConfirmationDialogProps) {
  const isApprove = type === "approve";

  return (
    <Dialog
      open={!!type}
      onOpenChange={(open) => {
        if (!open && !submitting) onCancel();
      }}
    >
      <DialogContent className="fixed left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-0 rounded-xl border border-border bg-card p-5 shadow-xl sm:p-6">
        <DialogHeader className="space-y-3 text-left">
          <DialogTitle className="text-base font-semibold leading-snug">
            {isApprove ? `Approve ${deploymentId}?` : `Reject ${deploymentId}?`}
          </DialogTitle>

          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            {isApprove
              ? "This queues the deployment for analysis, build and release. It doesn’t change the current live site until verification succeeds."
              : "This will record your rejection. The deployment will not proceed to production."}
          </DialogDescription>
        </DialogHeader>

        {actionError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5"
          >
            <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p className="text-sm text-destructive">{actionError}</p>
          </div>
        )}

        {isApprove ? (
          approvalReason.trim() && (
            <div className="mt-5 rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Approval reason
              </p>
              <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm">
                {approvalReason}
              </p>
            </div>
          )
        ) : (
          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="rejection-reason" className="text-sm font-medium">
                Rejection reason
                <span className="ml-2 text-xs font-normal text-destructive">
                  Required
                </span>
              </label>

              <span className="text-xs tabular-nums text-muted-foreground">
                {rejectionReason.length}/1000
              </span>
            </div>

            <Textarea
              id="rejection-reason"
              value={rejectionReason}
              onChange={(event) => onRejectionReasonChange(event.target.value)}
              placeholder="Enter rejection reason..."
              rows={4}
              maxLength={1000}
              disabled={submitting}
              className="min-h-28 resize-y bg-background"
            />

            {rejectionReasonError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5"
              >
                <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                <p className="text-sm text-destructive">
                  {rejectionReasonError}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 rounded-lg border border-border bg-muted/30 p-3">
          <p className="text-xs font-medium text-muted-foreground">
            DEPLOYMENT
          </p>
          <p className="mt-1 break-all text-sm font-medium">{deploymentId}</p>
        </div>

        <DialogFooter className="mt-6 flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={submitting}
            className="h-10 w-full bg-transparent text-muted-foreground shadow-none hover:bg-muted hover:text-foreground sm:w-auto cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant={isApprove ? "default" : "destructive"}
            onClick={onConfirm}
            disabled={submitting}
            className={`h-10 w-full cursor-pointer sm:w-auto ${
              isApprove
                ? "btn-primary"
                : "bg-red-600 text-white hover:bg-red-700 border border-red-600"
            }`}
          >
            {submitting
              ? isApprove
                ? "Approving..."
                : "Rejecting..."
              : isApprove
                ? "Approve deployment"
                : "Confirm rejection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
