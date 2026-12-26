"use client";

import {
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  ExternalLink,
  File,
  LoaderCircle,
  Search,
  XCircle,
  CircleDashed,
  Ban,
  UserRound,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

type DeploymentStatus =
  | "awaiting_approval"
  | "queued"
  | "analyzing"
  | "planning"
  | "building"
  | "scanning"
  | "deploying"
  | "verifying"
  | "success"
  | "failed"
  | "cancelled";

type DeploymentHeaderProps = {
  deploymentId: string;
  workloadName?: string;
  environment?: string;
  status: DeploymentStatus;
  requestedBy?: string;
  sourceType?: "bundle" | "github";
  sourceRevision?: string;
  target?: string;
  liveUpdatedAt?: string;
  deploymentUrl?: string;
  onReviewApproval?: () => void;
  onCancelDeployment?: () => void;
  onCreateDeployment?: () => void;
  onRollback?: () => void;
};

const statusConfig: Record<
  DeploymentStatus,
  { label: string; icon: typeof Clock3; className: string }
> = {
  awaiting_approval: {
    label: "Waiting for approval",
    icon: Clock3,
    className:
      "bg-[#FFF6E5] text-[#9A5B00] dark:bg-[#1F1607] dark:text-[#F5A524]",
  },
  queued: {
    label: "Queued",
    icon: CircleDashed,
    className:
      "bg-[#F4F4F5] text-[#52525B] dark:bg-[#18181B] dark:text-[#A1A1AA]",
  },
  analyzing: {
    label: "Analyzing",
    icon: LoaderCircle,
    className:
      "bg-[#EAF3FF] text-[#0062D1] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
  },
  planning: {
    label: "Planning",
    icon: LoaderCircle,
    className:
      "bg-[#EAF3FF] text-[#0062D1] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
  },
  building: {
    label: "Building",
    icon: LoaderCircle,
    className:
      "bg-[#EAF3FF] text-[#0062D1] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
  },
  scanning: {
    label: "Scanning",
    icon: LoaderCircle,
    className:
      "bg-[#EAF3FF] text-[#0062D1] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
  },
  deploying: {
    label: "Deploying",
    icon: LoaderCircle,
    className:
      "bg-[#EAF3FF] text-[#0062D1] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
  },
  verifying: {
    label: "Verifying",
    icon: LoaderCircle,
    className:
      "bg-[#EAF3FF] text-[#0062D1] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
  },
  success: {
    label: "Succeeded",
    icon: CheckCircle2,
    className:
      "bg-[#EAF7EF] text-[#16794A] dark:bg-[#0A1F14] dark:text-[#45D483]",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    className:
      "bg-[#FFECEC] text-[#C0262D] dark:bg-[#240D0E] dark:text-[#FF6166]",
  },
  cancelled: {
    label: "Cancelled",
    icon: Ban,
    className:
      "border-[#D4D4D8] bg-[#F2F2F2] text-[#52525B] dark:border-[#3F3F46] dark:bg-[#1A1A1A] dark:text-[#A1A1AA]",
  },
};

export function DeploymentHeader({
  deploymentId,
  workloadName,
  environment,
  status,
  requestedBy,
  sourceType,
  sourceRevision,
  target,
  liveUpdatedAt,
  deploymentUrl,
  onReviewApproval,
  onCancelDeployment,
  onCreateDeployment,
  onRollback,
}: DeploymentHeaderProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const currentStatus = statusConfig[status];
  const StatusIcon = currentStatus.icon;

  const shortDeploymentId =
    deploymentId.length > 16
      ? `${deploymentId.slice(0, 8)}...${deploymentId.slice(-4)}`
      : deploymentId;

  const isActive = [
    "queued",
    "analyzing",
    "planning",
    "building",
    "scanning",
    "deploying",
    "verifying",
  ].includes(status);

  const isSuccess = status === "success";
  const isFailed = status === "failed";
  const isCancelled = status === "cancelled";
  const isAwaitingApproval = status === "awaiting_approval";

  const canCancel = isActive && Boolean(onCancelDeployment);
  const canOpenSite = isSuccess && Boolean(deploymentUrl);

  const copyText = async (
    value: string,
    setCopied: (value: boolean) => void,
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <header className="w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="min-w-0 text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-[28px]">
              Deployment{" "}
              <span className="text-base font-medium text-muted-foreground sm:text-lg lg:text-xl">
                {shortDeploymentId}
              </span>
            </h1>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => copyText(deploymentId, setCopiedId)}
              className="h-8 shrink-0 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Copy deployment ID"
            >
              {copiedId ? (
                <Check className="size-3.5" />
              ) : (
                <Copy className="size-3.5" />
              )}
              {copiedId ? "Copied" : "Copy ID"}
            </Button>
          </div>

          {(workloadName || environment || requestedBy) && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
              {workloadName && <span>{workloadName}</span>}
              {workloadName && environment && (
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
              )}
              {environment && <span>{environment}</span>}
              {(workloadName || environment) && requestedBy && (
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
              )}
              {requestedBy && (
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="size-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">Requested by</span>
                  <span className="font-semibold text-foreground">
                    {requestedBy}
                  </span>
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${currentStatus.className}`}
            >
              <StatusIcon
                className={`size-3.5 ${isActive ? "animate-spin" : ""}`}
              />
              {currentStatus.label}
            </span>

            {target && (
              <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground">
                <Search className="size-3.5" />
                {target}
              </span>
            )}

            {sourceType && (
              <span className="inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                {sourceType === "bundle" ? (
                  <File className="size-3.5 shrink-0" />
                ) : (
                  <span>GitHub</span>
                )}
                <span>{sourceType === "bundle" ? "Bundle" : "GitHub"}</span>
                {sourceRevision && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{sourceRevision}</span>
                  </>
                )}
              </span>
            )}
          </div>

          {liveUpdatedAt && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-muted-foreground">
              <span
                className={`size-2 shrink-0 rounded-full ${
                  isFailed || isCancelled
                    ? "bg-muted-foreground/50"
                    : "bg-emerald-500"
                }`}
              />
              <span>Updated</span>
              <span className="tabular-nums">{liveUpdatedAt}</span>
            </div>
          )}
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 sm:w-auto sm:flex-row lg:pt-1">
          {canOpenSite && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => copyText(deploymentUrl!, setCopiedUrl)}
                className="btn-surface h-10 w-full cursor-pointer gap-2 sm:w-auto"
              >
                <span>{copiedUrl ? "Copied" : "Copy URL"}</span>
                {copiedUrl ? (
                  <Check className="size-3.5 shrink-0" />
                ) : (
                  <Copy className="size-3.5 shrink-0" />
                )}
              </Button>

              <Button
                variant="outline"
                className="btn-primary h-10 w-full cursor-pointer gap-2 sm:w-auto"
              >
                <a
                  href={deploymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Open site</span>
                  <ExternalLink className="size-3.5 shrink-0" />
                </a>
              </Button>
            </>
          )}
          {isSuccess && onRollback && (
            <Button
              type="button"
              variant="outline"
              onClick={onRollback}
              className="h-11 w-full cursor-pointer gap-2 btn-surface sm:w-auto"
            >
              Rollback
            </Button>
          )}

          {isFailed && (
            <Button
              type="button"
              onClick={onCreateDeployment}
              disabled={!onCreateDeployment}
              className="btn-primary h-11 w-full cursor-pointer"
            >
              Create new deployment
            </Button>
          )}

          {isAwaitingApproval && (
            <Button
              type="button"
              onClick={onReviewApproval}
              size="sm"
              className="h-11 w-full sm:w-auto btn-primary cursor-pointer"
            >
              Review approval
            </Button>
          )}

          {canCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancelDeployment}
              size="sm"
              className="h-11 w-full min-w-40 cursor-pointer gap-2 btn-surface sm:w-auto"
            >
              Cancel deployment
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
