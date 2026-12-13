"use client";

import { useState } from "react";
import { AlertTriangle, Check, Clock3, File, GitBranch, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type DeploymentApprovalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workloadName: string;
  environment: string;
  sourceName: string;
  sourceReference: string;
  sourceType: "bundle" | "github";
  onApprove?: () => void;
  onReject?: (reason: string) => void;
};

export function DeploymentApprovalDialog({
  open,
  onOpenChange,
  workloadName,
  environment,
  sourceName,
  sourceReference,
  sourceType,
  onApprove,
  onReject,
}: DeploymentApprovalDialogProps) {
  const [decision, setDecision] = useState<"approve" | "reject">("approve");
  const [reason, setReason] = useState("");

  const handleDecision = () => {
    if (decision === "approve") {
      onApprove?.();
    } else {
      onReject?.(reason);
    }

    onOpenChange(false);
  };

  const SourceIcon = sourceType === "bundle" ? File : GitBranch;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl border-border bg-card text-card-foreground sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-base">
            Review deployment approval
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            Review the deployment details before making an approval decision.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-[#F5A524]/20 bg-[#FFF6E5] p-3 dark:bg-[#1F1607]">
            <Clock3 className="mt-0.5 size-4 shrink-0 text-[#9A5B00] dark:text-[#F5A524]" />
            <div>
              <p className="text-xs font-semibold text-[#9A5B00] dark:text-[#F5A524]">
                Awaiting approval
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                This deployment is waiting for an authorized reviewer.
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-border p-3">
            <div>
              <p className="text-[11px] text-muted-foreground">Workload</p>
              <p className="mt-1 text-sm font-medium">{workloadName}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] text-muted-foreground">Environment</p>
                <p className="mt-1 text-xs font-medium">{environment}</p>
              </div>

              <div>
                <p className="text-[11px] text-muted-foreground">Source type</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <SourceIcon className="size-3.5 text-muted-foreground" />
                  <p className="text-xs font-medium capitalize">{sourceType}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[11px] text-muted-foreground">Source</p>
              <p className="mt-1 break-words text-xs font-medium">
                {sourceName}
              </p>
              <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">
                {sourceReference}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold">Approval decision</p>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDecision("approve")}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-xs font-medium transition-colors ${
                  decision === "approve"
                    ? "border-(--status-success)/40 bg-(--status-success)/5 text-(--status-success)"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <Check className="size-3.5" />
                Approve
              </button>

              <button
                type="button"
                onClick={() => setDecision("reject")}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-xs font-medium transition-colors ${
                  decision === "reject"
                    ? "border-destructive/40 bg-destructive/5 text-destructive"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <X className="size-3.5" />
                Reject
              </button>
            </div>
          </div>

          {decision === "reject" && (
            <div>
              <label className="text-xs font-medium" htmlFor="rejection-reason">
                Rejection reason
              </label>
              <Textarea
                id="rejection-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain why this deployment is being rejected..."
                className="mt-2 min-h-20 resize-none border-input bg-background text-sm"
              />
            </div>
          )}

          <div className="flex items-start gap-2 rounded-lg bg-muted p-3">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your decision will be recorded in the deployment audit history.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={decision === "reject" ? "destructive" : "default"}
            disabled={decision === "reject" && !reason.trim()}
            onClick={handleDecision}
          >
            {decision === "approve" ? "Confirm approval" : "Confirm rejection"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
