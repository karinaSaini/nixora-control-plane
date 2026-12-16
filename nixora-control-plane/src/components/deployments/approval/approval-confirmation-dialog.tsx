"use client";

import { Button } from "@/components/ui/button";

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
  reason: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ApprovalConfirmationDialog({
  type,
  deploymentId,
  reason,
  onCancel,
  onConfirm,
}: ApprovalConfirmationDialogProps) {
  const isApprove = type === "approve";

  return (
    <Dialog
      open={!!type}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent className="fixed left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-0 rounded-xl border border-border bg-card p-5 shadow-xl sm:p-6">
        {" "}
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
        {reason.trim() && (
          <div className="mt-5 rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs font-medium text-muted-foreground">
              Your reason
            </p>

            <p className="mt-1 whitespace-pre-wrap wrap-break-word text-sm">
              {reason}
            </p>
          </div>
        )}
        <DialogFooter className="mt-6 flex-col-reverse gap-2 bg-transparent sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="h-10 w-full bg-transparent text-muted-foreground shadow-none hover:bg-transparent hover:text-foreground sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant={isApprove ? "default" : "destructive"}
            onClick={onConfirm}
            className={`h-10 w-full sm:w-auto cursor-pointer ${
              isApprove ? "btn-primary" : "btn-surface"
            }`}
          >
            {isApprove ? "Approve deployment" : "Confirm rejection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
