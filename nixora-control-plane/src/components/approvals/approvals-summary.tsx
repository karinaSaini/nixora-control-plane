import {
  CheckCircle2,
  Clock3,
  Timer,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type ApprovalsSummaryProps = {
  counts: {
    pending: number;
    approved: number;
    rejected: number;
    expired: number;
  };
};

type SummaryItem = {
  key: keyof ApprovalsSummaryProps["counts"];
  label: string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
};

const summaryItems: SummaryItem[] = [
  {
    key: "pending",
    label: "Pending",
    description: "Awaiting a decision",
    icon: Clock3,
    iconClass: "text-amber-500",
  },
  {
    key: "approved",
    label: "Approved",
    description: "Successfully approved",
    icon: CheckCircle2,
    iconClass: "text-emerald-500",
  },
  {
    key: "rejected",
    label: "Rejected",
    description: "Requests declined",
    icon: XCircle,
    iconClass: "text-red-500",
  },
  {
    key: "expired",
    label: "Expired",
    description: "Passed their deadline",
    icon: Timer,
    iconClass: "text-orange-500",
  },
];

export function ApprovalsSummary({ counts }: ApprovalsSummaryProps) {
  return (
    <section
      data-onboarding="approvals-summary"
      aria-label="Approval summary"
      className="mb-6 grid w-full grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:mb-7 xl:grid-cols-4"
    >
      {summaryItems.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.key}
            className="min-w-0 rounded-xl border-border bg-card shadow-none transition-colors duration-200 hover:border-foreground/20"
          >
            <CardContent className="flex min-h-33 flex-col justify-between gap-5 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-medium text-muted-foreground">
                  {item.label}
                </p>

                <Icon
                  aria-hidden="true"
                  className={`size-4.5 shrink-0 ${item.iconClass}`}
                  strokeWidth={1.8}
                />
              </div>

              <div className="flex items-end justify-between gap-3">
                <p className="text-2xl font-semibold leading-none tracking-tight text-card-foreground tabular-nums sm:text-3xl">
                  {counts[item.key]}
                </p>

                <p className="max-w-31.25 text-right text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
