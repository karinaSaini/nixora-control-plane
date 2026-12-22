import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-muted/60 ${className}`}
    />
  );
}

function ToolbarSkeleton() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-center gap-4 xl:grid-cols-[minmax(220px,1fr)_auto_minmax(220px,1fr)] xl:gap-6">
      {/* Search */}
      <SkeletonBlock className="h-10 w-full rounded-md" />

      {/* Filters */}
      <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-3 xl:w-auto">
        <SkeletonBlock className="h-10 w-full rounded-md" />
        <SkeletonBlock className="h-10 w-full rounded-md" />
        <SkeletonBlock className="h-10 w-full rounded-md" />
      </div>

      {/* Sort and clear */}
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 xl:justify-end">
        <SkeletonBlock className="h-10 w-24 rounded-md" />
        <SkeletonBlock className="h-10 w-28 rounded-md" />
      </div>
    </div>
  );
}

function DesktopTableSkeleton() {
  const columns = [
    { label: "Name", width: "w-10" },
    { label: "Type", width: "w-14" },
    { label: "Environment", width: "w-14" },
    { label: "Provider / Target", width: "w-24" },
    { label: "Active Deployment", width: "w-24" },
    { label: "Updated", width: "w-14" },
    { label: "Status", width: "w-14" },
    { label: "", width: "" },
  ];

  return (
    <Card className="hidden overflow-hidden rounded-card bg-card p-0 shadow-none md:block">
      <CardContent className="min-w-0 p-0">
        <div className="w-full overflow-x-auto">
          <Table className="min-w-225">
            <TableHeader className="app-table-header">
              <TableRow className="app-table-row h-11 hover:bg-transparent">
                {columns.map((column, index) => (
                  <TableHead
                    key={column.label || "actions"}
                    className={`h-11 px-4 py-0 xl:px-5 ${
                      index === 0
                        ? "min-w-47.5"
                        : index === 7
                          ? "w-12"
                          : "whitespace-nowrap"
                    }`}
                  >
                    {column.label && (
                      <SkeletonBlock className={`h-3 ${column.width}`} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {Array.from({ length: 5 }).map((_, index) => (
                <TableRow
                  key={index}
                  className="app-table-row h-[65px] border-b bg-transparent"
                >
                  {/* Name */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <SkeletonBlock className="size-9 shrink-0 rounded-lg" />
                      <SkeletonBlock
                        className={`h-3 ${index % 2 === 0 ? "w-28" : "w-36"}`}
                      />
                    </div>
                  </TableCell>

                  {/* Type */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <SkeletonBlock className="h-3 w-24" />
                  </TableCell>

                  {/* Environment */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <SkeletonBlock className="h-6 w-20 rounded-md" />
                  </TableCell>

                  {/* Provider / Target */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <SkeletonBlock className="h-3 w-28" />
                  </TableCell>

                  {/* Active Deployment */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <SkeletonBlock className="h-3 w-24" />
                  </TableCell>

                  {/* Updated */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <SkeletonBlock className="h-3 w-20" />
                  </TableCell>

                  {/* Status */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <SkeletonBlock className="h-3 w-14" />
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="px-4 py-3.5 xl:px-5">
                    <SkeletonBlock className="size-8 rounded-lg" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-3 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <SkeletonBlock className="h-3 w-56" />

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <SkeletonBlock className="h-10 w-24 rounded-md" />
            <SkeletonBlock className="size-8 rounded-md" />
            <SkeletonBlock className="h-10 w-20 rounded-md" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MobileCardsSkeleton() {
  return (
    <div className="space-y-3 md:hidden">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index} className="overflow-hidden rounded-xl">
          <CardContent className="p-3.5 sm:p-4">
            {/* Workload heading */}
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <SkeletonBlock className="size-10 shrink-0 rounded-xl sm:size-12" />

              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBlock
                  className={`h-3.5 ${index % 2 === 0 ? "w-32" : "w-40"}`}
                />
                <SkeletonBlock className="h-3 w-24" />
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <SkeletonBlock className="h-6 w-14 rounded-full" />
                <SkeletonBlock className="size-8 rounded-lg" />
              </div>
            </div>

            <div className="app-mobile-divider my-3.5 h-px sm:my-4" />

            {/* Workload details */}
            <div className="space-y-3.5 sm:space-y-4">
              {[
                "Environment",
                "Provider / Target",
                "Active deployment",
                "Updated",
              ].map((label, detailIndex) => (
                <div
                  key={label}
                  className="flex min-w-0 items-center justify-between gap-3"
                >
                  <span className="app-detail-label min-w-0 shrink text-xs sm:text-sm">
                    {label}
                  </span>

                  <SkeletonBlock
                    className={`h-3 ${detailIndex === 1 ? "w-28" : "w-20"}`}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Mobile footer */}
      <div className="flex flex-col gap-3 px-1 pt-2">
        <SkeletonBlock className="h-3 w-56" />

        <div className="flex items-center justify-between gap-2">
          <SkeletonBlock className="h-10 w-24 rounded-md" />
          <SkeletonBlock className="size-8 rounded-md" />
          <SkeletonBlock className="h-10 w-20 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function WorkloadsLoadingSkeleton() {
  return (
    <div
      className="w-full min-w-0 space-y-7 sm:space-y-8"
      aria-label="Loading workloads"
      aria-busy="true"
    >
      <ToolbarSkeleton />
      <DesktopTableSkeleton />
      <MobileCardsSkeleton />
    </div>
  );
}
