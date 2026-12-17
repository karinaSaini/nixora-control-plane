"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Info,
  Settings2,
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
  previewState: PreflightStatus;
  onPreviewStateChange: (status: PreflightStatus) => void;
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
    "border-[#52A8FF] bg-[#0A1A2F] text-[#52A8FF] [.light_&]:border-[#0062D1] [.light_&]:bg-[#EAF3FF] [.light_&]:text-[#0062D1]",

  ready:
    "border-[#45D483] bg-[#0A1F14] text-[#45D483] [.light_&]:border-[#16794A] [.light_&]:bg-[#EAF7EF] [.light_&]:text-[#16794A]",

  warnings:
    "border-[#F5A524] bg-[#1F1607] text-[#F5A524] [.light_&]:border-[#9A5B00] [.light_&]:bg-[#FFF6E5] [.light_&]:text-[#9A5B00]",

  blocking:
    "border-[#FF6166] bg-[#240D0E] text-[#FF6166] [.light_&]:border-[#C0262D] [.light_&]:bg-[#FFECEC] [.light_&]:text-[#C0262D]",

  stale:
    "border-[#F5A524] bg-[#1F1607] text-[#F5A524] [.light_&]:border-[#9A5B00] [.light_&]:bg-[#FFF6E5] [.light_&]:text-[#9A5B00]",

  expired:
    "border-[#A3A3A3] bg-[#1A1A1A] text-[#A3A3A3] [.light_&]:border-[#666666] [.light_&]:bg-[#F2F2F2] [.light_&]:text-[#666666]",

  failed:
    "border-[#FF6166] bg-background text-[#FF6166] [.light_&]:border-[#C0262D] [.light_&]:text-[#C0262D]",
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
  previewState,
  onPreviewStateChange,
}: Props) {
  const StatusIcon = statusIcons[status];

  return (
    <header className="mb-5 min-w-0">
      <Link
        href="/deployments/new"
        className="mb-4 inline-flex min-h-8 items-center gap-2 rounded-md text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <ArrowLeft className="size-3.5 shrink-0" />
        <span>Back to new deployment</span>
      </Link>

      <p className="mb-3 wrap-break-word text-xs text-muted-foreground">
        Workloads / storefront / Deployments / New / Pre-flight
      </p>

      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Pre-flight report
          </h1>

          <p className="mt-2 wrap-break-word text-xs text-muted-foreground">
            storefront · Production · bnd_0051 · e41b9d2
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

        {/* Temporary preview selector */}
        <div className="flex w-full min-w-0 items-center gap-2 rounded-lg border border-border bg-card p-2 sm:w-auto sm:shrink-0 sm:border-0 sm:bg-transparent sm:p-0">
          <Settings2 className="size-3.5 shrink-0 text-muted-foreground" />

          <label
            htmlFor="preflight-preview-state"
            className="shrink-0 text-[11px] text-muted-foreground"
          >
            Preview
          </label>

          <select
            id="preflight-preview-state"
            value={previewState}
            onChange={(event) =>
              onPreviewStateChange(event.target.value as PreflightStatus)
            }
            className="h-8 min-w-0 flex-1 cursor-pointer rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:min-w-28 sm:flex-none"
          >
            <option value="running">Running</option>
            <option value="ready">Ready</option>
            <option value="warnings">Warnings</option>
            <option value="blocking">Blocking</option>
            <option value="stale">Stale</option>
            <option value="expired">Expired</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>
    </header>
  );
}
