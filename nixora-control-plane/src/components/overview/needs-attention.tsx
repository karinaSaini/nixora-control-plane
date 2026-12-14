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
    <Card className="gap-0 overflow-hidden rounded-xl border-[#29292F] bg-[#101012] py-0 shadow-none">
      <div className="border-b border-[#29292F] px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-medium text-[#F4F4F5]">Needs attention</h2>
      </div>

      <CardContent className="p-0">
        {attentionItems.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 border-b border-[#29292F] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="flex min-w-0 items-start gap-3">
              {item.type === "waiting" ? (
                <Clock3 className="mt-0.5 size-4 shrink-0 text-[#F5A524]" />
              ) : (
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#FF6166]" />
              )}

              <div className="min-w-0">
                <p className="text-sm font-medium text-[#E4E4E7]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-5 text-[#92929B]">
                  {item.description}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-9 shrink-0 cursor-pointer rounded-md border border-[#303036] bg-[#222222] px-3 text-xs text-[#E4E4E7] shadow-none hover:border-[#45454D] hover:bg-white/6 hover:text-white"
            >
              {item.action}
            </Button>
          </div>
        ))}

        <p className="px-4 py-3 text-[11px] text-[#92929B] sm:px-5">
          From your most recent deployments. Open a deployment to review or act.
        </p>
      </CardContent>
    </Card>
  );
}
