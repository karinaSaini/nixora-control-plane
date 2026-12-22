function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-muted/60 ${className}`} />
  );
}

function SkeletonCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-card ${className}`}
    >
      {children}
    </div>
  );
}

export function WorkloadDetailsLoadingSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-5">
      {/* Workload header */}
      <section className="flex min-w-0 flex-col gap-5">
        <div className="flex min-w-0 flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          {/* Workload information */}
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Skeleton className="h-8 w-52 max-w-full sm:h-9" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>

            {/* Type · Provider · Environment */}
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-4 w-24" />
              <span className="text-muted-foreground">·</span>
              <Skeleton className="h-4 w-20" />
              <span className="text-muted-foreground">·</span>
              <Skeleton className="h-4 w-24" />
            </div>

            {/* Runtime target chip */}
            <div>
              <Skeleton className="h-7 w-28 rounded-md" />
            </div>
          </div>

          {/* Header actions */}
          <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
            <Skeleton className="h-10 w-full sm:w-48" />
            <Skeleton className="h-10 w-full sm:w-40" />
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex gap-6 overflow-hidden border-b border-border pb-3">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-28" />
      </div>

      {/* Overview content */}
      <div className="mt-0 grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
        {/* Main column */}
        <div className="order-last flex min-w-0 flex-col gap-5 sm:order-0">
          {/* Active deployment */}
          <SkeletonCard>
            <div className="px-4 pb-4 pt-4 sm:px-5 sm:pt-5">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="mt-2 h-3 w-64 max-w-full" />
            </div>

            <div className="px-4 pb-4 sm:px-5 sm:pb-5">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>

              {/* Site URL panel */}
              <div className="mt-4 rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-6 w-28 rounded-md" />
                </div>

                <Skeleton className="mt-4 h-4 w-full max-w-sm" />
                <Skeleton className="mt-3 h-3 w-40" />

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
            </div>
          </SkeletonCard>

          {/* Recent deployments */}
          <SkeletonCard>
            <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div>
                <Skeleton className="h-4 w-36" />
                <Skeleton className="mt-2 h-3 w-44" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>

            <div className="border-t border-border">
              <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(100px,1fr)_minmax(100px,0.8fr)_minmax(120px,1fr)] gap-4 border-b border-border bg-muted/30 px-5 py-3 sm:grid">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-3 w-12" />
                <Skeleton className="ml-auto h-3 w-14" />
              </div>

              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 border-b border-border px-4 py-3.5 last:border-b-0 sm:grid-cols-[minmax(0,1.4fr)_minmax(100px,1fr)_minmax(100px,0.8fr)_minmax(120px,1fr)] sm:items-center sm:gap-4 sm:px-5"
                >
                  <div className="flex items-center justify-between gap-2 sm:block">
                    <Skeleton className="h-3 w-20 sm:hidden" />
                    <Skeleton className="h-3.5 w-24" />
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:block">
                    <Skeleton className="h-3 w-12 sm:hidden" />
                    <Skeleton className="h-3.5 w-20" />
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:block">
                    <Skeleton className="h-3 w-14 sm:hidden" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <Skeleton className="h-3 w-14 sm:hidden" />
                    <Skeleton className="h-3.5 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </SkeletonCard>

          {/* Danger zone */}
          <SkeletonCard>
            <div className="p-4 sm:p-5">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="mt-2 h-3 w-full max-w-sm" />
              <Skeleton className="mt-5 h-9 w-32" />
            </div>
          </SkeletonCard>
        </div>

        {/* Sidebar */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Workload configuration */}
          <SkeletonCard>
            <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div>
                <Skeleton className="h-4 w-40" />
                <Skeleton className="mt-2 h-3 w-44" />
              </div>
              <Skeleton className="h-9 w-28 shrink-0" />
            </div>

            <div className="px-4 pb-2 sm:px-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-2 border-b border-border py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3.5 w-28" />
                </div>
              ))}
            </div>
          </SkeletonCard>

          {/* Source bundles */}
          <SkeletonCard>
            <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
              <div>
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-2 h-3 w-36" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>

            <div className="border-t border-border">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex min-w-0 flex-col gap-3 border-b border-border px-4 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Skeleton className="size-9 shrink-0 rounded-lg" />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <Skeleton className="h-3 w-36 max-w-full" />
                      <Skeleton className="h-3 w-44 max-w-full" />
                      <Skeleton className="h-2.5 w-28 max-w-full" />
                    </div>
                  </div>

                  <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 border-t border-border bg-muted/30 px-4 py-3 sm:px-5">
              <Skeleton className="mt-0.5 size-3.5 shrink-0 rounded-full" />
              <Skeleton className="h-3 w-full max-w-xs" />
            </div>
          </SkeletonCard>
        </div>
      </div>
    </div>
  );
}
