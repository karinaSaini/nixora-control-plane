"use client";

import { useState, type FormEvent } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import ConsoleFooter from "@/components/layout/ConsoleFooter";
import {
  ArrowLeft,
  Bot,
  Braces,
  Check,
  ChevronDown,
  Clock3,
  Code2,
  Layers3,
  Network,
  Plus,
  Server,
  Workflow,
} from "lucide-react";
import { useRouter } from "next/navigation";

const workloadTypes = [
  { value: "frontend_app", label: "Frontend app", icon: Code2 },
  { value: "backend_api", label: "Backend API", icon: Server },
  { value: "grpc_service", label: "gRPC service", icon: Network },
  { value: "background_worker", label: "Background worker", icon: Workflow },
  { value: "scheduled_job", label: "Scheduled job", icon: Clock3 },
  { value: "ai_agent", label: "AI agent", icon: Bot },
  { value: "internal_service", label: "Internal service", icon: Layers3 },
  { value: "multi_service_app", label: "Multi-service app", icon: Braces },
];

const inputClass =
  "h-11 w-full min-w-0 rounded-lg border border-white/[0.10] bg-[#111113] px-3.5 text-sm text-[#F4F4F5] outline-none transition-all placeholder:text-[#656570] hover:border-white/[0.16] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/15";

const labelClass = "mb-2 block text-[13px] font-medium text-[#D4D4D8]";

export default function CreateWorkloadPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [type, setType] = useState("backend_api");
  const [environment, setEnvironment] = useState("production");
  const [provider, setProvider] = useState("aws");
  const [runtimeTarget, setRuntimeTarget] = useState("ecs_fargate");
  const [metadata, setMetadata] = useState('{\n  "owner_team": "platform"\n}');
  const [showMetadata, setShowMetadata] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{
    id: string;
    name: string;
    status: string;
  } | null>(null);

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess(null);

    let parsedMetadata: Record<string, unknown> = {};

    try {
      const parsed = JSON.parse(metadata || "{}");

      if (
        parsed === null ||
        Array.isArray(parsed) ||
        typeof parsed !== "object"
      ) {
        throw new Error();
      }

      parsedMetadata = parsed;
    } catch {
      setShowMetadata(true);
      setError("Please enter valid JSON metadata.");
      return;
    }

    if (!name.trim()) {
      setError("Please enter a workload name.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/v1/workloads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          type,
          environment: environment.trim().toLowerCase(),
          provider: provider.trim().toLowerCase(),
          runtime_target: runtimeTarget.trim().toLowerCase(),
          metadata: parsedMetadata,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to create workload. Please try again.",
        );
      }

      const workload = result.data.workload;

      setSuccess({
        id: workload.id,
        name: workload.name,
        status: workload.status,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1500px] flex-col px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
        {/* Page heading */}
        <div className="mb-7 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => router.push("/workloads")}
              className="mb-5 inline-flex cursor-pointer items-center gap-2 text-xs text-[#85858F] transition-colors hover:text-white"
            >
              <ArrowLeft className="size-4 " />
              Back to workloads
            </button>
          </div>
        </div>

        {/* Main layout */}
        <div className="grid flex-1 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] xl:gap-6">
          {/* Form panel */}
          <section className="min-w-0 overflow-hidden rounded-xl border border-white/[0.09] bg-[#151518]">
            <div className="border-b border-white/[0.07] px-4 py-5 sm:px-6">
              <h2>Create workload</h2>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6">
              {/* Workload details */}
              <div className="mb-7">
                <div className="space-y-5">
                  <div>
                    <label htmlFor="workload-name" className={labelClass}>
                      Name
                    </label>

                    <input
                      id="workload-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. payments-api"
                      className={inputClass}
                      required
                    />

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-[#71717A]">
                        A unique name for your workload.
                      </span>
                      <span className="break-all font-mono text-[10px] text-[#85858F]">
                        {slug || "workload-slug"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="workload-type" className={labelClass}>
                      Workload type
                    </label>

                    <div className="relative">
                      <input
                        id="workload-type"
                        value={type}
                        readOnly
                        className={`${inputClass} cursor-default border-[#7D57EF]/30 bg-[#7D57EF]/[0.05] pr-10 text-[#D8C8FF]`}
                      />
                      <Check
                        size={15}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A78BFA]"
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-[#71717A]">
                      Select a workload type from the panel on the right.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-7 border-t border-white/[0.07]" />

              {/* Deployment configuration */}
              <div className="mb-7">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="environment" className={labelClass}>
                      Environment
                    </label>
                    <input
                      id="environment"
                      value={environment}
                      onChange={(e) => setEnvironment(e.target.value)}
                      placeholder="production"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="provider" className={labelClass}>
                      Provider
                    </label>
                    <input
                      id="provider"
                      value={provider}
                      onChange={(e) => setProvider(e.target.value)}
                      placeholder="aws"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="runtime-target" className={labelClass}>
                      Runtime target
                    </label>
                    <input
                      id="runtime-target"
                      value={runtimeTarget}
                      onChange={(e) => setRuntimeTarget(e.target.value)}
                      placeholder="ecs_fargate"
                      className={inputClass}
                      required
                    />
                    <p className="mt-2 text-[11px] text-[#71717A]">
                      Example: ecs_fargate
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-6 border-t border-white/[0.07]" />

              {/* Advanced metadata */}
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => setShowMetadata((prev) => !prev)}
                  aria-expanded={showMetadata}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#111113] px-3.5 py-3 text-left transition-colors hover:border-white/[0.13]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-white/[0.05] text-[#A78BFA]">
                      <Braces size={16} />
                    </div>

                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-[#E4E4E7]">
                        Advanced configuration
                      </span>
                      <span className="mt-1 block text-[11px] text-[#71717A]">
                        Metadata · Optional
                      </span>
                    </div>
                  </div>

                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-[#85858F] transition-transform ${
                      showMetadata ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showMetadata && (
                  <div className="mt-3">
                    <label htmlFor="metadata" className={labelClass}>
                      Metadata (JSON)
                    </label>

                    <textarea
                      id="metadata"
                      value={metadata}
                      onChange={(e) => setMetadata(e.target.value)}
                      rows={5}
                      spellCheck={false}
                      className="w-full resize-y rounded-lg border border-white/[0.10] bg-[#101012] p-3.5 font-mono text-xs leading-6 text-[#D4D4D8] outline-none transition-colors placeholder:text-[#656570] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/15"
                      placeholder={'{\n  "owner_team": "platform"\n}'}
                    />

                    <p className="mt-2 text-[11px] text-[#71717A]">
                      Add optional key-value metadata as a valid JSON object.
                    </p>
                  </div>
                )}
              </div>

              {/* Feedback */}
              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3.5 py-3 text-xs leading-relaxed text-red-400"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="mb-4 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-emerald-400">
                    <Check size={16} />
                    Workload created successfully
                  </div>
                  <p className="mt-2 break-all text-xs text-[#A1A1AA]">
                    {success.name} · {success.id} · {success.status}
                  </p>
                </div>
              )}

              {/* Submit */}
              <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] leading-relaxed text-[#71717A]">
                  Your workload will be created in the selected environment.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary cursor-pointer inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-md border border-[#EDEDED] px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {loading ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Create workload
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Workload type selector */}
          <section className="min-w-0 overflow-hidden rounded-xl border border-white/[0.09] bg-[#151518] xl:sticky xl:top-6">
            <div className="border-b border-white/[0.07] px-4 py-5 sm:px-6">
              <h2>Choose workload type</h2>
            </div>

            <div className="p-3 sm:p-4">
              <div
                role="radiogroup"
                aria-label="Choose workload type"
                className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1"
              >
                {workloadTypes.map((item) => {
                  const selected = type === item.value;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setType(item.value)}
                      className={`group flex min-h-[62px] min-w-0 items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-all duration-200 ${
                        selected
                          ? "border-[#8B5CF6]/60 bg-[#7D57EF]/[0.12] shadow-[inset_0_0_0_1px_rgba(125,87,239,0.08)]"
                          : "border-white/[0.055] bg-[#111113] hover:border-white/[0.14] hover:bg-[#1C1C21]"
                      }`}
                    >
                      <div
                        className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                          selected
                            ? "bg-[#7D57EF]/20 text-[#C4AEFF]"
                            : "bg-white/[0.045] text-[#85858F] group-hover:text-[#C4B5FD]"
                        }`}
                      >
                        <Icon size={17} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <span
                          className={`block break-words text-xs font-medium sm:text-[13px] ${
                            selected ? "text-[#E9DDFF]" : "text-[#D4D4D8]"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="mt-1 block break-all font-mono text-[10px] text-[#71717A]">
                          {item.value}
                        </span>
                      </div>

                      <div
                        className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? "border-[#A78BFA] bg-[#7D57EF] text-white"
                            : "border-white/20 text-transparent group-hover:border-white/40"
                        }`}
                      >
                        {selected && <Check size={11} strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/[0.07] px-4 py-3.5 sm:px-5">
              <p className="text-[11px] leading-relaxed text-[#71717A]">
                Selected type is automatically applied to your workload
                configuration.
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <ConsoleFooter />
      </div>
    </AppLayout>
  );
}
