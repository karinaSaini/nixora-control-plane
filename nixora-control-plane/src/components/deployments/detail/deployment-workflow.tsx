"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  ChevronDown,
  ChevronUp,
  Clock3,
  LoaderCircle,
} from "lucide-react";

import type { DeploymentWorkflowStep } from "@/lib/api/deployment-steps";

import { Card, CardContent } from "@/components/ui/card";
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

type DeploymentWorkflowProps = {
  status: DeploymentStatus;
  failedStage?: string;
  workflowSteps: Record<string, DeploymentWorkflowStep>;
};

type Stage = {
  id: string;
  label: string;
  worker?: string;
  description: string;
  detail: string;
};

function formatStepTime(value?: string | null): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

const stages: Stage[] = [
  {
    id: "approval",
    label: "Production approval",
    description:
      "An eligible admin other than the requester must approve this production deployment.",
    detail: "Production approval is required before source analysis can begin.",
  },
  {
    id: "queued",
    label: "Queued",
    description:
      "The deployment has been accepted and is waiting for an available worker.",
    detail:
      "A deployment worker will pick up this job when one becomes available.",
  },
  {
    id: "analyze",
    label: "Analyze source",
    worker: "analyzer",
    description:
      "Detecting the application framework, package manager, runtime and deployment target.",
    detail:
      "The analyzer inspects the source files and identifies the requirements for deployment.",
  },
  {
    id: "plan",
    label: "Plan Cloudflare release",
    worker: "planner",
    description:
      "Creating a deterministic release plan and checking deployment policies.",
    detail:
      "The planner prepares the Cloudflare release configuration and evaluates applicable policies.",
  },
  {
    id: "build",
    label: "Build in isolated container",
    worker: "builder",
    description:
      "Installing locked dependencies and executing the application's build script.",
    detail:
      "The application is built inside an isolated container using its detected runtime and locked dependencies.",
  },
  {
    id: "scan",
    label: "Scan client bundle for secrets",
    worker: "client_bundle_secret_scan",
    description:
      "Inspecting client-visible build files for exposed credentials and secret patterns.",
    detail:
      "The security scan checks the generated client bundle. Nothing is published until the scan finishes.",
  },
  {
    id: "deploy",
    label: "Deploy to Cloudflare",
    worker: "cloudflare_deployer",
    description:
      "Uploading the release and activating it on the Cloudflare platform.",
    detail:
      "The deployer uploads the prepared release. The provider must return the deployment URL.",
  },
  {
    id: "verify",
    label: "Verify health",
    worker: "health_verifier",
    description:
      "Checking the deployed release to confirm that the application is healthy.",
    detail:
      "Health checks run against the provider-returned URL before the deployment is marked successful.",
  },
];

const activeStageIndex: Record<
  Exclude<DeploymentStatus, "failed" | "cancelled">,
  number
> = {
  awaiting_approval: 0,
  queued: 1,
  analyzing: 2,
  planning: 3,
  building: 4,
  scanning: 5,
  deploying: 6,
  verifying: 7,
  success: 8,
};

// Screenshot ke according first four stages completed hain.
const cancelledCompletedStageCount = 4;

export function DeploymentWorkflow({
  status,
  failedStage,
  workflowSteps,
}: DeploymentWorkflowProps) {
  const [expandedStages, setExpandedStages] = useState<string[]>([]);

  const failedIndex =
    status === "failed"
      ? stages.findIndex((stage) => stage.id === failedStage)
      : -1;

  const currentIndex =
    status === "failed"
      ? failedIndex
      : status === "cancelled"
        ? -1
        : activeStageIndex[status];

  const toggleStage = (id: string) => {
    setExpandedStages((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  return (
    <Card className="w-full min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-none">
      <CardContent className="p-0">
        {/* Header */}
        <div className="border-b border-border px-4 py-3.5 sm:px-5">
          <h2 className="text-sm font-semibold text-card-foreground">
            Workflow
          </h2>
        </div>

        {/* Workflow stages */}
        <div className="w-full min-w-0">
          {stages.map((stage, index) => {
            const isCancelled = status === "cancelled";

            const step = stage.worker ? workflowSteps[stage.worker] : undefined;

            const isFailed = stage.worker
              ? step?.status === "failed"
              : status === "failed" && index === failedIndex;

            const isCompleted = stage.worker
              ? step?.status === "succeeded"
              : status === "success" ||
                (status !== "awaiting_approval" &&
                  status !== "queued" &&
                  index < currentIndex);

            const isCurrent = stage.worker
              ? step?.status === "running"
              : status !== "failed" &&
                status !== "cancelled" &&
                index === currentIndex &&
                status !== "success";

            const isQueued = status === "queued" && index === 1;

            const isNotRun =
              isCancelled && !isCompleted && !isCurrent && !isFailed;

            const isExpanded = expandedStages.includes(stage.id);

            let description = stage.description;

            if (index === 0 && status === "awaiting_approval") {
              description =
                "Waiting for an eligible approver other than the requester.";
            } else if (index === 0 && status !== "awaiting_approval") {
              description =
                "Production approval completed. Deployment accepted for processing.";
            } else if (index === 1 && status === "queued") {
              description =
                "Accepted and waiting for an available deployment worker. No stage is active yet.";
            } else if (isCancelled && isNotRun) {
              description =
                "This stage was not started because the deployment was cancelled.";
            } else if (isFailed) {
              description =
                "This stage failed. Review the failure details above.";
            }

            const showDetails = isCompleted || isCurrent || isFailed;

            return (
              <div
                key={stage.id}
                className="border-b border-border last:border-b-0"
              >
                <div className="flex min-w-0 flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-start sm:gap-3 sm:px-5">
                  {/* Stage icon and content */}
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      {isFailed ? (
                        <AlertCircle className="size-4.25 text-red-600 dark:text-red-400" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="size-4.25 text-[#16794A] dark:text-[#45D483]" />
                      ) : isCurrent && status === "awaiting_approval" ? (
                        <Clock3 className="size-4.25 text-[#9A5B00] dark:text-[#F5A524]" />
                      ) : isQueued ? (
                        <CircleDashed className="size-4.25 text-muted-foreground" />
                      ) : isCurrent ? (
                        <LoaderCircle className="size-4.25 animate-spin text-[#0062D1] dark:text-[#52A8FF]" />
                      ) : (
                        <CircleDashed className="size-4.25 text-muted-foreground" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Stage title and metadata */}
                      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <p
                          className={`min-w-0 text-[13px] font-medium leading-snug ${
                            isFailed
                              ? "text-red-600 dark:text-red-400"
                              : isCompleted || isCurrent
                                ? "text-card-foreground"
                                : "text-muted-foreground"
                          }`}
                        >
                          {stage.label}
                        </p>

                        {stage.worker && (
                          <code className="max-w-full break-all rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] leading-relaxed text-muted-foreground">
                            {stage.worker}
                          </code>
                        )}

                        {isFailed && (
                          <span className="rounded bg-red-500/10 px-1.5 py-0.5 text-[10px] font-medium text-red-600 dark:text-red-400">
                            Failed
                          </span>
                        )}

                        {step && (
                          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                            attempt {step.attempt}
                          </code>
                        )}
                      </div>

                      {/* Description */}
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {description}
                      </p>

                      {/* Stage details */}
                      {showDetails && stage.id !== "approval" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-expanded={isExpanded}
                          onClick={() => toggleStage(stage.id)}
                          className="mt-1.5 h-7 w-fit gap-1 rounded-md px-2 text-xs font-medium text-[#7D57EF] transition-colors hover:bg-muted hover:text-[#6D4BD1] dark:text-[#A78BFA] dark:hover:bg-muted dark:hover:text-[#C4B5FD] cursor-pointer"
                        >
                          Stage details
                          {isExpanded ? (
                            <ChevronUp className="size-3.5" />
                          ) : (
                            <ChevronDown className="size-3.5" />
                          )}
                        </Button>
                      )}

                      {/* Expanded content */}
                      {isExpanded && showDetails && (
                        <div className="mt-2 rounded-md border border-border bg-muted/50 p-3">
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {stage.detail}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Timestamp / stage status */}
                  <div className="flex shrink-0 items-center justify-end pl-7 sm:pl-0 sm:pt-0.5">
                    <span className="inline-flex flex-wrap items-center justify-end gap-1 font-mono text-[10px] leading-relaxed text-muted-foreground sm:text-[11px]">
                      {isFailed ? (
                        "Failed"
                      ) : isNotRun ? (
                        "Not run"
                      ) : stage.worker ? (
                        step ? (
                          <>
                            <span>
                              {formatStepTime(step.started_at) ?? "—"}
                            </span>
                            {step.finished_at && (
                              <>
                                <ArrowRight className="size-3 shrink-0" />
                                <span>{formatStepTime(step.finished_at)}</span>
                              </>
                            )}
                          </>
                        ) : (
                          "Not started"
                        )
                      ) : isCompleted ? (
                        "Completed"
                      ) : isCurrent && status === "awaiting_approval" ? (
                        "Awaiting approval"
                      ) : isQueued ? (
                        "Waiting"
                      ) : (
                        "—"
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
