import { ArrowRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const actions = [
  {
    title: "Create workload",
    description: "Configure a new service",
  },
  {
    title: "New deployment",
    description: "Deploy a verified source",
  },
  {
    title: "Upload source bundle",
    description: "Verify and pin an archive",
  },
  {
    title: "Attach source",
    description: "Pin a commit from GitHub",
  },
  {
    title: "Invite members",
    description: "Manage organization access",
  },
];

export function QuickActions() {
  return (
    <Card className="gap-0 overflow-hidden rounded-xl border-[#29292F] bg-[#101012] py-0 shadow-none">
      <div className="border-b border-[#29292F] px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-medium text-[#F4F4F5]">Quick actions</h2>
      </div>

      <CardContent className="p-0">
        {actions.map((action) => (
          <div
            key={action.title}
            className="group flex min-w-0 items-center justify-between gap-3 border-b border-[#29292F]/70 px-4 py-3 last:border-0 transition-colors hover:bg-white/2.5"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[#E4E4E7]">
                {action.title}
              </p>

              <p className="mt-0.5 text-xs text-[#A1A1AA]">
                {action.description}
              </p>
            </div>

            <ArrowRight className="size-3.5 shrink-0 text-[#85858F] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
