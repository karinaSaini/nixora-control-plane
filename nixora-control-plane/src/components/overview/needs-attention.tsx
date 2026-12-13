import { AlertCircle, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const attentionItems = [
  {
    id: "dpl_0187",
    title: "dpl_0187 is waiting for approval",
    description: "checkout-api · Production · Decision due Nov 2, 10:32 UTC",
    type: "waiting",
    action: "Review approval",
  },
  {
    id: "dpl_0183",
    title: "dpl_0183 failed",
    description: "order-worker · Source check failed",
    type: "failed",
    action: "View deployment",
  },
] as const;

export function NeedsAttention() {
  return (
    <Card className="gap-0 overflow-hidden rounded-card bg-card py-0 shadow-none">
      <div className="border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-medium text-card-foreground">
          Needs attention
        </h2>
      </div>

      <CardContent className="p-0">
        {attentionItems.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 border-b border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="flex min-w-0 items-start gap-3">
              {item.type === "waiting" ? (
                <Clock3 className="overview-status-waiting mt-0.5 size-4 shrink-0" />
              ) : (
                <AlertCircle className="overview-status-failed mt-0.5 size-4 shrink-0" />
              )}

              <div className="min-w-0">
                <p className="text-sm font-medium text-card-foreground">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="btn-surface h-10 shrink-0 cursor-pointer"
            >
              {item.action}
            </Button>
          </div>
        ))}

        <p className="px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
          From your most recent deployments. Open a deployment to review or act.
        </p>
      </CardContent>
    </Card>
  );
}
