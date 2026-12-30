import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const actions = [
  {
    title: "Create workload",
    description: "Configure a new service",
    href: "/workloads/create",
  },
  {
    title: "New deployment",
    description: "Deploy a verified source",
    href: "/workloads",
  },
  {
    title: "Upload source bundle",
    description: "Verify and pin an archive",
    href: "/workloads",
  },
  {
    title: "Attach source",
    description: "Pin a commit from GitHub",
    href: "/deployments/new/github-source",
  },
  {
    title: "Invite members",
    description: "Manage organization access",
    href: "/organization",
  },
];

export function QuickActions() {
  return (
    <Card
      data-onboarding="quick-actions"
      className="gap-0 overflow-hidden rounded-card bg-card py-0 shadow-none"
    >
      <div className="border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-medium text-card-foreground">
          Quick actions
        </h2>
      </div>

      <CardContent className="p-0">
        {actions.map((action) => (
          <Link
            key={action.title}
            href={action.href}
            className="overview-row-hover group flex min-w-0 items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-card-foreground">
                {action.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {action.description}
              </p>
            </div>

            <ArrowRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
