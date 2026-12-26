import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ApprovalDetailSkeleton() {
  return (
    <section className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
      {/* Page heading */}
      <div className="space-y-3 pb-6">
        <Skeleton className="h-8 w-64 rounded-md sm:h-9 sm:w-80" />
        <Skeleton className="h-4 w-full max-w-2xl rounded-md" />
        <Skeleton className="h-4 w-3/4 max-w-xl rounded-md" />
      </div>

      {/* Main content */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] xl:gap-6">
        {/* Left column */}
        <div className="min-w-0 space-y-5">
          {/* Deployment details */}
          <Card className="min-w-0 bg-card">
            <CardContent className="space-y-6 p-5 sm:p-6">
              <div className="space-y-2">
                <Skeleton className="h-5 w-44 rounded-md" />
                <Skeleton className="h-3.5 w-72 max-w-full rounded-md" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex min-h-[88px] flex-col justify-center rounded-xl border border-border/70 bg-muted/15 px-4 py-3.5"
                  >
                    <Skeleton className="h-3 w-24 rounded" />
                    <Skeleton className="mt-3 h-4 w-3/4 rounded-md" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Approval reason */}
          <Card className="bg-card">
            <CardContent className="space-y-3 p-5">
              <Skeleton className="h-5 w-36 rounded-md" />
              <Skeleton className="h-27.5 w-full rounded-md" />
              <div className="flex justify-end">
                <Skeleton className="h-3 w-16 rounded" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <aside className="min-w-0 lg:sticky lg:top-6">
          <Card className="bg-card">
            <CardContent className="space-y-5 p-5">
              <Skeleton className="h-5 w-40 rounded-md" />

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
                  <Skeleton className="mb-3 h-3 w-28 rounded" />
                  <Skeleton className="h-4 w-full rounded-md" />
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
                  <Skeleton className="mb-3 h-3 w-24 rounded" />
                  <Skeleton className="h-4 w-3/4 rounded-md" />
                </div>
              </div>

              <div className="space-y-2.5">
                <Skeleton className="h-11 w-full rounded-md" />
                <Skeleton className="h-11 w-full rounded-md" />
              </div>

              <div className="space-y-2">
                <Skeleton className="mx-auto h-3 w-4/5 rounded" />
                <Skeleton className="mx-auto h-3 w-3/5 rounded" />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
}
