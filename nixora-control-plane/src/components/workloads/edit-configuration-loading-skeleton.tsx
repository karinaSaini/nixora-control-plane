import { Skeleton } from "@/components/ui/skeleton";

export function EditConfigurationLoadingSkeleton() {
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-5xl flex-col px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      {/* Page Header */}
      <div className="min-w-0">
        <Skeleton className="mt-3 h-8 w-56 rounded-md sm:h-9" />
        <Skeleton className="mt-3 h-3.5 w-80 max-w-full rounded-md" />
      </div>

      {/* Configuration Form */}
      <div className="mt-8 w-full min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5 lg:p-6">
        {/* Workload configuration */}
        <div>
          <Skeleton className="h-3.5 w-40 rounded-md" />
          <Skeleton className="mt-2 h-3 w-64 max-w-full rounded-md" />

          <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24 rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Infrastructure & Runtime */}
        <div className="mt-7">
          <Skeleton className="h-3.5 w-44 rounded-md" />
          <Skeleton className="mt-2 h-3 w-64 max-w-full rounded-md" />

          <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-20 rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Metadata */}
        <div className="mt-7 space-y-3">
          <Skeleton className="h-3.5 w-36 rounded-md" />
          <Skeleton className="h-[100px] w-full rounded-md" />
          <Skeleton className="h-3 w-64 max-w-full rounded-md" />
        </div>

        {/* Draft Revision */}
        <div className="mt-7 rounded-lg border border-border bg-muted/50 px-4 py-3.5">
          <Skeleton className="h-3 w-44 rounded-md" />
          <Skeleton className="mt-3 h-4 w-64 max-w-full rounded-md" />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <Skeleton className="h-10 w-full rounded-md sm:w-40" />
        <Skeleton className="h-10 w-full rounded-md sm:w-28" />
      </div>
    </div>
  );
}
