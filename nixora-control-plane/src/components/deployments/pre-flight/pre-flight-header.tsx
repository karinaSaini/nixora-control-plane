"use client";

import {
  Info,
  LoaderCircle,
  CheckCircle2,
  AlertTriangle,
  CircleX,
  Clock,
  Ban,
  XCircle,
} from "lucide-react";

import type { PreflightStatus } from "@/components/deployments/pre-flight/pre-flight-types";

type Props = {
  status: PreflightStatus;
  workloadName: string;
  environment: string;
  sourceName: string;
};

const statusLabels: Record<PreflightStatus, string> = {
  running: "Running",
  ready: "Ready",
  warnings: "Warnings",
  blocking: "Blocking",
  stale: "Stale",
  expired: "Expired",
  failed: "Failed",
};

const statusStyles: Record<PreflightStatus, string> = {
  running:
    "bg-[#0A1A2F] text-[#52A8FF] [.light_&]:bg-[#EAF3FF] [.light_&]:text-[#0062D1]",
  ready:
    "bg-[#0A1F14] text-[#45D483] [.light_&]:bg-[#EAF7EF] [.light_&]:text-[#16794A]",
  warnings:
    "bg-[#1F1607] text-[#F5A524] [.light_&]:bg-[#FFF6E5] [.light_&]:text-[#9A5B00]",
  blocking:
    "bg-[#240D0E] text-[#FF6166] [.light_&]:bg-[#FFECEC] [.light_&]:text-[#C0262D]",
  stale:
    "bg-[#1F1607] text-[#F5A524] [.light_&]:bg-[#FFF6E5] [.light_&]:text-[#9A5B00]",
  expired:
    "bg-[#1A1A1A] text-[#A3A3A3] [.light_&]:bg-[#F2F2F2] [.light_&]:text-[#666666]",
  failed: "bg-background text-[#FF6166] [.light_&]:text-[#C0262D]",
};

const statusIcons: Record<PreflightStatus, typeof CheckCircle2> = {
  running: LoaderCircle,
  ready: CheckCircle2,
  warnings: AlertTriangle,
  blocking: CircleX,
  stale: Clock,
  expired: Ban,
  failed: XCircle,
};

export function PreflightHeader({
  status,
  workloadName,
  environment,
  sourceName,
}: Props) {
  const StatusIcon = statusIcons[status];

  return (
    <header className="mb-5 min-w-0">
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Pre-flight report
          </h1>

          <p className="mt-2 wrap-break-word text-xs text-muted-foreground">
            {workloadName} · {environment} · {sourceName}
          </p>

          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
            <span
              className={`inline-flex min-h-6 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusStyles[status]}`}
            >
              <StatusIcon
                className={`size-3 shrink-0 ${
                  status === "running" ? "animate-spin" : ""
                }`}
              />
              {statusLabels[status]}
            </span>

            <span className="inline-flex min-h-6 max-w-full items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
              <Info className="size-3 shrink-0" />
              <span>Advisory · no build runs</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
