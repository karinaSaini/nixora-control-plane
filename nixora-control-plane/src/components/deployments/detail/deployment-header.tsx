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
  workloadName: string;
  environment: string;
  status: DeploymentStatus;
  requestedBy?: string;
  sourceType?: "bundle" | "github";
  sourceRevision?: string;
  target?: string;
  liveUpdatedAt?: string;
  onReviewApproval?: () => void;
  onCancelDeployment?: () => void;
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
  requestedBy = "Alex Lee",
  sourceType = "bundle",
  sourceRevision = "e41b9d2",
  target = "Detecting",
  liveUpdatedAt = "09:32:44 UTC",
  onReviewApproval,
  onCancelDeployment,
}: DeploymentHeaderProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const currentStatus = statusConfig[status];
  const StatusIcon = currentStatus.icon;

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

  // Preview URL: replace with the actual deployment URL after API integration.
  const deploymentUrl = "https://e41b9d2.storefront-meridian.pages.dev";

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
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"
      >
        <span>Workloads</span>
        <span aria-hidden="true" className="text-border">
          /
        </span>
        <span className="max-w-45 truncate">{workloadName}</span>
        <span aria-hidden="true" className="text-border">
          /
        </span>
        <span>Deployments</span>
        <span aria-hidden="true" className="text-border">
          /
        </span>
        <span className="font-medium text-foreground">{deploymentId}</span>
      </nav>

      {/* Main header */}
      <div className="flex min-w-0 flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        {/* Deployment information */}
        <div className="min-w-0 flex-1 space-y-3">
          {/* Title and copy ID */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="min-w-0 wrap-break-word text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-[28px]">
              Deployment {deploymentId}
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

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
            <span>{workloadName}</span>
            <span aria-hidden="true" className="text-border">
              ·
            </span>
            <span>{environment}</span>
            <span aria-hidden="true" className="text-border">
              ·
            </span>
            <span>Requested by {requestedBy}</span>
          </div>

          {/* Status and source information */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${currentStatus.className}`}
            >
              <StatusIcon
                className={`size-3.5 ${isActive ? "animate-spin" : ""}`}
              />
              {currentStatus.label}
            </span>

            <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground">
              <Search className="size-3.5" />
              {target}
            </span>

            <span className="inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
              {sourceType === "bundle" ? (
                <File className="size-3.5 shrink-0" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-3.5 shrink-0"
                  aria-label="GitHub"
                  role="img"
                >
                  <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.3-1.23-1.65-1.23-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.12-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3.01 0 4.29-2.62 5.23-5.11 5.51.4.35.75 1.02.75 2.06v3.11c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
              )}
              <span>{sourceType === "bundle" ? "Bundle" : "GitHub"}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{sourceRevision}</span>
            </span>
          </div>

          {/* Update time */}
          {isFailed || isCancelled ? (
            <div className="flex items-center gap-2 pt-0.5 text-xs text-muted-foreground">
              <span className="size-2 shrink-0 rounded-full bg-muted-foreground/50" />
              <span>Updated</span>
              <span className="tabular-nums">{liveUpdatedAt}</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-muted-foreground">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/40" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              <span>Live updates</span>
              <span aria-hidden="true" className="text-border">
                ·
              </span>
              <span className="tabular-nums">{liveUpdatedAt}</span>
            </div>
          )}
        </div>

        {/* Header actions */}
        <div className="flex w-full shrink-0 flex-col gap-4 sm:w-auto sm:flex-row lg:pt-1">
          {isSuccess && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => copyText(deploymentUrl, setCopiedUrl)}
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
                  className="inline-flex items-center justify-center gap-2"
                >
                  <span>Open site</span>
                  <ExternalLink className="size-3.5 shrink-0" />
                </a>
              </Button>
            </>
          )}

          {isFailed && (
            <Button
              type="button"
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
              className="h-11 w-full  min-w-40 cursor-pointer gap-2 btn-surface sm:w-auto"
            >
              Cancel deployment
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
