"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Info, LoaderCircle, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { apiRequest, ApiError } from "@/lib/api";

interface DeleteWorkloadDialogProps {
  workloadId: string;
  workloadName: string;
}

interface DeleteWorkloadResponse {
  data: {
    id: string;
    deleted: boolean;
  };
}

export function DeleteWorkloadDialog({
  workloadId,
  workloadName,
}: DeleteWorkloadDialogProps) {
  const router = useRouter();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setIsDeleting(true);
    setError("");

    try {
      const response = await apiRequest<DeleteWorkloadResponse>(
        `/v1/workloads/${encodeURIComponent(workloadId)}`,
        {
          method: "DELETE",
          headers: {
            "Idempotency-Key": crypto.randomUUID(),
          },
        },
      );

      if (!response.data?.deleted) {
        setError("The workload could not be deleted. Please try again.");
        return;
      }

      setIsDialogOpen(false);
      router.push("/workloads");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        switch (err.code) {
          case "WORKLOAD_NOT_EMPTY":
            setError(
              "This workload has multiple configuration revisions and cannot be deleted.",
            );
            break;

          case "WORKLOAD_OPERATION_IN_PROGRESS":
            setError(
              "A workload operation is currently in progress. Please try again later.",
            );
            break;

          default:
            setError(
              err.message ||
                "Unable to delete this workload. Please try again.",
            );
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const closeDialog = () => {
    if (isDeleting) return;

    setIsDialogOpen(false);
    setError("");
  };

  return (
    <>
      {/* Danger Zone */}
      <Card className="rounded-xl border border-red-500/20 bg-card p-4 text-card-foreground  sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0 text-[#FF6166]" />

              <h3 className="text-sm font-semibold text-[#FF6166]">
                Destructive actions
              </h3>
            </div>

            <p className="max-w-xl text-sm leading-6 text-muted-foreground">
              Permanently delete this workload. This action cannot be undone.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            className="btn-secondary h-10 w-full shrink-0 cursor-pointer sm:h-11 sm:w-auto"
            onClick={() => {
              setError("");
              setIsDialogOpen(true);
            }}
          >
            <Trash2 className="size-4" />
            Delete workload
          </Button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 wrap-break-word rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm leading-5 text-red-500"
          >
            {error}
          </p>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (open) {
            setIsDialogOpen(true);
          } else {
            closeDialog();
          }
        }}
      >
        <AlertDialogContent
          className="
            w-[calc(100%-24px)]
            max-w-110
            max-h-[calc(100dvh-24px)]
            overflow-y-auto
            overscroll-contain
            gap-0
            rounded-xl
           
            bg-card
            p-4
            text-card-foreground
            shadow-2xl
            sm:w-[calc(100%-48px)]
            sm:p-6
            md:p-7
          "
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={closeDialog}
            disabled={isDeleting}
            aria-label="Close dialog"
            className="
              absolute right-3 top-3 z-10
              flex size-8 items-center justify-center
              rounded-md text-muted-foreground
              transition-colors
              hover:bg-muted hover:text-foreground
              disabled:cursor-not-allowed disabled:opacity-50
              sm:right-4 sm:top-4
            "
          >
            <X className="size-5 cursor-pointer" />
          </button>

          {/* Header */}
          <AlertDialogHeader className="gap-3 pr-8 text-left">
            <AlertDialogTitle className="wrap-break-word text-lg font-semibold tracking-tight text-card-foreground sm:text-xl">
              Delete {workloadName}?
            </AlertDialogTitle>

            <AlertDialogDescription className="wrap-break-word text-sm leading-6 text-muted-foreground sm:text-[15px]">
              You are about to permanently delete this workload. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Warning */}
          {/* Warning */}
          <div
            className="
    mt-5 flex items-start gap-3 rounded-lg
    border border-[#C0262D]/15
    bg-[#FFECEC] p-3.5
    text-[#C0262D]
    dark:border-[#FF6166]/15
    dark:bg-[#240D0E]
    dark:text-[#FF6166]
    sm:mt-6 sm:gap-3.5 sm:p-4
  "
          >
            <Info className="mt-0.5 size-4 shrink-0" />

            <div className="min-w-0 space-y-1.5">
              <p className="text-sm font-medium">This cannot be undone</p>

              <p className="wrap-break-word text-sm leading-6">
                The workload will no longer be available.
              </p>
            </div>
          </div>

          {/* API Error */}
          {error && (
            <p
              role="alert"
              className="mt-4 wrap-break-word rounded-md border border-red-500/20 bg-red-500/5 px-3 py-3 text-sm leading-5 text-red-500"
            >
              {error}
            </p>
          )}

          {/* Actions */}
          <AlertDialogFooter
            className="
              mt-6
              flex-col-reverse
              gap-2
              sm:mt-7
              sm:flex-row
              sm:justify-start
              sm:gap-3
            "
          >
            <Button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              className="btn-secondary h-10 w-full cursor-pointer sm:h-11 sm:w-40"
            >
              {isDeleting ? (
                <>
                  <LoaderCircle className=" size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className=" size-4" />
                  Delete workload
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={closeDialog}
              className="btn-surface h-10 w-full cursor-pointer sm:h-11 sm:w-40"
            >
              Keep workload
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
