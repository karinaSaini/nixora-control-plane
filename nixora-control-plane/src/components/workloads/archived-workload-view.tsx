"use client";

import {
  ArrowLeft,
  CalendarDays,
  Settings2,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import type { Workload } from "@/lib/types/workload";

interface ArchivedWorkloadViewProps {
  workload: Workload;
}

export default function ArchivedWorkloadView({
  workload,
}: ArchivedWorkloadViewProps) {
  const router = useRouter();

  const archivedDate = workload.archivedAt
    ? new Date(workload.archivedAt).toLocaleString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      })
    : "—";

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <button
          type="button"
          onClick={() => router.push("/workloads")}
          className="cursor-pointer transition-colors hover:text-foreground"
        >
          Workloads
        </button>

        <span className="opacity-50">/</span>

        <span className="text-foreground">Archived</span>
      </nav>

      {/* Main content */}
      <div className="mx-auto w-full max-w-3xl">
        <Card className="overflow-hidden border-border bg-card">
          {/* Header */}
          <CardHeader className="space-y-3 p-4 sm:p-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground" />
              Archived
            </div>

            <div className="min-w-0 space-y-2">
              <CardTitle className="wrap-break-word text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {workload.name}
              </CardTitle>

              <CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
                <span>{workload.type}</span>
                <span className="opacity-40">/</span>
                <span>{workload.environment}</span>
                <span className="opacity-40">/</span>
                <span className="break-all font-mono">ID: {workload.id}</span>
              </CardDescription>
            </div>

            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              This workload has been archived. Its existing configuration and
              deployment history remain available for reference. Editing and new
              deployments are disabled.
            </p>
          </CardHeader>

          <Separator className="bg-border" />

          {/* Archive details */}
          <CardContent className="space-y-4 p-4 sm:p-5">
            <section className="space-y-2.5">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-foreground">
                  Archive information
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <InfoCard
                  icon={CalendarDays}
                  label="Archived on"
                  value={archivedDate}
                  suffix={archivedDate !== "—" ? "UTC" : undefined}
                />

                <InfoCard
                  icon={Settings2}
                  label="Last configuration revision"
                  value={
                    workload.configurationRevision != null
                      ? `Revision ${workload.configurationRevision}`
                      : "—"
                  }
                />
              </div>
            </section>

            {/* Archive reason */}
            {workload.archiveReason && (
              <section className="space-y-2">
                <h2 className="text-sm font-semibold text-foreground">
                  Archive reason
                </h2>

                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="wrap-break-word text-sm leading-6 text-muted-foreground">
                    {workload.archiveReason}
                  </p>
                </div>
              </section>
            )}
          </CardContent>

          {/* Footer */}
          <CardFooter className="flex flex-col items-stretch gap-3 border-t border-border bg-transparent p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-xs leading-5 text-muted-foreground">
              No unarchive action is available.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/workloads")}
              className="btn-dark h-11 w-full shrink-0 cursor-pointer gap-2 sm:w-auto"
            >
              <ArrowLeft className="size-4" />
              Back to workloads
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
  suffix,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-background p-3 sm:p-3.5">
      <div className="flex items-center gap-2">
        <Icon className="size-4 shrink-0 text-muted-foreground" />

        <p className="text-xs text-muted-foreground">{label}</p>
      </div>

      <p className="wrap-break-word text-sm font-medium text-foreground">
        {value}

        {suffix && (
          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
            {suffix}
          </span>
        )}
      </p>
    </div>
  );
}
