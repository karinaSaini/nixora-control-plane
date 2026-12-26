"use client";

import { useState } from "react";

import type {
  DeploymentStep,
  DeploymentWorkflowStep,
} from "@/lib/api/deployment-steps";

type StepData = DeploymentStep | DeploymentWorkflowStep;

type DeploymentStepsProps = {
  workflowSteps: Record<string, DeploymentWorkflowStep>;
  releaseStep: DeploymentStep | null;
};

const steps = [
  {
    name: "analyzer",
    label: "Analyze source",
    description: "Detect application framework, runtime and dependencies.",
  },
  {
    name: "planner",
    label: "Plan deployment",
    description: "Prepare the deployment plan and evaluate policies.",
  },
  {
    name: "builder",
    label: "Build application",
    description: "Install dependencies and build the application.",
  },
  {
    name: "client_bundle_secret_scan",
    label: "Security scan",
    description: "Inspect client bundle for exposed secrets.",
  },
  {
    name: "release_diff",
    label: "Release comparison",
    description: "Compare this release with the previous successful deployment.",
    optional: true,
  },
  {
    name: "cloudflare_deployer",
    label: "Deploy to Cloudflare",
    description: "Upload and activate the application release.",
  },
  {
    name: "health_verifier",
    label: "Health verification",
    description: "Verify the deployed application's health.",
  },
];

function formatTimestamp(value: string | null): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
}

function formatDuration(step: StepData): string {
  if (!step.started_at || !step.finished_at) return "—";

  const start = new Date(step.started_at).getTime();
  const finish = new Date(step.finished_at).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(finish)) return "—";

  const seconds = Math.max(0, Math.round((finish - start) / 1000));

  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}m ${remainingSeconds}s`;
}

function formatStatus(status?: string) {
  switch (status) {
    case "succeeded":
      return {
        label: "Succeeded",
        className:
          "border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400",
      };
    case "failed":
      return {
        label: "Failed",
        className:
          "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
      };
    case "running":
      return {
        label: "Running",
        className:
          "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
      };
    default:
      return {
        label: "Not started",
        className: "border-border bg-muted text-muted-foreground",
      };
  }
}

function hasContent(value: unknown): boolean {
  if (value == null) return false;

  if (
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length === 0
  ) {
    return false;
  }

  return true;
}

function JsonSection({
  title,
  value,
}: {
  title: string;
  value: unknown;
}) {
  if (!hasContent(value)) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-foreground">{title}</p>
      <pre className="max-h-80 overflow-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

export function DeploymentSteps({
  workflowSteps,
  releaseStep,
}: DeploymentStepsProps) {
  const [expandedSteps, setExpandedSteps] = useState<string[]>([]);

  const toggleStep = (name: string) => {
    setExpandedSteps((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="border-b border-border px-4 py-4 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">
          Deployment steps
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Execution details for each stage of this deployment.
        </p>
      </div>

      <div className="divide-y divide-border">
        {steps.map((definition, index) => {
          const step: StepData | undefined =
            definition.name === "release_diff"
              ? releaseStep ?? undefined
              : workflowSteps[definition.name];

          const status = formatStatus(step?.status);
          const expanded = expandedSteps.includes(definition.name);

          return (
            <div key={definition.name} className="px-4 py-4 sm:px-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3 className="text-sm font-medium text-foreground">
                      {definition.label}
                    </h3>

                    {definition.optional && (
                      <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                        Optional
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {definition.description}
                  </p>

                  {step && (
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      Attempt {step.attempt}
                      {" · "}
                      Duration: {formatDuration(step)}
                    </p>
                  )}
                </div>

                <span
                  className={`inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${status.className}`}
                >
                  {status.label}
                </span>
              </div>

              {step && (
                <div className="mt-3 grid grid-cols-1 gap-3 rounded-lg bg-muted/40 p-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] text-muted-foreground">
                      Started
                    </p>
                    <p className="mt-1 text-xs text-foreground">
                      {formatTimestamp(step.started_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground">
                      Finished
                    </p>
                    <p className="mt-1 text-xs text-foreground">
                      {formatTimestamp(step.finished_at)}
                    </p>
                  </div>
                </div>
              )}

              {step && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => toggleStep(definition.name)}
                    aria-expanded={expanded}
                    className="text-xs font-medium text-[#7D57EF] hover:text-[#6D4BD1] dark:text-[#A78BFA] dark:hover:text-[#C4B5FD]"
                  >
                    {expanded ? "Hide details" : "View details"}
                  </button>

                  {expanded && (
                    <div className="mt-3 space-y-4">
                      <JsonSection title="Input" value={step.input} />
                      <JsonSection title="Output" value={step.output} />
                      <JsonSection title="Error" value={step.error} />

                      {!hasContent(step.input) &&
                        !hasContent(step.output) &&
                        !hasContent(step.error) && (
                          <p className="text-xs text-muted-foreground">
                            No additional details available for this step.
                          </p>
                        )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
