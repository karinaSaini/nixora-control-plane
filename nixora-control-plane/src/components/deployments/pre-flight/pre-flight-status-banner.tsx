"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleX,
  Clock3,
  Info,
  LoaderCircle,
  RefreshCw,
  ChevronDown,
  XCircle,
} from "lucide-react";

import type { PreflightStatus } from "./pre-flight-types";

type Props = {
  status: PreflightStatus;
  onRefresh: () => void;
  onChangeSource?: () => void;
  onCancel?: () => void;
};

const baseClasses =
  "flex w-full min-w-0 items-start gap-3 rounded-lg px-3 py-3 sm:px-4 sm:py-4";

const statusStyles = {
  running: {
    background: "bg-[#0A1A2F] [.light_&]:bg-[#EAF3FF]",
    border: "border border-[#52A8FF] [.light_&]:border-[#0062D1]",
    text: "text-[#52A8FF] [.light_&]:text-[#0062D1]",
  },
  ready: {
    background: "bg-[#0A1F14] [.light_&]:bg-[#EAF7EF]",
    border: "border border-[#45D483] [.light_&]:border-[#16794A]",
    text: "text-[#45D483] [.light_&]:text-[#16794A]",
  },
  warning: {
    background: "bg-[#1F1607] [.light_&]:bg-[#FFF6E5]",
    border: "border border-[#F5A524] [.light_&]:border-[#9A5B00]",
    text: "text-[#F5A524] [.light_&]:text-[#9A5B00]",
  },
  blocking: {
    background: "bg-[#240D0E] [.light_&]:bg-[#FFECEC]",
    border: "border border-[#FF6166] [.light_&]:border-[#C0262D]",
    text: "text-[#FF6166] [.light_&]:text-[#C0262D]",
  },
  expired: {
    background: "bg-[#1A1A1A] [.light_&]:bg-[#F2F2F2]",
    border: "border border-[#A3A3A3] [.light_&]:border-[#666666]",
    text: "text-[#A3A3A3] [.light_&]:text-[#666666]",
  },
};

const subtleButtonClasses =
  "inline-flex min-h-9 w-full items-center justify-center rounded-md px-3 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto sm:px-2";

const primaryButtonClasses =
  "btn-primary inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1 px-3 text-xs sm:w-auto sm:shrink-0";

const surfaceButtonClasses =
  "btn-surface inline-flex h-9 w-full cursor-pointer items-center justify-center px-3 text-xs sm:w-auto sm:shrink-0";

export function PreflightStatusBanner({
  status,
  onRefresh,
  onChangeSource,
  onCancel,
}: Props) {
  const [showSupportDetails, setShowSupportDetails] = useState(false);

  if (status === "running") {
    return (
      <div
        className={`${baseClasses} ${statusStyles.running.border} ${statusStyles.running.background}`}
      >
        <LoaderCircle
          className={`mt-0.5 size-4 shrink-0 animate-spin ${statusStyles.running.text}`}
        />
        <div className="min-w-0 flex-1">
          <p
            className={`text-[13px] font-semibold ${statusStyles.running.text}`}
          >
            Pre-flight checks are running
          </p>
          <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
            The backend is analyzing your verified source bundle. This does not
            run a deployment. The report will update automatically when
            processing completes.
          </p>
        </div>
      </div>
    );
  }

  if (status === "ready") {
    return (
      <div
        className={`${baseClasses} ${statusStyles.ready.border} ${statusStyles.ready.background}`}
      >
        <CheckCircle2
          className={`mt-0.5 size-4 shrink-0 ${statusStyles.ready.text}`}
        />
        <div className="min-w-0 flex-1">
          <p className={`text-[13px] font-semibold ${statusStyles.ready.text}`}>
            All checks passed
          </p>
          <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
            No blocking issues were found. You can proceed to create the
            deployment. Production deployments may require approval.
          </p>
        </div>
      </div>
    );
  }

  if (status === "warnings") {
    return (
      <div
        className={`${baseClasses} ${statusStyles.warning.border} ${statusStyles.warning.background}`}
      >
        <AlertTriangle
          className={`mt-0.5 size-4 shrink-0 ${statusStyles.warning.text}`}
        />
        <div className="min-w-0 flex-1">
          <p
            className={`text-[13px] font-semibold ${statusStyles.warning.text}`}
          >
            Warnings found
          </p>
          <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
            The pre-flight report contains warnings. Review the findings and
            recommended actions before proceeding. Warnings do not necessarily
            prevent deployment.
          </p>
        </div>
      </div>
    );
  }

  if (status === "blocking") {
    return (
      <div
        className={`${baseClasses} flex-col justify-between gap-3 ${statusStyles.blocking.border} ${statusStyles.blocking.background} sm:flex-row sm:items-center`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <CircleX
            className={`mt-0.5 size-4 shrink-0 ${statusStyles.blocking.text}`}
          />
          <div className="min-w-0 flex-1">
            <p
              className={`text-[13px] font-semibold ${statusStyles.blocking.text}`}
            >
              Blocking issues found
            </p>
            <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
              The report contains findings that prevent deployment. Review and
              resolve the blocking checks, then run pre-flight again.
            </p>
          </div>
        </div>

        {onChangeSource && (
          <button
            type="button"
            onClick={onChangeSource}
            className={surfaceButtonClasses}
          >
            Change source or options
          </button>
        )}
      </div>
    );
  }

  if (status === "stale") {
    return (
      <div
        className={`${baseClasses} flex-col justify-between gap-3 ${statusStyles.warning.border} ${statusStyles.warning.background} sm:flex-row sm:items-center`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <RefreshCw
            className={`mt-0.5 size-4 shrink-0 ${statusStyles.warning.text}`}
          />
          <div className="min-w-0 flex-1">
            <p
              className={`text-[13px] font-semibold ${statusStyles.warning.text}`}
            >
              This report is out of date
            </p>
            <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
              The source or workload configuration has changed since this report
              was generated. Refresh to run checks against the current state.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className={primaryButtonClasses}
        >
          <RefreshCw className="size-3.5 shrink-0" />
          Refresh report
        </button>
      </div>
    );
  }

  if (status === "expired") {
    return (
      <div
        className={`${baseClasses} flex-col justify-between gap-3 ${statusStyles.expired.border} ${statusStyles.expired.background} sm:flex-row sm:items-center`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Clock3
            className={`mt-0.5 size-4 shrink-0 ${statusStyles.expired.text}`}
          />
          <div className="min-w-0 flex-1">
            <p
              className={`text-[13px] font-semibold ${statusStyles.expired.text}`}
            >
              This report has expired
            </p>
            <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
              This report is no longer valid for deployment. Run pre-flight
              again to generate a current report.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className={primaryButtonClasses}
        >
          <RefreshCw className="size-3.5 shrink-0" />
          Run checks again
        </button>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="w-full min-w-0 rounded-lg border border-[#FF6166] bg-background px-3 py-3 sm:px-4 sm:py-4">
        <div className="flex min-w-0 items-start gap-3">
          <XCircle
            className={`mt-0.5 size-4 shrink-0 ${statusStyles.blocking.text}`}
          />
          <div className="min-w-0 flex-1">
            <p
              className={`text-[13px] font-semibold ${statusStyles.blocking.text}`}
            >
              Pre-flight could not be completed
            </p>
            <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
              The pre-flight process failed before producing a usable report.
              Check the error details and try again if the issue is resolved.
            </p>
          </div>
        </div>

        <div className="mt-4 flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={onRefresh}
            className={primaryButtonClasses}
          >
            <RefreshCw className="size-3.5 shrink-0" />
            Try again
          </button>

          {onChangeSource && (
            <button
              type="button"
              onClick={onChangeSource}
              className={surfaceButtonClasses}
            >
              Change source
            </button>
          )}

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className={subtleButtonClasses}
            >
              Cancel
            </button>
          )}
        </div>

        <div className="mt-4 min-w-0 border-t border-border/70 pt-3">
          <button
            type="button"
            onClick={() => setShowSupportDetails((current) => !current)}
            aria-expanded={showSupportDetails}
            className="inline-flex min-h-8 max-w-full items-center gap-1.5 text-left text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronDown
              className={`size-3.5 shrink-0 transition-transform ${
                showSupportDetails ? "rotate-180" : ""
              }`}
            />
            Support details
          </button>

          {showSupportDetails && (
            <div className="mt-3 rounded-md border border-border bg-background/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <Info className="mr-1 inline size-3.5" />
              Refer to the error message displayed on this page and the
              corresponding pre-flight API response for diagnostic details.
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
