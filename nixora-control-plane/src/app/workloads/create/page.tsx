"use client";

import { useState, type FormEvent } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  ArrowLeft,
  Braces,
  Check,
  ChevronDown,
  Rocket,
  ShieldCheck,
  Upload,
  Lock,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

type CreateWorkloadResponse = {
  data: {
    workload: {
      id: string;
      name: string;
      status: string;
    };
  };
  meta: unknown;
};

const inputClass =
  "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3.5 text-sm text-foreground shadow-none outline-none transition-colors duration-150 placeholder:text-muted-foreground hover:border-ring/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";

const labelClass = "mb-1.5 block text-[12px] font-medium text-foreground";

const runtimeOptions = [
  {
    value: "static_site",
    label: "Static site",
    description: "Deploy with Cloudflare Pages.",
  },
  {
    value: "ssr_application",
    label: "SSR application",
    description: "Deploy with a Cloudflare Worker.",
  },
];

const nextSteps = [
  {
    title: "Upload a source bundle",
    description: "Upload a ZIP, gzip or tar archive.",
    icon: Upload,
  },
  {
    title: "Verify the source bundle",
    description: "Wait for source verification to finish.",
    icon: ShieldCheck,
  },
  {
    title: "Create a deployment",
    description: "Framework and package manager are detected.",
    icon: Rocket,
  },
  {
    title: "Build and deploy",
    description:
      "Production waits for approval, then builds, deploys and verifies.",
    icon: Check,
  },
];

const environmentOptions = [
  "preview",
  "dev",
  "staging",
  "qa",
  "prod",
  "uat",
] as const;

type WorkloadEnvironment = (typeof environmentOptions)[number];

export default function CreateWorkloadPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [environment, setEnvironment] = useState<WorkloadEnvironment | "">(
    "",
  );
  const [runtimeTarget, setRuntimeTarget] = useState("static_site");
  const [metadata, setMetadata] = useState('{\n  "team": "web"\n}');
  const [showMetadata, setShowMetadata] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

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

    if (!environment) {
      setError("Please select an environment.");
      return;
    }

    setLoading(true);

    try {
      const response = await apiRequest<CreateWorkloadResponse>(
        "/v1/workloads",
        {
          method: "POST",
          headers: {
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify({
            name: name.trim(),
            type: "frontend_app",
            environment,
            provider: "cloudflare",
            runtime_target: runtimeTarget,
            metadata: parsedMetadata,
          }),
        },
      );

      toast.success("Workload created successfully", {
        description: "Your new workload is now available.",
      });
      router.push("/workloads");
    } catch (err) {
      console.error("Create workload API error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create workload. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-330 flex-col px-4 py-5 sm:px-6 sm:py-7 xl:px-8">
        {/* Page heading */}
        <div data-onboarding="create-workload-heading" className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Create workload
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            Frontend apps deploy to Cloudflare from a verified source bundle.
          </p>
        </div>

        {/* Main content */}
        <div className="grid flex-1 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.78fr)]">
          {/* Form card */}
          <Card
            data-onboarding="create-workload-form"
            className="min-w-0 rounded-xl border-border bg-card p-0 shadow-none"
          >
            <CardContent className="px-5 py-5 sm:px-6">
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  {/* Name */}
                  <div data-onboarding="create-workload-name">
                    <label htmlFor="workload-name" className={labelClass}>
                      Name
                    </label>

                    <input
                      id="workload-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. storefront"
                      className={inputClass}
                      required
                    />

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground">
                        A unique name for your workload.
                      </span>

                      <span className="break-all font-mono text-[10px] text-muted-foreground">
                        Generated slug: {slug || "workload-slug"} · Scope:
                        Production
                      </span>
                    </div>
                  </div>

                  {/* Workload type */}
                  <div>
                    <label htmlFor="workload-type" className={labelClass}>
                      Workload type
                    </label>

                    <input
                      id="workload-type"
                      value="frontend_app"
                      readOnly
                      className={`${inputClass} cursor-default font-mono`}
                    />
                  </div>

                  {/* Environment */}
                  <div data-onboarding="create-workload-environment">
                    <label htmlFor="environment" className={labelClass}>
                      Environment
                    </label>

                    <div className="relative">
                      <select
                        id="environment"
                        value={environment}
                        onChange={(e) =>
                          setEnvironment(e.target.value as WorkloadEnvironment)
                        }
                        className={`${inputClass} cursor-pointer appearance-none pr-10 ${
                          environment ? "" : "text-muted-foreground"
                        }`}
                        required
                      >
                        <option value="" disabled>
                          Select an environment
                        </option>
                        {environmentOptions.map((option) => (
                          <option
                            key={option}
                            value={option}
                            className="text-foreground"
                          >
                            {option}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={15}
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
                    </div>

                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Choose where this workload runs.
                    </p>
                  </div>

                  {/* Provider */}
                  <div data-onboarding="create-workload-provider">
                    <label htmlFor="provider" className={labelClass}>
                      Provider
                    </label>

                    <div className="relative">
                      <input
                        id="provider"
                        value="Cloudflare"
                        readOnly
                        className={`${inputClass} cursor-default pl-10`}
                      />

                      <Lock
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
                    </div>

                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Frontend apps currently deploy to Cloudflare only.
                    </p>
                  </div>

                  {/* Runtime target */}
                  <div data-onboarding="create-workload-runtime">
                    <label className={labelClass}>Runtime target</label>

                    <div
                      role="radiogroup"
                      aria-label="Runtime target"
                      className="
                        grid grid-cols-2 gap-1 rounded-md
                        border border-border bg-muted p-1
                      "
                    >
                      {runtimeOptions.map((option) => {
                        const selected = runtimeTarget === option.value;

                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setRuntimeTarget(option.value)}
                            className={`
                              min-h-9 rounded-lg px-2 py-2
                              text-xs font-medium transition-colors
                              focus-visible:outline-none
                              focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer
                              ${
                                selected
                                  ? "border border-border bg-card text-foreground shadow-sm"
                                  : "border border-transparent text-muted-foreground hover:bg-background hover:text-foreground"
                              }
                            `}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                      {runtimeTarget === "static_site"
                        ? "Static deploys with Cloudflare Pages."
                        : "SSR deploys a Cloudflare Worker and needs a wrangler.json or wrangler.toml file with a main entry."}
                    </p>
                  </div>

                  {/* Metadata */}
                  <div>
                    <button
                      data-onboarding="create-workload-metadata"
                      type="button"
                      onClick={() => setShowMetadata((prev) => !prev)}
                      aria-expanded={showMetadata}
                      className="
                        flex w-full items-center justify-between gap-3
                        rounded-lg bg-muted px-3.5 py-3 text-left
                        transition-colors hover:bg-accent
                      "
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="
                          flex size-8 shrink-0 items-center justify-center
                          rounded-md bg-[#7D57EF]/10
                          text-[#7D57EF] dark:text-[#A78BFA]
                        "
                        >
                          <Braces size={16} />
                        </div>

                        <div>
                          <span className="block text-xs font-medium text-foreground">
                            Metadata
                          </span>
                          <span className="mt-0.5 block text-[11px] text-muted-foreground">
                            Optional
                          </span>
                        </div>
                      </div>

                      <ChevronDown
                        size={16}
                        className={`
                          shrink-0 text-muted-foreground
                          transition-transform duration-200
                          ${showMetadata ? "rotate-180" : ""}
                        `}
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
                          className={`${inputClass} h-auto min-h-30 resize-y p-3.5 font-mono text-xs leading-6`}
                          placeholder={'{\n  "team": "web"\n}'}
                        />

                        <p className="mt-1.5 text-[11px] text-muted-foreground">
                          Bounded metadata; validated before creation.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div
                    role="alert"
                    className="
                      mb-4 mt-4 rounded-lg
                      border border-red-500/20
                      bg-red-500/6 px-3.5 py-3
                      text-xs leading-relaxed
                      text-red-700 dark:text-red-400
                    "
                  >
                    {error}
                  </div>
                )}

                {/* Actions */}
                <div
                  data-onboarding="create-workload-actions"
                  className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center"
                >
                  <button
                    type="submit"
                    disabled={loading}
                    className="
                      btn-primary inline-flex h-10
                      w-full cursor-pointer items-center justify-center
                      gap-3 px-4 text-[13px] font-medium
                      disabled:cursor-not-allowed disabled:opacity-60
                      sm:w-auto
                    "
                  >
                    {loading ? (
                      <>
                        <span
                          className="
                          size-4 animate-spin rounded-full
                          border-2 border-white/30 border-t-white
                          dark:border-black/30 dark:border-t-black
                        "
                        />
                        Creating...
                      </>
                    ) : (
                      <>Create workload</>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push("/workloads")}
                    disabled={loading}
                    className="
                      inline-flex h-10 w-full cursor-pointer
                      items-center justify-center rounded-md px-4
                      text-[13px] font-medium text-muted-foreground
                      transition-colors hover:bg-muted
                      hover:text-foreground
                      disabled:cursor-not-allowed disabled:opacity-60
                      sm:w-auto
                    "
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Next steps card */}
          <Card
            data-onboarding="create-workload-next-steps"
            className="
            min-w-0 rounded-xl border-border bg-card
            p-0 shadow-none lg:sticky lg:top-6
          "
          >
            <CardHeader className="px-5 py-4">
              <CardTitle className="text-[15px] font-semibold tracking-tight text-foreground">
                What happens next
              </CardTitle>
            </CardHeader>

            <CardContent className="px-5 pb-5">
              <div className="space-y-5">
                {nextSteps.map((step, index) => (
                  <div key={step.title} className="flex gap-3">
                    <div
                      className="
                      flex size-7 shrink-0 items-center justify-center
                      rounded-md bg-muted text-muted-foreground
                    "
                    >
                      <span className="text-[10px] font-medium">
                        {index + 1}
                      </span>
                    </div>

                    <div className="min-w-0 pt-0.5">
                      <p className="text-xs font-medium text-foreground">
                        {step.title}
                      </p>

                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
