import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  CircleDashed,
  LoaderCircle,
  Info,
} from "lucide-react";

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

type SecurityCheckStatus =
  | "queued"
  | "running"
  | "passed"
  | "warnings"
  | "blocked"
  | "unavailable"
  | "skipped"
  | "report_only";

type DeploymentStatusBannerProps = {
  status: DeploymentStatus;
  securityStatus?: SecurityCheckStatus;
  decisionDeadline?: string | null;
  onReviewApproval?: () => void;
  onViewLogs?: () => void;
  onCreateDeployment?: () => void;
};

function formatDecisionDeadline(value?: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);

  return `Decision due ${formatted} UTC.`;
}

export function DeploymentStatusBanner({
  status,
  securityStatus,
  decisionDeadline,
  onReviewApproval,
  onViewLogs,
  onCreateDeployment,
}: DeploymentStatusBannerProps) {
  const statusConfig = {
    awaiting_approval: {
      title: "Waiting for production approval",
      description:
        "An eligible admin other than the requester must approve before analysis starts. Rejection or expiry fails this deployment.",
      icon: Clock3,
      className:
        "border-[#E8C77F] bg-[#FFF6E5] text-[#9A5B00] dark:border-[#7A571A] dark:bg-[#1F1607] dark:text-[#F5A524]",
    },

    queued: {
      title: "Accepted — waiting for a worker.",
      description: "No stage has started yet. This page updates automatically.",
      icon: CircleDashed,
      className:
        "border-[#D4D4D8] bg-[#F4F4F5] text-[#52525B] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#A1A1AA]",
    },

    analyzing: {
      title: "Analyzing source",
      description:
        "Detecting framework, package manager and target. Target shows Detecting until analysis finishes.",
      icon: LoaderCircle,
      className:
        "border-[#B8D5FA] bg-[#EAF3FF] text-[#0062D1] dark:border-[#23466F] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
    },

    planning: {
      title: "Planning the Cloudflare release",
      description: "Creating a deterministic plan and running policy checks.",
      icon: LoaderCircle,
      className:
        "border-[#B8D5FA] bg-[#EAF3FF] text-[#0062D1] dark:border-[#23466F] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
    },

    building: {
      title: "Building in an isolated container.",
      description:
        "Installing locked dependencies and running your build script. Follow progress in Logs.",
      icon: LoaderCircle,
      className:
        "border-[#B8D5FA] bg-[#EAF3FF] text-[#0062D1] dark:border-[#23466F] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
    },

    scanning: {
      title: "Scanning the client bundle.",
      description:
        "Checking client-visible files for credential patterns. Nothing is published until the scan finishes.",
      icon: LoaderCircle,
      className:
        "border-[#B8D5FA] bg-[#EAF3FF] text-[#0062D1] dark:border-[#23466F] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
    },

    deploying: {
      title: "Deploying to Cloudflare.",
      description:
        "Uploading and activating the release. The site URL appears only after Cloudflare returns it and health checks pass.",
      icon: LoaderCircle,
      className:
        "border-[#B8D5FA] bg-[#EAF3FF] text-[#0062D1] dark:border-[#23466F] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
    },

    verifying: {
      title: "Verifying health",
      description:
        "The release exists at Cloudflare, but health checks are still running. The site isn’t live yet.",
      icon: LoaderCircle,
      className:
        "border-[#B8D5FA] bg-[#EAF3FF] text-[#0062D1] dark:border-[#23466F] dark:bg-[#0A1A2F] dark:text-[#52A8FF]",
    },

    success: {
      title: "Deployment verified.",
      description: "Health checks passed on the provider-returned URL.",
      icon: CheckCircle2,
      className:
        "border-[#B8DCC5] bg-[#EAF7EF] text-[#16794A] dark:border-[#245B3D] dark:bg-[#0A1F14] dark:text-[#45D483]",
    },

    failed: {
      title: "Deployment failed",
      description:
        "This deployment did not complete successfully. Review the deployment events and logs for details.",
      icon: AlertCircle,
      className:
        "border-[#C0262D] bg-[#FFECEC] text-[#C0262D] dark:border-[#FF6166] dark:bg-[#240D0E] dark:text-[#FF6166]",
    },

    cancelled: {
      title: "Deployment cancelled",
      description:
        "No further stages will run. Create a new deployment to try again.",
      icon: Info,
      className:
        "border-[#D4D4D8] bg-[#F2F2F2] text-black dark:border-[#3F3F46] dark:bg-[#1A1A1A] dark:text-white",
    },
  }[status];

  const securityConfig =
    status === "failed" && securityStatus === "blocked"
      ? {
          title:
            "A credential pattern was found in client files — the artifact was not published",
          description:
            "CLIENT_BUNDLE_SECRET_DETECTED. See Security checks below for the findings and suggested steps.",
          icon: AlertCircle,
          className:
            "border-[#C0262D] bg-[#FFECEC] text-[#C0262D] dark:border-[#FF6166] dark:bg-[#240D0E] dark:text-[#FF6166]",
        }
      : status === "failed" && securityStatus === "unavailable"
        ? {
            title:
              "The secret scan couldn’t complete — the artifact was not published",
            description:
              "CLIENT_BUNDLE_SCAN_UNAVAILABLE. See Security checks below for the findings and suggested steps.",
            icon: AlertCircle,
            className:
              "border-[#C0262D] bg-[#FFECEC] text-[#C0262D] dark:border-[#FF6166] dark:bg-[#240D0E] dark:text-[#FF6166]",
          }
        : null;

  const config = securityConfig ?? statusConfig;
  const Icon = config.icon;

  return (
    <div
      className={`flex w-full min-w-0 flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4 ${config.className}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <Icon className="mt-0.5 size-4 shrink-0" />

        <div className="min-w-0">
          <p className="text-[13px] font-semibold leading-snug">
            {config.title}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {[
              config.description,
              status === "awaiting_approval"
                ? formatDecisionDeadline(decisionDeadline)
                : null,
            ]
              .filter(Boolean)
              .join(" ")}
          </p>
        </div>
      </div>

      {status === "awaiting_approval" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReviewApproval}
          className="h-10 w-full shrink-0 btn-surface cursor-pointer sm:w-auto"
        >
          Review approval
        </Button>
      )}

      {status === "building" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onViewLogs}
          className="h-10 w-full shrink-0 btn-surface cursor-pointer sm:w-auto"
        >
          View logs
        </Button>
      )}

      {status === "cancelled" && (
        <Button
          type="button"
          size="sm"
          onClick={onCreateDeployment}
          className="h-11 w-full shrink-0 cursor-pointer btn-surface sm:w-auto"
        >
          Create new deployment
        </Button>
      )}
    </div>
  );
}
