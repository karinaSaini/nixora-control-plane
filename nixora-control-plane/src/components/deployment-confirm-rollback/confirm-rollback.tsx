"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowDown, ArrowRight, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ConfirmRollback() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleRollback = () => {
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

    setError("");
    setMessage(
      "Rollback interface is ready. Connect the rollback API to initiate this operation.",
    );
  };

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-6 sm:gap-7">
      {/* Breadcrumb and heading */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#71717A] dark:text-[#92929B]">
          <span>Deployments</span>
          <span>/</span>
          <span>{id || "dpl_0184"}</span>
          <span>/</span>
          <span className="text-[#18181B] dark:text-[#D4D4D8]">Rollback</span>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-[28px]">
            Confirm rollback
          </h1>
          <p className="app-page-description text-sm">
            checkout-api · Production
          </p>
        </div>
      </div>

      {/* Rollback details */}
      <Card className="w-full min-w-0 rounded-xl border border-[#E4E4E7] bg-white text-[#18181B] shadow-none dark:border-[#29292F] dark:bg-card dark:text-[#F4F4F5]">
        <CardContent className="flex flex-col gap-6 p-4 sm:gap-7 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Return to a retained release
            </h2>
            <p className="text-sm text-[#666666] dark:text-[#92929B]">
              This creates a tracked rollback operation.
            </p>
          </div>

          {/* Deployment flow */}
          <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center md:gap-4">
            {/* Source deployment */}
            <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-4 sm:p-5 dark:border-[#29292F] dark:bg-[#101012]">
              <p className="text-xs font-medium uppercase tracking-wide text-[#71717A] dark:text-[#92929B]">
                From · Active deployment
              </p>
              <p className="wrap-break-word text-sm font-medium leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                dpl_0184 · 8f2c9a1 · Nov 2, 09:14 UTC
              </p>
            </div>

            <div className="flex items-center justify-center py-1 md:px-1">
              <ArrowDown className="h-5 w-5 text-[#71717A] md:hidden dark:text-[#92929B]" />
              <ArrowRight className="hidden h-5 w-5 text-[#71717A] md:block dark:text-[#92929B]" />
            </div>

            {/* Target deployment */}
            <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-4 sm:p-5 dark:border-[#29292F] dark:bg-[#101012]">
              <p className="text-xs font-medium uppercase tracking-wide text-[#71717A] dark:text-[#92929B]">
                To · Compatible retained target
              </p>
              <p className="wrap-break-word text-sm font-medium leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                dpl_0181 · 2b6e314 · Nov 1, 14:28 UTC
              </p>
            </div>
          </div>

          {/* Warning */}
          <div className="flex gap-3 rounded-lg border border-[#F5D08A] bg-[#FFFBEB] p-4 sm:p-5 dark:border-transparent dark:bg-[#1F1607]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A16207] dark:text-[#F5A524]" />

            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-sm font-medium text-[#A16207] dark:text-[#F5A524]">
                The target is not active yet
              </p>
              <p className="text-sm leading-relaxed text-[#A16207] dark:text-[#F5A524]">
                Nixora stages the retained release, checks health, changes
                traffic and completes final verification. The target becomes
                active only after these checks pass.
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
                setMessage("");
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
                setMessage("");
              }}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-black dark:accent-white"
            />

            <span className="text-sm leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
              I confirm rollback from dpl_0184 to dpl_0181 in Production.
            </span>
          </label>

          {/* Validation error */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-[#DC2626] dark:text-[#FF6166]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* API placeholder message */}
          {message && (
            <p className="text-sm text-[#A16207] dark:text-[#F5A524]">
              {message}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center">
            <Button
              variant="dangerSolid"
              onClick={handleRollback}
              className="btn-secondary inline-flex h-11 w-full shrink-0 cursor-pointer items-center gap-8 px-4 text-sm font-medium sm:w-auto"
            >
              Start rollback
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push(`/deployments/${id}`)}
              className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center gap-8 rounded-md border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F2F2] sm:w-auto dark:border-[#222222] dark:bg-[#0F0F0F] dark:text-[#F4F4F5] dark:hover:bg-[#1A1A1D]"
            >
              Back to deployment
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Footer note */}
      <p className="text-sm leading-relaxed text-[#71717A] dark:text-[#92929B]">
        A rollback cannot be cancelled from the console. You’ll be taken to the
        operation detail to monitor progress.
      </p>
    </div>
  );
}
