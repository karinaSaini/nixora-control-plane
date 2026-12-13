"use client";

import { useState } from "react";
import { X, Info } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ArchiveWorkloadDialogProps {
  open: boolean;
  workloadName: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: (reason: string) => void;
}

export function ArchiveWorkloadDialog({
  open,
  workloadName,
  onOpenChange,
  onConfirm,
}: ArchiveWorkloadDialogProps) {
  const [reason, setReason] = useState("");

  function handleConfirm() {
    onConfirm(reason);
    setReason("");
  }

  function handleClose(isOpen: boolean) {
    if (!isOpen) {
      setReason("");
    }

    onOpenChange(isOpen);
  }

  return (
    <AlertDialog open={open} onOpenChange={handleClose}>
      <AlertDialogContent
        className="
          flex max-h-[calc(100dvh-24px)] w-[calc(100%-24px)]
          max-w-130 flex-col gap-0 overflow-y-auto
          rounded-xl border border-border
          bg-card p-0 text-card-foreground
          shadow-2xl shadow-black/10
          sm:w-[calc(100%-40px)]
          dark:shadow-black/40
        "
      >
        {/* Header */}
        <div className="relative px-4 pb-5 pt-5 sm:px-6 sm:pt-6">
          <button
            type="button"
            onClick={() => handleClose(false)}
            aria-label="Close dialog"
            className="
              absolute right-3 top-3
              flex size-8 shrink-0 cursor-pointer
              items-center justify-center rounded-md
              text-muted-foreground
              transition-colors duration-150
              hover:bg-muted hover:text-foreground
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-ring/60
              sm:right-5 sm:top-5
            "
          >
            <X size={18} strokeWidth={1.8} />
          </button>

          <AlertDialogHeader className="space-y-2 pr-9 text-left">
            <AlertDialogTitle
              className="
                wrap-break-word text-lg font-semibold
                tracking-tight text-foreground
                sm:text-xl
              "
            >
              Archive {workloadName}?
            </AlertDialogTitle>

            <AlertDialogDescription
              className="
                text-[13px] leading-5 text-muted-foreground
                sm:max-w-110 sm:text-sm sm:leading-6
              "
            >
              Archiving makes this workload read-only and prevents new changes
              and deployments. Retained history stays available.
            </AlertDialogDescription>
          </AlertDialogHeader>
        </div>

        {/* Content */}
        <div className="space-y-4 px-4 pb-5 sm:space-y-5 sm:px-6 sm:pb-6">
          {/* Information notice */}
          <div
            className="
              flex items-start gap-3 rounded-lg
              bg-amber-50 px-3 py-3
              sm:px-4 sm:py-3.5
              dark:bg-amber-950/40
            "
          >
            <Info
              size={18}
              strokeWidth={1.8}
              className="
                mt-0.5 shrink-0 text-amber-700
                dark:text-amber-400
              "
            />

            <div
              className="
                min-w-0 space-y-1
                text-[12px] leading-5 text-amber-900
                sm:text-[13px]
                dark:text-amber-300
              "
            >
              <p>Archiving cannot be undone in the console.</p>
              <p>The current API does not support unarchiving.</p>
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <label
              htmlFor="archive-reason"
              className="text-sm font-medium text-foreground"
            >
              Reason{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>

            <textarea
              id="archive-reason"
              placeholder="Add a reason for archiving this workload"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              className="
                min-h-24 w-full resize-y
                rounded-lg border border-input
                bg-background px-3 py-3
                text-sm leading-6 text-foreground
                outline-none transition-colors duration-150
                placeholder:text-muted-foreground
                hover:border-ring/60
                focus-visible:border-ring
                focus-visible:ring-2 focus-visible:ring-ring/20
                sm:px-3.5
              "
            />
          </div>
        </div>

        {/* Footer */}
        <div
          className="
            flex flex-col-reverse gap-3
            border-t border-border
            bg-card p-5
            sm:flex-row sm:items-center sm:justify-start
            sm:px-6 sm:py-5
          "
        >
          <AlertDialogAction
            onClick={handleConfirm}
            className="
    btn-secondary
    mt-0 h-11 w-full cursor-pointer
    px-6
    sm:w-auto sm:min-w-38.75
  "
          >
            Archive workload
          </AlertDialogAction>
          <AlertDialogCancel
            className="
              mt-0 h-11 w-full cursor-pointer
              rounded-md border border-border
              bg-background px-6
              text-sm font-medium text-foreground
              shadow-none
              hover:border-ring/50
              hover:bg-muted
              hover:text-foreground
              sm:w-auto sm:min-w-33.75
            "
          >
            Keep workload
          </AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
