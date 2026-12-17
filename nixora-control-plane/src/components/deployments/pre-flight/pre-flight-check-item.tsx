"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  CircleX,
  Ban,
  ChevronDown,
} from "lucide-react";

import type { PreflightCheck } from "./pre-flight-types";

type Props = {
  check: PreflightCheck;
};

const statusConfig = {
  passed: {
    label: "Passed",
    icon: CheckCircle2,
    iconClass: "text-emerald-500",
    badgeClass: "bg-emerald-500/10 text-emerald-500",
  },
  warning: {
    label: "Warning",
    icon: AlertTriangle,
    iconClass: "text-amber-500",
    badgeClass: "bg-amber-500/10 text-amber-500",
  },
  blocking: {
    label: "Failed",
    icon: CircleX,
    iconClass: "text-red-500",
    badgeClass: "bg-red-500/10 text-red-500",
  },
  skipped: {
    label: "Skipped",
    icon: Ban,
    iconClass: "text-muted-foreground",
    badgeClass: "bg-muted text-muted-foreground",
  },
};

export function PreflightCheckItem({ check }: Props) {
  const [expanded, setExpanded] = useState(
    check.status === "warning" || check.status === "blocking",
  );

  const config = statusConfig[check.status];
  const StatusIcon = config.icon;
  const isFinding = check.status === "warning" || check.status === "blocking";

  const checkContent = (
    <>
      <div className="flex min-w-0 items-start gap-3">
        <StatusIcon className={`mt-0.5 size-4 shrink-0 ${config.iconClass}`} />

        <div className="min-w-0">
          <p
            className={`text-[13px] font-medium ${
              check.status === "skipped"
                ? "text-muted-foreground"
                : "text-foreground"
            }`}
          >
            {check.title}
          </p>

          {check.description && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {check.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${config.badgeClass}`}
        >
          {check.status === "passed" && <CheckCircle2 className="size-3" />}

          {check.status === "skipped" && <Ban className="size-3" />}

          {config.label}
        </span>

        {isFinding && (
          <ChevronDown
            className={`size-3.5 text-muted-foreground transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        )}
      </div>
    </>
  );

  return (
    <div className="border-b border-border last:border-b-0">
      {isFinding ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="flex w-full items-start justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-muted/20 sm:px-5"
        >
          {checkContent}
        </button>
      ) : (
        <div className="flex w-full items-start justify-between gap-4 px-4 py-3 sm:px-5">
          {checkContent}
        </div>
      )}

      {expanded && isFinding && (
        <div className="space-y-3 px-4 pb-4 pl-11 sm:px-5 sm:pl-12">
          {check.whatWeFound && (
            <div className="grid gap-1 sm:grid-cols-[105px_minmax(0,1fr)] sm:gap-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                What we found
              </p>
              <p className="text-xs leading-relaxed text-foreground">
                {check.whatWeFound}
              </p>
            </div>
          )}

          {check.whyItMatters && (
            <div className="grid gap-1 sm:grid-cols-[105px_minmax(0,1fr)] sm:gap-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Why it matters
              </p>
              <p className="text-xs leading-relaxed text-foreground">
                {check.whyItMatters}
              </p>
            </div>
          )}

          {check.suggestedFix && (
            <div className="grid gap-1 sm:grid-cols-[105px_minmax(0,1fr)] sm:gap-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Suggested fix
              </p>
              <p className="text-xs leading-relaxed text-foreground">
                {check.suggestedFix}
              </p>
            </div>
          )}

          {check.technicalDetails && (
            <div>
              <p className="text-[11px] font-medium text-violet-400">
                Technical details
              </p>

              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-md border border-border bg-background p-3 font-mono text-[10px] leading-relaxed text-muted-foreground">
                {check.technicalDetails}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
