import { Clock3, LoaderCircle, CircleCheck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const stats = [
  {
    title: "Workloads",
    value: "5",
    description: "4 active · 1 archived",
    status: "default",
  },
  {
    title: "Latest deployment",
    value: "dpl_0187",
    description: "checkout-api · Waiting for approval",
    status: "waiting",
  },
  {
    title: "In progress",
    value: "dpl_0186",
    description: "storefront · Building",
    status: "building",
  },
  {
    title: "Last deployed",
    value: "dpl_0184",
    description: "checkout-api · Nov 2, 09:08",
    status: "success",
  },
] as const;

export function OverviewStats() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card
          key={stat.title}
          className="flex flex-col gap-3 rounded-card bg-card shadow-none"
        >
          <CardContent className="flex min-h-30 flex-col justify-center p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">{stat.title}</p>

            <div className="mt-2 flex min-w-0 items-center gap-2">
              {stat.status === "waiting" && (
                <Clock3 className="overview-status-waiting size-4.25 shrink-0" />
              )}

              {stat.status === "building" && (
                <LoaderCircle className="overview-status-building size-4.5 shrink-0" />
              )}

              {stat.status === "success" && (
                <CircleCheck className="overview-status-success size-4.25 shrink-0" />
              )}

              <span className="min-w-0 break-all text-lg font-medium tracking-tight text-card-foreground sm:text-[21px]">
                {stat.value}
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
