"use client";

import { OctagonX } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

type DeploymentCancelDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deploymentId: string;
  workloadName: string;
  environment: string;
  onConfirm: () => void;
};

export function DeploymentCancelDialog({
  open,
  onOpenChange,
  deploymentId,
  workloadName,
  environment,
  onConfirm,
}: DeploymentCancelDialogProps) {
  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          w-[calc(100%-2rem)]
          max-w-120
          gap-0
          overflow-hidden
          rounded-xl
          border border-border
          bg-card
          p-0
          text-card-foreground
          sm:rounded-2xl [&>button]:cursor-pointer
        "
      >
        <div className="flex flex-col gap-5 p-5 sm:gap-6 sm:p-6">
          {/* Dialog header */}
          <DialogHeader className="space-y-3 text-left">
            <div className="flex items-start gap-3">
              <OctagonX className="mt-0.5 size-6 shrink-0 text-destructive" />

              <div className="min-w-0 flex-1 space-y-1.5">
                <DialogTitle className="text-base font-semibold tracking-tight sm:text-lg">
                  Cancel deployment?
                </DialogTitle>

                <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                  Are you sure you want to cancel this deployment? This action
                  cannot be undone.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Deployment details */}
          <div className="w-full rounded-xl border border-border bg-background/60 p-4 sm:p-5">
            <div className="space-y-3">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <span className="text-xs text-muted-foreground">Workload</span>

                <span className="wrap-break-word text-sm font-medium text-foreground sm:max-w-[65%] sm:text-right">
                  {workloadName}
                </span>
              </div>

              <div className="h-px bg-border" />

              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <span className="text-xs text-muted-foreground">
                  Environment
                </span>

                <span className="text-sm font-medium text-foreground sm:text-right">
                  {environment}
                </span>
              </div>

              <div className="h-px bg-border" />

              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                <span className="text-xs text-muted-foreground">
                  Deployment ID
                </span>

                <span className="break-all font-mono text-xs text-muted-foreground sm:max-w-[65%] sm:text-right">
                  {deploymentId}
                </span>
              </div>
            </div>
          </div>

          {/* Dialog actions */}
          <DialogFooter className="flex-col-reverse items-center justify-center gap-3 border-t border-border bg-card p-5 sm:flex-row sm:justify-center sm:p-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="btn-surface h-10 w-full max-w-55 cursor-pointer sm:w-auto sm:min-w-38.75"
            >
              Keep deployment
            </Button>

            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirm}
              className="btn-secondary h-10 w-full max-w-55 cursor-pointer sm:w-auto sm:min-w-38.75"
            >
              Cancel deployment
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
