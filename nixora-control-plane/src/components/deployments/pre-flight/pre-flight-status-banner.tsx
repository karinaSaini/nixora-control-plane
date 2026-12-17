"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleX,
  Clock3,
  Copy,
  Info,
  LoaderCircle,
  RefreshCw,
  ChevronDown,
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

  const copyErrorCode = async () => {
    try {
      await navigator.clipboard.writeText("SOURCE_REFERENCE_NOT_FOUND");
    } catch {
      // Clipboard access may be unavailable in some browsers.
    }
  };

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
            Checking your source
          </p>
          <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
            Static analysis of the bundle and options. No build runs and nothing
            is deployed. This page updates automatically.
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
            You can create the deployment. Production deployments still need
            approval after they’re created.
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
            1 warning — you can still deploy
          </p>
          <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
            Warnings don’t block the deployment. Review the suggested fix first.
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
              1 blocking finding
            </p>
            <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
              Fix the finding below, then run pre-flight again with the changed
              source. A deployment can’t be created from this report.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onChangeSource}
          className={surfaceButtonClasses}
        >
          Change source or options
        </button>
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
              The workload configuration changed to revision 5 after this report
              ran. Refresh and review the new result before deploying.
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
              This report expired
            </p>
            <p className="mt-1 wrap-break-word text-xs leading-relaxed text-muted-foreground">
              Reports are kept for 30 minutes. Refresh to check the current
              source and configuration again.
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

  if (status === "failed") {
    return (
      <div
        className={`w-full min-w-0 rounded-lg border border-[#FF6166] in-[.light]:border-[#C0262D] bg-background px-3 py-3 sm:px-4 sm:py-4`}
      >
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <CircleX
              className={`mt-0.5 size-4 shrink-0 ${statusStyles.blocking.text}`}
            />
            <p
              className={`min-w-0 wrap-break-word text-[13px] font-semibold leading-relaxed ${statusStyles.blocking.text}`}
            >
              The selected source isn’t available
            </p>
          </div>

          <span className="inline-flex w-fit max-w-full shrink-0 items-center gap-1 rounded-full border border-border bg-background/50 px-2 py-0.5 text-[10px] text-muted-foreground">
            <Info className="size-3 shrink-0" />
            Guidance only
          </span>
        </div>

        <div className="mt-4 flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2">
          <span className="max-w-full break-all rounded bg-muted/60 px-2 py-1 font-mono text-[10px] text-muted-foreground">
            SOURCE_REFERENCE_NOT_FOUND
          </span>

          <button
            type="button"
            onClick={copyErrorCode}
            className="inline-flex min-h-7 items-center gap-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Copy className="size-3 shrink-0" />
            Copy code
          </button>
        </div>

        <p className="mt-3 break-all font-mono text-[10px] text-muted-foreground">
          pre-flight pf_0043 · 09:25 UTC
        </p>

        <p className="mt-3 wrap-break-word text-xs leading-relaxed text-foreground">
          Pre-flight couldn’t read bnd_0051 because it’s no longer available to
          storefront. No report was produced.
        </p>

        <div className="mt-4 min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Error
          </p>
          <p className="mt-1 wrap-break-word font-mono text-[11px] text-muted-foreground">
            Source reference not found.
          </p>
        </div>

        <div className="mt-4 min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Likely causes
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-foreground">
            <li className="wrap-break-word">
              • The bundle expired or was removed
            </li>
            <li className="wrap-break-word">
              • The source belongs to another workload
            </li>
          </ul>
        </div>

        <div className="mt-4 min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Suggested fix steps
          </p>

          <ol className="mt-2 space-y-2 text-xs leading-relaxed text-foreground">
            <li className="flex min-w-0 items-start gap-2">
              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                1
              </span>
              <span className="min-w-0 wrap-break-word">
                Choose another verified bundle or GitHub commit.
              </span>
            </li>
            <li className="flex min-w-0 items-start gap-2">
              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                2
              </span>
              <span className="min-w-0 wrap-break-word">
                Run pre-flight checks again.
              </span>
            </li>
          </ol>
        </div>

        <p className="mt-4 flex min-w-0 items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          <span className="min-w-0 wrap-break-word">
            Running the same request again won’t help. Change the source first.
          </span>
        </p>

        <div className="mt-4 flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={onChangeSource}
            className={surfaceButtonClasses}
          >
            Change source
          </button>

          <button
            type="button"
            onClick={onCancel}
            className={subtleButtonClasses}
          >
            Not now
          </button>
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
            <div className="mt-3 max-w-full overflow-x-auto rounded-md border border-border bg-background/60 p-3 font-mono text-[10px] leading-relaxed text-muted-foreground">
              <div className="min-w-max space-y-1">
                <p>error_code: SOURCE_REFERENCE_NOT_FOUND</p>
                <p>source: bnd_0051</p>
                <p>workload: storefront</p>
                <p>report: pf_0043</p>
                <p>time: 09:25 UTC</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
