import { Card, CardContent, CardHeader } from "@/components/ui/card";

function Placeholder({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

export function OrganizationPageSkeleton() {
  return (
    <div className="space-y-5">
      {/* Organization header */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Placeholder className="h-7 w-48" />
          <Placeholder className="h-4 w-64 max-w-full" />
        </div>

        <div className="flex gap-5 border-b border-border pb-3">
          <Placeholder className="h-8 w-20" />
          <Placeholder className="h-8 w-24" />
        </div>
      </div>

      {/* Organization overview and invite form */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="h-full overflow-hidden rounded-xl border-border bg-card shadow-none">
          <CardHeader className="space-y-3 px-5 py-5 sm:px-6">
            <Placeholder className="h-3 w-24" />
            <Placeholder className="h-6 w-52 max-w-full" />
          </CardHeader>

          <CardContent className="space-y-6 p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <Placeholder className="h-3 w-24" />
                  <Placeholder className="h-4 w-32 max-w-full" />
                </div>
              ))}
            </div>

            <div className="flex gap-3 rounded-lg border border-border bg-muted/40 p-4 sm:p-5">
              <Placeholder className="size-8 shrink-0 rounded-md" />
              <div className="flex-1 space-y-2">
                <Placeholder className="h-4 w-40 max-w-full" />
                <Placeholder className="h-3 w-full" />
                <Placeholder className="h-3 w-4/5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-xl border-border bg-card shadow-none">
          <CardHeader className="space-y-3 px-5 py-5 sm:px-6">
            <Placeholder className="h-5 w-36" />
            <Placeholder className="h-4 w-56 max-w-full" />
          </CardHeader>

          <CardContent className="space-y-5 p-5 sm:p-6">
            <div className="space-y-2">
              <Placeholder className="h-3 w-16" />
              <Placeholder className="h-10 w-full rounded-lg" />
            </div>

            <div className="space-y-2">
              <Placeholder className="h-3 w-12" />
              <Placeholder className="h-10 w-full rounded-lg" />
            </div>

            <Placeholder className="h-10 w-32 rounded-lg" />
          </CardContent>
        </Card>
      </div>

      {/* Members table */}
      <Card className="overflow-hidden rounded-xl border-border bg-card shadow-none">
        <CardHeader className="px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
          <Placeholder className="h-5 w-64 max-w-full" />
        </CardHeader>

        <CardContent className="space-y-0 px-0 pb-0">
          {/* Desktop */}
          <div className="hidden sm:block">
            <div className="grid grid-cols-4 gap-6 border-y border-border px-6 py-4">
              {["w-28", "w-12", "w-24", "w-32"].map((width, index) => (
                <Placeholder key={index} className={`h-3 ${width}`} />
              ))}
            </div>

            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="grid grid-cols-4 items-center gap-6 border-b border-border/70 px-6 py-5"
              >
                <div className="space-y-2">
                  <Placeholder className="h-4 w-32" />
                  <Placeholder className="h-3 w-44 max-w-full" />
                </div>
                <Placeholder className="h-4 w-20" />
                <Placeholder className="h-5 w-16 rounded-full" />
                <Placeholder className="h-4 w-24" />
              </div>
            ))}
          </div>

          {/* Mobile */}
          <div className="sm:hidden">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="space-y-4 border-b border-border/70 px-5 py-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <Placeholder className="h-4 w-28" />
                    <Placeholder className="h-3 w-40 max-w-full" />
                  </div>
                  <Placeholder className="h-5 w-16 rounded-full" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Placeholder className="h-3 w-12" />
                    <Placeholder className="h-4 w-20" />
                  </div>
                  <div className="space-y-2">
                    <Placeholder className="h-3 w-28" />
                    <Placeholder className="h-4 w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="px-5 py-4 sm:px-6">
            <Placeholder className="h-3 w-72 max-w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
