import { Skeleton } from "@/components/ui/skeleton";

export function DeploymentsSkeleton() {
  return (
    <div role="status" aria-label="Loading deployments" className="w-full">
      {/* Desktop table skeleton */}
      <div className="hidden overflow-x-auto md:block">
        <div className="min-w-[1150px]">
          {/* Table headings */}
          <div className="grid grid-cols-[1.5fr_100px_120px_120px_140px_90px_120px_240px] gap-4 border-b border-[#29292F] px-4 py-3">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-3 w-16 rounded" />
            ))}
          </div>

          {/* Table rows */}
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-[1.5fr_100px_120px_120px_140px_90px_120px_240px] items-center gap-4 border-b border-[#29292F]/70 px-4 py-5"
            >
              {/* Deployment */}
              <div className="flex items-center gap-3">
                <Skeleton className="size-8 shrink-0 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-28 rounded" />
                  <Skeleton className="h-2.5 w-20 rounded" />
                </div>
              </div>

              {/* Target */}
              <Skeleton className="h-3 w-16 rounded" />

              {/* Environment */}
              <Skeleton className="h-6 w-20 rounded-md" />

              {/* Source */}
              <Skeleton className="h-3 w-20 rounded" />

              {/* Created */}
              <Skeleton className="h-3 w-24 rounded" />

              {/* Duration */}
              <Skeleton className="h-3 w-10 rounded" />

              {/* Status */}
              <Skeleton className="h-6 w-20 rounded-md" />

              {/* URL */}
              <Skeleton className="h-3 w-36 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile card skeleton */}
      <div className="space-y-3 md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-lg border border-[#29292F] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Skeleton className="size-8 shrink-0 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-28 rounded" />
                  <Skeleton className="h-2.5 w-20 rounded" />
                </div>
              </div>

              <Skeleton className="h-6 w-20 rounded-md" />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, itemIndex) => (
                <div key={itemIndex} className="space-y-2">
                  <Skeleton className="h-2.5 w-14 rounded" />
                  <Skeleton className="h-3 w-20 rounded" />
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-[#29292F] pt-4">
              <Skeleton className="h-3 w-36 rounded" />
            </div>
          </div>
        ))}
      </div>

      <span className="sr-only">Loading deployments...</span>
    </div>
  );
}
