"use client";

import {
  LockKeyhole,
  UserRound,
  Clock3,
  CircleCheck,
  RefreshCw,
  CircleX,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export type ApprovalState =
  | "eligible"
  | "not_eligible"
  | "separation_required"
  | "stale"
  | "policy_conflict"
  | "already_decided"
  | "rejected"
  | "expired";

type ApprovalStatePanelProps = {
  state: ApprovalState;
  onRefresh?: () => void;
  onViewDeployment?: () => void;
  onBackToDeployment?: () => void;
  decisionDetails?: {
    person?: string;
    time?: string;
    reason?: string;
  };
};

const stateMessages: Record<
  Exclude<ApprovalState, "eligible">,
  {
    title: string;
    description: string;
    icon: React.ElementType;
    containerClass: string;
    iconClass: string;
  }
> = {
  not_eligible: {
    title: "You can view this request but can’t approve it",
    description:
      "Your role isn’t eligible under production-admin · v3. Ask an organization admin.",
    icon: LockKeyhole,
    containerClass: "border-border/70 bg-muted/40 text-foreground",
    iconClass: "text-muted-foreground",
  },

  separation_required: {
    title: "Ask another eligible approver",
    description: "You requested this deployment, so someone else must decide.",
    icon: UserRound,
    containerClass:
      "border-amber-500/30 bg-[#FFF6E5] dark:border-[#F5A524]/30 dark:bg-[#1F1607]",
    iconClass: "text-[#B77912] dark:text-[#F5A524]",
  },

  stale: {
    title: "This request changed",
    description:
      "Source, configuration, policy or deadline changed since you opened it. Refresh and review again — nothing was submitted.",
    icon: Clock3,
    containerClass:
      "border-amber-500/30 bg-[#FFF6E5] dark:border-[#F5A524]/30 dark:bg-[#1F1607]",
    iconClass: "text-[#B77912] dark:text-[#F5A524]",
  },

  policy_conflict: {
    title: "The approval policy changed",
    description: "Refresh the deployment to see its current workflow state.",
    icon: Clock3,
    containerClass:
      "border-amber-500/30 bg-[#FFF6E5] dark:border-[#F5A524]/30 dark:bg-[#1F1607]",
    iconClass: "text-[#B77912] dark:text-[#F5A524]",
  },

  already_decided: {
    title: "This approval has already been decided",
    description:
      "Another eligible approver has already made a decision on this deployment.",
    icon: CircleCheck,
    containerClass:
      "border-emerald-500/30 bg-[#EAF7EF] dark:border-[#45D483]/30 dark:bg-[#0A1F14]",
    iconClass: "text-[#21834B] dark:text-[#45D483]",
  },

  rejected: {
    title: "This deployment was rejected",
    description:
      "The approval request was rejected. A new deployment request is required.",
    icon: CircleX,
    containerClass:
      "border-red-500/30 bg-[#FFECEC] dark:border-[#FF6166]/30 dark:bg-[#240D0E]",
    iconClass: "text-[#C9363D] dark:text-[#FF6166]",
  },

  expired: {
    title: "This approval request has expired",
    description:
      "The decision deadline has passed. Create a new deployment request to continue.",
    icon: CircleX,
    containerClass:
      "border-red-500/30 bg-[#FFECEC] dark:border-[#FF6166]/30 dark:bg-[#240D0E]",
    iconClass: "text-[#C9363D] dark:text-[#FF6166]",
  },
};

export function ApprovalStatePanel({
  state,
  onRefresh,
  onViewDeployment,
  onBackToDeployment,
  decisionDetails,
}: ApprovalStatePanelProps) {
  if (state === "eligible") return null;

  const message = stateMessages[state];
  const Icon = message.icon;

  const isRefreshable = state === "stale" || state === "policy_conflict";

  const isAlreadyDecided = state === "already_decided";

  const isFinalState = state === "rejected" || state === "expired";

  return (
    <section
      className={`mb-6 w-full min-w-0 rounded-xl border p-3.5 sm:p-4 md:p-5 ${message.containerClass}`}
    >
      <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        {/* Message content */}
        <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3">
          <Icon
            className={`mt-0.5 size-5 shrink-0 ${message.iconClass}`}
            strokeWidth={2}
          />

          <div className="min-w-0 flex-1">
            <h2
              className={`wrap-break-word text-sm font-semibold leading-5 sm:text-[15px] ${message.iconClass}`}
            >
              {message.title}
            </h2>

            <p className="mt-1 wrap-break-word text-sm leading-relaxed text-muted-foreground">
              {message.description}
            </p>

            {/* Decision details */}
            {(isAlreadyDecided || isFinalState) && (
              <div className="mt-3 mx-auto grid w-full max-w-2xl grid-cols-1 gap-3 rounded-lg border border-border/60 bg-background/60 p-3 sm:mx-0 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-3 sm:p-3.5">
                {" "}
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {state === "rejected" ? "Rejected by" : "Approved by"}
                  </p>

                  <p className="mt-0.5 wrap-break-word text-sm font-medium">
                    {decisionDetails?.person || "Not available"}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Decision time</p>

                  <p className="mt-0.5 wrap-break-word text-sm font-medium">
                    {decisionDetails?.time || "Not available"}
                  </p>
                </div>
                {decisionDetails?.reason && (
                  <div className="col-span-1 min-w-0 sm:col-span-2">
                    <p className="text-xs text-muted-foreground">
                      {state === "rejected" ? "Rejection reason" : "Reason"}
                    </p>

                    <p className="mt-0.5 wrap-break-word text-sm leading-relaxed">
                      {decisionDetails.reason}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {(isRefreshable || isAlreadyDecided || isFinalState) && (
          <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center lg:shrink-0 lg:justify-end">
            {isRefreshable && (
              <Button
                type="button"
                variant="outline"
                onClick={onRefresh}
                className="btn-surface h-10 w-full cursor-pointer gap-2 whitespace-nowrap sm:h-11 sm:w-auto"
              >
                <RefreshCw className="size-4 shrink-0" />
                {state === "stale" ? "Refresh request" : "Refresh"}
              </Button>
            )}

            {isAlreadyDecided && (
              <Button
                type="button"
                variant="outline"
                onClick={onViewDeployment}
                className="btn-dark h-10 w-full min-w-0 cursor-pointer  sm:h-11 sm:w-auto sm:min-w-40"
              >
                View deployment
              </Button>
            )}

            {isFinalState && (
              <Button
                type="button"
                variant="outline"
                onClick={onBackToDeployment}
                className="btn-surface h-10 w-full cursor-pointer whitespace-nowrap sm:h-11 sm:w-auto "
              >
                Create new deployment
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
