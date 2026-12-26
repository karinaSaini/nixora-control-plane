import { Skeleton } from "@/components/ui/skeleton";

const skeletonRows = Array.from({ length: 5 });

export function ApprovalsTableSkeleton() {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {/* Header */}
      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="h-5 w-8 rounded-md" />
          </div>
          <Skeleton className="h-4 w-52 rounded-md" />
        </div>

        <div className="flex w-full flex-col gap-4 sm:flex-row lg:w-auto">
          <Skeleton className="h-10 w-full rounded-md sm:w-64" />
          <Skeleton className="h-10 w-full rounded-md sm:w-40" />
        </div>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <div className="min-w-[900px]">
          {/* Table header */}
          <div className="grid grid-cols-[1.6fr_0.9fr_0.9fr_1fr_1fr_0.9fr_0.7fr] items-center gap-4 bg-[#0a0a0a] px-5 py-3">
            {[
              "Workload",
              "Environment",
              "Deployment",
              "Requested",
              "Deadline",
              "Status",
              "Action",
            ].map((label, index) => (
              <div
                key={label}
                className={index === 6 ? "flex justify-end" : ""}
              >
                <Skeleton
                  className={`h-3 rounded ${
                    index === 0 ? "w-32" : index === 6 ? "w-12" : "w-16"
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Table rows */}
          {skeletonRows.map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-[1.6fr_0.9fr_0.9fr_1fr_1fr_0.9fr_0.7fr] items-center gap-4 border-b border-border px-5 py-4"
            >
              {/* Workload / Deployment ID */}
              <div className="min-w-0 space-y-2">
                <Skeleton className="h-4 w-32 rounded-md" />
                <div className="flex items-center gap-2">
                  <Skeleton className="h-3 w-24 rounded-md" />
                  <Skeleton className="size-5 rounded-md" />
                </div>
              </div>

              {/* Environment */}
              <Skeleton className="h-4 w-20 rounded-md" />

              {/* Deployment status */}
              <Skeleton className="h-4 w-20 rounded-md" />

              {/* Requested */}
              <Skeleton className="h-4 w-24 rounded-md" />

              {/* Deadline */}
              <Skeleton className="h-4 w-24 rounded-md" />

              {/* Approval status */}
              <Skeleton className="h-6 w-20 rounded-full" />

              {/* Review action */}
              <div className="flex justify-end">
                <Skeleton className="h-8 w-16 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
