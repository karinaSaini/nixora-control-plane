"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Info,
  LoaderCircle,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface RollbackDetailProps {
  deploymentId: string;
  rollbackId: string;
}

type Tab = "Overview" | "Events" | "Logs";

export function RollbackDetail({
  deploymentId,
  rollbackId,
}: RollbackDetailProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");

  const events = [
    {
      title: "Rollback accepted",
      description: `Operation ${rollbackId} created.`,
      time: "10:04:00",
    },
    {
      title: "Retained target staged",
      description: "dpl_0181 passed staging health checks.",
      time: "10:04:12",
    },
    {
      title: "Traffic cutover requested",
      description: "Waiting for authoritative traffic state.",
      time: "10:05:04",
    },
  ];

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-6 sm:gap-7">
      {/* Breadcrumb and heading */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#92929B]">
          <span>Deployments</span>
          <span className="text-[#55555F]">/</span>
          <span>{deploymentId}</span>
          <span className="text-[#55555F]">/</span>
          <span>{rollbackId}</span>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#F4F4F5] sm:text-[28px]">
            Rollback {rollbackId}
          </h1>
          <p className="text-sm text-[#92929B]">
            checkout-api · Production · Started by Alex Lee
          </p>
        </div>
      </div>

      {/* Current status */}
      <div className="flex items-start gap-3 rounded-xl bg-[#1F1607] p-4 sm:p-5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A524]" />

        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-medium text-[#F5A524]">
            Checking provider state
          </p>
          <p className="text-sm leading-relaxed text-[#F5A524]">
            Cutover was requested. Nixora is reconciling traffic and running
            final verification. The rollback is not confirmed complete. This
            view will update automatically.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="advanced-tabs">
        {(["Overview", "Events", "Logs"] as Tab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`advanced-tab ${
              activeTab === tab
                ? "advanced-tab-active"
                : "advanced-tab-inactive"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "Overview" && (
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
          {/* Rollback progress */}
          <Card className="w-full min-w-0 rounded-xl shadow-none">
            <CardContent className="flex flex-col gap-7 p-4 sm:p-6">
              <h2 className="text-base font-semibold text-[#F4F4F5]">
                Rollback progress
              </h2>

              <div className="flex flex-col">
                {events.map((event) => (
                  <div
                    key={event.title}
                    className="relative ml-[9px] border-l border-[#29292F] pb-7 pl-6 last:border-transparent last:pb-0"
                  >
                    <CheckCircle2 className="absolute -left-[9px] top-0 h-[18px] w-[18px] bg-background text-[#45D483]" />

                    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="flex min-w-0 flex-col gap-1">
                        <p className="text-sm font-medium text-[#F4F4F5]">
                          {event.title}
                        </p>
                        <p className="text-sm leading-relaxed text-[#92929B]">
                          {event.description}
                        </p>
                      </div>

                      <span className="shrink-0 text-xs tabular-nums text-[#92929B]">
                        {event.time}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Current step */}
                <div className="relative ml-[9px] border-l border-[#29292F] pb-7 pl-6">
                  <LoaderCircle className="absolute -left-[9px] top-0 h-[18px] w-[18px] bg-background text-[#B4A0FF] " />

                  <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="flex min-w-0 flex-col gap-1">
                      <p className="text-sm font-medium text-[#F4F4F5]">
                        Verification &amp; reconciliation
                      </p>
                      <p className="text-sm leading-relaxed text-[#92929B]">
                        Checking provider state. Keep this operation open.
                      </p>
                    </div>

                    <span className="shrink-0 text-xs text-[#92929B]">
                      Live
                    </span>
                  </div>
                </div>

                {/* Pending step */}
                <div className="relative ml-[9px] pl-6">
                  <Clock3 className="absolute -left-[9px] top-0 h-[18px] w-[18px] bg-background text-[#92929B]" />

                  <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="flex min-w-0 flex-col gap-1">
                      <p className="text-sm font-medium text-[#F4F4F5]">
                        Terminal outcome
                      </p>
                      <p className="text-sm leading-relaxed text-[#92929B]">
                        Shown only after durable reconciliation and
                        verification.
                      </p>
                    </div>

                    <span className="shrink-0 text-xs text-[#92929B]">
                      Pending
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Operation snapshot */}
          <Card className="w-full min-w-0 rounded-xl shadow-none">
            <CardContent className="flex flex-col gap-6 p-4 sm:p-6">
              <h2 className="text-base font-semibold text-[#F4F4F5]">
                Operation snapshot
              </h2>

              <div className="flex flex-col gap-2 border-b border-[#29292F] pb-5">
                <p className="text-sm text-[#92929B]">Source → Target</p>
                <p className="break-words font-mono text-sm leading-relaxed text-[#F4F4F5]">
                  dpl_0184 · 8f2c9a1 → dpl_0181 · 2b6e314
                </p>
              </div>

              <div className="flex flex-col gap-2 border-b border-[#29292F] pb-5">
                <p className="text-sm text-[#92929B]">Environment / Runtime</p>
                <p className="text-sm text-[#F4F4F5]">Production / AWS ECS</p>
              </div>

              <div className="flex flex-col gap-2 border-b border-[#29292F] pb-5">
                <p className="text-sm text-[#92929B]">Requested reason</p>
                <p className="text-sm leading-relaxed text-[#F4F4F5]">
                  Restore the previous checkout behavior while we investigate
                  validation errors.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-sm text-[#92929B]">Cutover state</p>
                <p className="text-sm text-[#F4F4F5]">
                  Reconciliation required
                </p>
              </div>

              <p className="border-t border-[#29292F] pt-5 text-sm leading-relaxed text-[#92929B]">
                Traffic ownership has not been confirmed. No restoration or
                success is claimed until the operation reports it.
              </p>
            </CardContent>
          </Card>

          {/* Support details */}
          <div className="border-t border-[#29292F] px-5 py-4 sm:px-6">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm text-[#92929B] transition-colors hover:text-[#E4E4E7] [&::-webkit-details-marker]:hidden">
                <span>Support details</span>

                <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>

              <div className="mt-4 rounded-lg border border-white/6 bg-white/2 p-4">
                <p className="text-sm leading-6 text-[#A1A1AA]">
                  Operation ID: {rollbackId}. Deployment ID: {deploymentId}.
                  Provider reconciliation is still in progress.
                </p>
              </div>
            </details>
          </div>
        </div>
      )}

      {/* Events */}
      {activeTab === "Events" && (
        <Card className="w-full min-w-0 rounded-xl shadow-none">
          <CardContent className="flex flex-col gap-7 p-4 sm:p-6">
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              Rollback events
            </h2>

            <div className="flex flex-col">
              {events.map((event) => (
                <div
                  key={event.title}
                  className="relative ml-[9px] flex min-w-0 gap-6 border-l border-[#29292F] pb-7 pl-6 last:border-transparent last:pb-0"
                >
                  <CheckCircle2 className="absolute -left-[9px] top-0 h-4 w-4 bg-background text-[#45D483]" />

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-sm font-medium text-[#F4F4F5]">
                      {event.title}
                    </p>
                    <p className="text-sm leading-relaxed text-[#92929B]">
                      {event.description}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs tabular-nums text-[#92929B]">
                    {event.time}
                  </span>
                </div>
              ))}

              <div className="relative ml-[9px] flex min-w-0 gap-6 pl-6">
                <LoaderCircle className="absolute -left-[9px] top-0 h-4 w-4 bg-background text-[#B4A0FF] animate-spin" />

                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm font-medium text-[#F4F4F5]">
                    Verification &amp; reconciliation
                  </p>
                  <p className="text-sm leading-relaxed text-[#92929B]">
                    Currently in progress.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Logs */}
      {activeTab === "Logs" && (
        <Card className="w-full min-w-0 rounded-xl shadow-none">
          <CardContent className="flex flex-col gap-4 p-4 sm:p-6">
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              Rollback logs
            </h2>

            <p className="text-sm leading-relaxed text-[#92929B]">
              Execution logs will appear here when the rollback operation
              provides them.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
