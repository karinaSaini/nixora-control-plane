import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export type DeploymentEvent = {
  id: string;
  sequence: number;
  type: string;
  from_status?: string | null;
  to_status?: string | null;
  payload?: Record<string, unknown> | null;
  created_at?: string | null;
};

type DeploymentEventsProps = {
  events: DeploymentEvent[];
  formatDate: (value?: string | null) => string | undefined;
};

const EVENT_PRESENTATION: Record<
  string,
  { title: string; description: string }
> = {
  "deployment.accepted": {
    title: "Deployment accepted",
    description: "The deployment request has been accepted.",
  },
  "deployment.analysis.started": {
    title: "Analysis started",
    description: "The deployment is being analyzed.",
  },
  "deployment.analysis.completed": {
    title: "Analysis completed",
    description: "Deployment analysis has been completed.",
  },
  "deployment.plan.approved": {
    title: "Plan approved",
    description: "The deployment plan has been approved.",
  },
  "deployment.build.completed": {
    title: "Build completed",
    description: "The application build has completed.",
  },
  "deployment.provider.accepted": {
    title: "Provider accepted deployment",
    description: "The deployment has been accepted by the provider.",
  },
  "deployment.verification.completed": {
    title: "Verification completed",
    description: "The deployment passed verification.",
  },
  "deployment.verification.failed": {
    title: "Verification failed",
    description: "The deployment did not pass verification.",
  },
  "deployment.step.failed": {
    title: "Deployment step failed",
    description: "A deployment workflow step encountered an error.",
  },
  "deployment.approval.approved": {
    title: "Approval granted",
    description: "The deployment has been approved.",
  },
  "deployment.approval.rejected": {
    title: "Approval rejected",
    description: "The deployment approval was rejected.",
  },
  "deployment.approval.expired": {
    title: "Approval expired",
    description: "The approval request expired before a decision.",
  },
  "deployment.approval.authorization_lost": {
    title: "Approval authorization lost",
    description: "The approval authorization is no longer valid.",
  },
  "rollback.requested": {
    title: "Rollback requested",
    description: "A rollback operation has been requested.",
  },
  "rollback.completed": {
    title: "Rollback completed",
    description: "The rollback operation completed successfully.",
  },
  "rollback.failed": {
    title: "Rollback failed",
    description: "The rollback operation could not be completed.",
  },
};

function formatLabel(value: string) {
  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getEventPresentation(type: string) {
  return (
    EVENT_PRESENTATION[type] ?? {
      title: formatLabel(type.replace(/\./g, " ")),
      description: "A deployment activity was recorded.",
    }
  );
}

function getStatusStyle(status?: string | null) {
  const normalized = status?.toLowerCase().replace(/[\s-]/g, "_");

  if (!normalized) return "";

  if (
    ["failed", "failure", "rejected", "expired", "error"].includes(normalized)
  ) {
    return " bg-destructive/10 text-destructive";
  }

  if (
    [
      "awaiting",
      "awaiting_approval",
      "pending",
      "approval_pending",
      "waiting",
      "in_progress",
    ].includes(normalized)
  ) {
    return " bg-amber-500/10 text-amber-600 dark:text-amber-400";
  }

  if (
    [
      "completed",
      "success",
      "succeeded",
      "approved",
      "active",
      "ready",
    ].includes(normalized)
  ) {
    return " bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
  }

  return " bg-muted text-muted-foreground";
}

function getStatusLabel(status?: string | null) {
  if (!status) return null;

  const labels: Record<string, string> = {
    awaiting_approval: "Awaiting approval",
    approval_pending: "Awaiting approval",
    in_progress: "In progress",
    succeeded: "Succeeded",
  };

  return labels[status.toLowerCase()] ?? formatLabel(status);
}

function getUsefulDetails(payload?: Record<string, unknown> | null) {
  if (!payload) return [];

  const details: { label: string; value: string }[] = [];

  if (payload.approval_required === true) {
    details.push({
      label: "Approval",
      value: "Required",
    });
  }

  if (typeof payload.failure_code === "string") {
    const code = payload.failure_code
      .replace(/^DEPLOYMENT_/, "")
      .replace(/^ROLLBACK_/, "");

    details.push({
      label: "Failure reason",
      value: formatLabel(code),
    });
  }

  return details;
}

export function DeploymentEvents({
  events,
  formatDate,
}: DeploymentEventsProps) {
  const sortedEvents = [...events].sort((a, b) => b.sequence - a.sequence);

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Deployment events
          </h2>

          <Badge
            variant="secondary"
            className="rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums"
          >
            {events.length}
          </Badge>
        </div>

        <p className="mt-1 text-sm text-muted-foreground">
          Activity and status changes for this deployment.
        </p>
      </div>

      {sortedEvents.length === 0 ? (
        <div className="px-5 py-16 text-center sm:px-6">
          <p className="text-sm font-medium text-foreground">
            No events recorded yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Deployment activity will appear here once your deployment starts.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {sortedEvents.map((event) => {
            const presentation = getEventPresentation(event.type);
            const details = getUsefulDetails(event.payload);
            const fromStatus = getStatusLabel(event.from_status);
            const toStatus = getStatusLabel(event.to_status);

            return (
              <article
                key={event.id}
                className="px-5 py-5 transition-colors hover:bg-muted/20 sm:px-6 sm:py-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold leading-6 text-foreground sm:text-base">
                        {presentation.title}
                      </h3>
                    </div>

                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {presentation.description}
                    </p>

                    {(fromStatus || toStatus) && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {fromStatus && (
                          <Badge
                            variant="outline"
                            className={` border-0 rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(event.from_status)}`}
                          >
                            {fromStatus}
                          </Badge>
                        )}

                        {fromStatus && toStatus && (
                          <ArrowRight
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}

                        {toStatus && (
                          <Badge
                            variant="outline"
                            className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(event.to_status)}`}
                          >
                            {toStatus}
                          </Badge>
                        )}
                      </div>
                    )}

                    {details.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
                        {details.map((detail) => (
                          <div key={detail.label} className="min-w-0">
                            <p className="text-xs font-medium text-muted-foreground">
                              {detail.label}
                            </p>
                            <p className="mt-1 text-sm font-medium text-foreground">
                              {detail.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:min-w-[150px] sm:justify-end">
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">
                      {formatDate(event.created_at) ?? "Date unavailable"}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
