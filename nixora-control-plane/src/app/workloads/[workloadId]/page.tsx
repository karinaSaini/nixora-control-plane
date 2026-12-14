"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Plus,
  ExternalLink,
  GitBranch,
  Settings2,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import ConsoleFooter from "@/components/layout/ConsoleFooter";
import { Button } from "@/components/ui/button";

type Tab = "overview" | "sources" | "configuration";

const deployments = [
  {
    id: "dpl_0184",
    source: "8f2c9a1",
    created: "Nov 2, 09:14",
    status: "Deployed",
  },
  {
    id: "dpl_0181",
    source: "2b6e314",
    created: "Nov 1, 14:28",
    status: "Deployed",
  },
];

export default function WorkloadDetailsPage() {
  const params = useParams<{ workloadId: string }>();
  const router = useRouter();
  const workloadName = params.workloadId || "checkout-api";

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [message, setMessage] = useState("");

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "sources", label: "Sources" },
    { id: "configuration", label: "Configuration" },
  ];

  const handleAction = (action: string) => {
    setMessage(`${action} will be available when the workflow is connected.`);
  };

  const editConfiguration = () => {
    router.push(`/workloads/${workloadName}/configuration/edit`);
  };

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-[1600px] flex-col px-3 py-5 min-[375px]:px-4 sm:px-6 sm:py-7 lg:px-8">
        {/* Back to Workloads */}
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/workloads")}
          className="mb-4 h-auto w-fit cursor-pointer gap-2 px-0 text-sm font-medium text-[#A1A1AA] hover:bg-transparent hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to workloads
        </Button>
        {/* Breadcrumb */}
        <nav className="mb-5 flex min-w-0 items-center gap-2 text-xs">
          <span className="shrink-0 text-[#71717A]">Workloads</span>
          <ChevronRight size={13} className="shrink-0 text-[#52525B]" />
          <span className="min-w-0 truncate text-[#A1A1AA]">
            {workloadName}
          </span>
        </nav>

        {/* Header */}
        <div className="flex min-w-0 flex-col gap-4 border-b border-white/8 pb-5 sm:gap-5 sm:pb-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h1 className="wrap-break-word text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-[28px]">
              {workloadName}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#85858F]">
              <span>Backend API</span>
              <span className="text-[#52525B]">/</span>
              <span>meridian-engineering</span>
              <span className="text-[#52525B]">/</span>
              <span>production</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleAction("New deployment")}
            className="btn-primary cursor-pointer inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-md border border-[#EDEDED] px-4 text-sm font-medium sm:w-auto"
          >
            <Plus size={16} />
            New deployment
          </button>
        </div>

        {/* Advanced Tabs */}
        <div className="mt-5 flex w-full min-w-0 items-center gap-2 rounded-xl border border-white/8 bg-[#111113] p-2 sm:mt-6 sm:w-fit sm:gap-3 sm:p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setMessage("");
              }}
              className={`relative min-w-0 flex-1 whitespace-nowrap rounded-lg border px-2 py-3 text-xs font-medium transition-colors duration-150 sm:flex-none sm:min-w-[110px] sm:px-5 sm:text-[13px] cursor-pointer ${
                activeTab === tab.id
                  ? "border-[#EDEDED] bg-[#EDEDED] text-black"
                  : "border-transparent text-[#85858F] hover:border-white/[0.12] hover:bg-white/[0.06] hover:text-[#E4E4E7]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Action feedback */}
        {message && (
          <div className="mt-5 break-words rounded-lg border border-[#7D57EF]/20 bg-[#7D57EF]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#B69AFF]">
            {message}
          </div>
        )}

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="mt-5 flex min-w-0 flex-col gap-5 sm:mt-6">
            {/* Active deployment */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-white/[0.10] bg-[#111113]">
              <div className="flex min-w-0 flex-col gap-3 px-4 py-4 sm:px-5 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <h2 className="text-sm font-medium text-[#F4F4F5]">
                    Active deployment
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#85858F]">
                    The verified release currently serving this workload.
                  </p>
                </div>

                <StatusIndicator status="Deployed" />
              </div>

              <div className="flex min-w-0 flex-col gap-4 border-t border-white/[0.07] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="break-all font-mono text-xs text-[#E4E4E7]">
                    dpl_0184
                  </span>
                  <span className="text-[#52525B]">·</span>
                  <span className="font-mono text-xs text-[#A1A1AA]">
                    8f2c9a1
                  </span>
                  <span className="text-[#52525B]">·</span>
                  <span className="text-xs text-[#85858F]">config rev. 12</span>
                </div>

                <div className="flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <span className="text-xs text-[#85858F]">
                    Alex Lee · Nov 2, 09:14 UTC
                  </span>

                  <button
                    type="button"
                    onClick={() => handleAction("Deployment details")}
                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-white/[0.12] px-3 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/[0.22] hover:bg-white/[0.05] hover:text-white sm:w-auto"
                  >
                    <ExternalLink size={13} />
                    View deployment
                  </button>
                </div>
              </div>
            </section>

            {/* Configuration and sources */}
            <div className="grid min-w-0 grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
              {/* Workload configuration */}
              <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/[0.10] bg-[#111113]">
                <div className="flex min-w-0 items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
                  <h2 className="min-w-0 text-sm font-medium text-[#F4F4F5]">
                    Workload configuration
                  </h2>

                  <Settings2 size={16} className="shrink-0 text-[#71717A]" />
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-5 min-[400px]:grid-cols-2 sm:gap-y-6">
                    <InfoItem label="Environment" value="Production" />

                    <InfoItem
                      label="Provider / Runtime target"
                      value="AWS / ECS"
                    />

                    <InfoItem label="Configuration revision" value="12" />

                    <InfoItem
                      label="Active operation"
                      value="No operation in progress"
                    />
                  </div>

                  <div className="mt-6 border-t border-white/[0.07] pt-5">
                    <InfoItem
                      label="Workload ID"
                      value="wkl_checkout_api"
                      mono
                    />
                  </div>

                  <div className="mt-auto pt-6">
                    <button
                      type="button"
                      onClick={editConfiguration}
                      className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.02] px-3 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/[0.22] hover:bg-white/[0.05] hover:text-white sm:w-auto"
                    >
                      <Settings2 size={14} />
                      Edit configuration
                    </button>
                  </div>
                </div>
              </section>

              {/* Source references */}
              <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/[0.10] bg-[#111113]">
                <div className="flex min-w-0 items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
                  <h2 className="min-w-0 text-sm font-medium text-[#F4F4F5]">
                    Source references
                  </h2>

                  <GitBranch size={16} className="shrink-0 text-[#71717A]" />
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex min-w-0 flex-col gap-4 min-[400px]:flex-row min-[400px]:items-start min-[400px]:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs text-[#85858F]">
                        GitHub · Ready for deployment
                      </p>

                      <p className="mt-2 wrap-break-word text-sm font-medium text-[#E4E4E7]">
                        meridian/checkout-api
                      </p>

                      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2 text-xs text-[#85858F]">
                        <GitBranch size={12} className="shrink-0" />
                        <span>main</span>
                        <span className="text-[#52525B]">·</span>
                        <span className="break-all font-mono">8f2c9a1</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-6">
                    <button
                      type="button"
                      onClick={() =>
                        router.push(`/workloads/${workloadName}/sources/attach`)
                      }
                      className="inline-flex cursor-pointer h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.02] px-3 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/[0.22] hover:bg-white/[0.05] hover:text-white sm:w-auto"
                    >
                      <Plus size={14} />
                      Attach source
                    </button>
                  </div>
                </div>
              </section>
            </div>

            {/* Recent deployments */}
            <section className="mt-1 min-w-0">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-medium text-[#F4F4F5]">
                  Recent deployments
                </h2>
              </div>

              {/* Tablet and desktop table */}
              <div className="hidden min-w-0 overflow-hidden rounded-xl border border-white/[0.10] bg-[#111113] sm:block">
                <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,0.8fr)] gap-2 border-b border-white/[0.08] bg-white/[0.02] px-3 py-3.5 text-[11px] font-medium text-[#85858F] sm:gap-3 sm:px-4 lg:px-5">
                  <span>Deployment</span>
                  <span>Source</span>
                  <span>Created</span>
                  <span>Status</span>
                </div>

                {deployments.map((deployment) => (
                  <div
                    key={deployment.id}
                    className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,0.8fr)] items-center gap-2 border-b border-white/[0.06] px-3 py-4 last:border-b-0 transition-colors hover:bg-white/[0.015] sm:gap-3 sm:px-4 lg:px-5"
                  >
                    <button
                      type="button"
                      onClick={() => handleAction(deployment.id)}
                      className="w-fit break-all text-left font-mono text-xs text-[#B69AFF] transition-colors hover:text-white"
                    >
                      {deployment.id}
                    </button>

                    <span className="break-all font-mono text-xs text-[#A1A1AA]">
                      {deployment.source}
                    </span>

                    <span className="text-xs text-[#A1A1AA]">
                      {deployment.created}
                    </span>

                    <StatusIndicator status={deployment.status} />
                  </div>
                ))}
              </div>

              {/* Mobile deployment cards */}
              <div className="flex min-w-0 flex-col gap-4 sm:hidden">
                {deployments.map((deployment) => (
                  <div
                    key={deployment.id}
                    className="grid min-w-0 grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-x-3 gap-y-5 rounded-[20px] border border-white/[0.14] bg-[#18181B] p-4 min-[375px]:p-5"
                  >
                    <span className="text-sm text-[#A1A1AA]">Deployment</span>

                    <button
                      type="button"
                      onClick={() => handleAction(deployment.id)}
                      className="break-all text-left font-mono text-sm font-semibold text-[#A78BFA]"
                    >
                      {deployment.id}
                    </button>

                    <span className="text-sm text-[#A1A1AA]">Source</span>

                    <span className="break-all font-mono text-sm text-[#F4F4F5]">
                      {deployment.source}
                    </span>

                    <span className="text-sm text-[#A1A1AA]">Created</span>

                    <span className="wrap-break-word text-sm text-[#F4F4F5]">
                      {deployment.created}
                    </span>

                    <span className="text-sm text-[#A1A1AA]">Status</span>

                    <StatusIndicator status={deployment.status} />
                  </div>
                ))}
              </div>
            </section>

            <p className="text-xs leading-relaxed text-[#71717A]">
              Archive and deletion options are available in workload settings.
            </p>
          </div>
        )}

        {/* Sources tab */}
        {activeTab === "sources" && (
          <section className="mt-5 min-w-0 overflow-hidden rounded-xl border border-white/[0.10] bg-[#111113] sm:mt-6">
            <div className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
              <h2 className="text-sm font-medium text-[#F4F4F5]">
                Source references
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-[#85858F]">
                Repositories connected to this workload.
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex min-w-0 flex-col gap-4 rounded-lg border border-white/[0.08] bg-white/[0.015] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <GitBranch
                    size={17}
                    className="mt-0.5 shrink-0 text-[#A78BFA]"
                  />

                  <div className="min-w-0">
                    <p className="break-words text-sm text-[#E4E4E7]">
                      meridian/checkout-api
                    </p>

                    <p className="mt-1 break-words text-xs text-[#85858F]">
                      GitHub · main · 8f2c9a1
                    </p>
                  </div>
                </div>

                <StatusIndicator status="Ready for deployment" />
              </div>

              <button
                type="button"
                onClick={() =>
                  router.push(`/workloads/${workloadName}/sources/attach`)
                }
                className="mt-5 inline-flex cursor-pointer h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/12 px-3 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/[0.22] hover:bg-white/[0.05] sm:w-auto"
              >
                <Plus size={14} />
                Attach source
              </button>
            </div>
          </section>
        )}

        {/* Configuration tab */}
        {activeTab === "configuration" && (
          <section className="mt-5 min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#111113] sm:mt-6">
            <div className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
              <h2 className="text-sm font-medium text-[#F4F4F5]">
                Workload configuration
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-[#85858F]">
                Current configuration for this workload.
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <div className="grid min-w-0 grid-cols-1 gap-5 min-[400px]:grid-cols-2 xl:grid-cols-3 sm:gap-6">
                <InfoItem label="Name" value={workloadName} />
                <InfoItem label="Workload type" value="Backend API" />
                <InfoItem label="Environment" value="Production" />
                <InfoItem label="Provider" value="AWS" />
                <InfoItem label="Runtime target" value="ECS" />
                <InfoItem label="Configuration revision" value="12" />
              </div>

              <div className="my-6 border-t border-white/[0.07]" />

              <InfoItem label="Workload ID" value="wkl_checkout_api" mono />

              <button
                type="button"
                onClick={editConfiguration}
                className="mt-6 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/12 px-3 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-white/22 hover:bg-white/[0.05] sm:w-auto"
              >
                <Settings2 size={14} />
                Edit configuration
              </button>
            </div>
          </section>
        )}

        {/* Footer */}
        <ConsoleFooter />
      </div>
    </AppLayout>
  );
}

function StatusIndicator({ status }: { status: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 text-xs text-[#A1A1AA]">
      <span className="size-1.5 shrink-0 rounded-full bg-emerald-400" />
      <span>{status}</span>
    </span>
  );
}

function InfoItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs leading-relaxed text-[#71717A]">{label}</p>

      <p
        className={`mt-2 break-words text-sm leading-relaxed text-[#D4D4D8] ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
