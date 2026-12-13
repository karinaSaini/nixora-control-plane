"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, AlertCircle, Loader2 } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";

import { apiRequest, ApiError } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type WorkloadApi = {
  id: string;
  name: string;
  slug: string;
  type: string;
  environment: string;
  provider: string | null;
  runtime_target: string | null;
  metadata: Record<string, unknown>;
  status: "active" | "archived";
  config_revision: number;
  latest_deployment_id: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type WorkloadResponse = {
  data: {
    workload: WorkloadApi;
  };
};

type ConfigurationForm = {
  name: string;
  workloadType: string;
  environment: string;
  provider: string;
  runtime: string;
  metadata: string;
};

type PatchPayload = {
  expected_config_revision: number;
  name?: string;
  type?: string;
  environment?: string;
  provider?: string;
  runtime_target?: string;
  metadata?: Record<string, unknown>;
};

const TYPE_OPTIONS = [
  { value: "frontend_app", label: "Frontend application" },
  { value: "backend_api", label: "Backend API" },
  { value: "grpc_service", label: "gRPC service" },
  { value: "background_worker", label: "Background worker" },
  { value: "scheduled_job", label: "Scheduled job" },
  { value: "ai_agent", label: "AI Agent" },
  { value: "internal_service", label: "Internal service" },
  { value: "multi_service_app", label: "Multi-service app" },
];

const ENVIRONMENT_OPTIONS = [
  { value: "production", label: "Production" },
  { value: "staging", label: "Staging" },
  { value: "development", label: "Development" },
];

const PROVIDER_OPTIONS = [
  { value: "AWS", label: "AWS" },
  { value: "Google Cloud", label: "Google Cloud" },
  { value: "Azure", label: "Azure" },
];

const RUNTIME_OPTIONS = [
  { value: "ECS", label: "ECS" },
  { value: "EC2", label: "EC2" },
  { value: "Fargate", label: "Fargate" },
  { value: "Kubernetes", label: "Kubernetes" },
];

const emptyForm: ConfigurationForm = {
  name: "",
  workloadType: "",
  environment: "",
  provider: "",
  runtime: "",
  metadata: "{}",
};

function mapApiWorkload(workload: WorkloadApi): ConfigurationForm {
  return {
    name: workload.name,
    workloadType: workload.type,
    environment: workload.environment,
    provider: workload.provider || "",
    runtime: workload.runtime_target || "",
    metadata: JSON.stringify(workload.metadata || {}, null, 2),
  };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "WORKLOAD_REVISION_CONFLICT") {
      return "Another configuration update was saved. Your draft is preserved. Reload the latest configuration before saving again.";
    }

    if (error.code === "WORKLOAD_ARCHIVED") {
      return "This workload is archived and cannot be edited.";
    }

    if (error.code === "WORKLOAD_OPERATION_IN_PROGRESS") {
      return "An operation is currently running on this workload. Try again when it finishes.";
    }

    if (error.code === "WORKLOAD_SLUG_CONFLICT") {
      return "A workload with this name already exists. Choose a different name.";
    }

    if (error.status === 403) {
      return "You do not have permission to update this workload.";
    }

    if (error.status === 404) {
      return "Workload not found.";
    }

    return error.message;
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function EditConfigurationPage() {
  const params = useParams<{ workloadId: string }>();
  const router = useRouter();

  const workloadId = params.workloadId;

  const [form, setForm] = useState<ConfigurationForm>(emptyForm);
  const [baseline, setBaseline] = useState<ConfigurationForm>(emptyForm);

  const [workload, setWorkload] = useState<WorkloadApi | null>(null);
  const [latestWorkload, setLatestWorkload] = useState<WorkloadApi | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [comparing, setComparing] = useState(false);

  const [showComparison, setShowComparison] = useState(false);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [conflict, setConflict] = useState(false);

  const loadWorkload = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await apiRequest<WorkloadResponse>(
        `/v1/workloads/${encodeURIComponent(workloadId)}`,
      );

      const apiWorkload = response.data.workload;
      const mapped = mapApiWorkload(apiWorkload);

      setWorkload(apiWorkload);
      setForm(mapped);
      setBaseline(mapped);
      setLatestWorkload(apiWorkload);
      setConflict(false);
      setMessage("");
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [workloadId]);

  useEffect(() => {
    void loadWorkload();
  }, [loadWorkload]);

  const updateField = <K extends keyof ConfigurationForm>(
    field: K,
    value: ConfigurationForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setMessage("");
  };

  const goBack = () => {
    router.push(`/workloads/${workloadId}`);
  };

  const hasChanges = Object.keys(form).some((key) => {
    const field = key as keyof ConfigurationForm;
    return form[field] !== baseline[field];
  });

  const handleCompare = async () => {
    try {
      setComparing(true);
      setMessage("");

      const response = await apiRequest<WorkloadResponse>(
        `/v1/workloads/${encodeURIComponent(workloadId)}`,
      );

      setLatestWorkload(response.data.workload);
      setShowComparison(true);
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setComparing(false);
    }
  };

  const handleSave = async () => {
    if (!workload || !hasChanges || saving) return;

    const trimmedName = form.name.trim();

    if (!trimmedName) {
      setMessage("Workload name cannot be empty.");
      return;
    }

    let parsedMetadata: Record<string, unknown>;

    try {
      const parsed = JSON.parse(form.metadata);

      if (
        parsed === null ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        setMessage("Metadata must be a valid JSON object.");
        return;
      }

      parsedMetadata = parsed as Record<string, unknown>;
    } catch {
      setMessage("Invalid metadata JSON. Please check the JSON syntax.");
      return;
    }

    const payload: PatchPayload = {
      expected_config_revision: workload.config_revision,
    };

    if (trimmedName !== baseline.name) {
      payload.name = trimmedName;
    }

    if (form.workloadType !== baseline.workloadType) {
      payload.type = form.workloadType;
    }

    if (form.environment !== baseline.environment) {
      payload.environment = form.environment;
    }

    if (form.provider !== baseline.provider) {
      payload.provider = form.provider;
    }

    if (form.runtime !== baseline.runtime) {
      payload.runtime_target = form.runtime;
    }

    if (form.metadata !== baseline.metadata) {
      payload.metadata = parsedMetadata;
    }

    if (Object.keys(payload).length === 1) {
      setMessage("No configuration changes to save.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await apiRequest<WorkloadResponse>(
        `/v1/workloads/${encodeURIComponent(workloadId)}`,
        {
          method: "PATCH",
          headers: {
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify(payload),
        },
      );

      const updatedWorkload = response.data.workload;
      const updatedForm = mapApiWorkload(updatedWorkload);

      setWorkload(updatedWorkload);
      setForm(updatedForm);
      setBaseline(updatedForm);
      setLatestWorkload(updatedWorkload);
      setConflict(false);
      setShowComparison(false);

      setMessage(
        `Configuration saved successfully. Current revision: ${updatedWorkload.config_revision}.`,
      );
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      setMessage(errorMessage);

      if (
        error instanceof ApiError &&
        error.code === "WORKLOAD_REVISION_CONFLICT"
      ) {
        setConflict(true);

        try {
          const latestResponse = await apiRequest<WorkloadResponse>(
            `/v1/workloads/${encodeURIComponent(workloadId)}`,
          );

          setLatestWorkload(latestResponse.data.workload);
          setShowComparison(true);
        } catch {
          // Keep the user's draft if fetching the latest version fails.
        }
      }

      if (error instanceof ApiError && error.code === "WORKLOAD_ARCHIVED") {
        setWorkload((previous) =>
          previous ? { ...previous, status: "archived" } : previous,
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Same dimensions and styling for every input and select control.
  const fieldControlClass =
    "!box-border !flex !h-10 !w-full !min-w-0 !max-w-none rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-none transition-colors placeholder:text-muted-foreground hover:border-ring/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";

  const selectContentClass =
    "rounded-lg border-border bg-popover p-2 text-popover-foreground shadow-md";

  const selectItemClass =
    "my-2 min-h-9 rounded-md px-3 py-2 text-sm focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground";

  const labelClass = "text-xs font-medium text-muted-foreground";
  const fieldWrapperClass = "w-full min-w-0 space-y-2";

  const isArchived = workload?.status === "archived";

  const typeLabel =
    TYPE_OPTIONS.find((option) => option.value === form.workloadType)?.label ||
    form.workloadType;

  const latestTypeLabel =
    TYPE_OPTIONS.find((option) => option.value === latestWorkload?.type)
      ?.label || latestWorkload?.type;

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-5xl flex-col px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
        {/* Breadcrumb */}
        <nav className="mb-6 flex min-w-0 flex-wrap items-center gap-2 text-xs">
          <button
            onClick={goBack}
            className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
          >
            Workloads
          </button>

          <span className="text-muted-foreground/60">/</span>

          <button
            onClick={goBack}
            className="max-w-[140px] cursor-pointer truncate text-muted-foreground transition-colors hover:text-foreground"
          >
            {workload?.name || workloadId}
          </button>

          <span className="text-muted-foreground/60">/</span>

          <span className="text-foreground">Edit configuration</span>
        </nav>

        {/* Page Header */}
        <div className="min-w-0">
          <Button
            type="button"
            variant="ghost"
            onClick={goBack}
            className="h-auto cursor-pointer gap-2 p-0 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to workload
          </Button>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Edit configuration
          </h1>

          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            Changes are saved only when you choose Save configuration.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading workload configuration...
          </div>
        )}

        {/* Load Error */}
        {!loading && loadError && (
          <div className="mt-5 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-foreground">
            <p>{loadError}</p>

            <Button
              type="button"
              variant="outline"
              onClick={loadWorkload}
              className="mt-3 h-9 text-xs"
            >
              Try again
            </Button>
          </div>
        )}

        {!loading && !loadError && workload && (
          <>
            {/* Revision Conflict / Archived Warning */}
            {(conflict || isArchived) && (
              <div className="mt-5 rounded-xl bg-[#1F1607] p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <AlertCircle className="mt-0.5 size-[18px] shrink-0 text-[#F5A524]" />

                    <div className="min-w-0">
                      <h2 className="text-[13px] font-medium text-[#F5A524]">
                        {isArchived
                          ? "This workload is archived"
                          : "A newer configuration is available"}
                      </h2>

                      <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#F5A524]">
                        {isArchived
                          ? "Archived workloads cannot be edited. Your current draft is still visible."
                          : "Your draft is preserved. Another configuration update was saved. Review the latest values before trying again."}
                      </p>

                      {conflict && latestWorkload && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#F5A524]">
                          <span>
                            Your revision{" "}
                            <span className="font-mono">
                              {workload.config_revision}
                            </span>
                          </span>

                          <span>→</span>

                          <span>
                            Latest revision{" "}
                            <span className="font-mono">
                              {latestWorkload.config_revision}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isArchived && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCompare}
                      disabled={comparing}
                      className="h-9 shrink-0 cursor-pointer border-[#F5A524]/30 bg-transparent px-3.5 text-xs font-medium text-[#F5A524] hover:border-[#F5A524]/50 hover:bg-[#F5A524]/10 hover:text-[#F5A524]"
                    >
                      {comparing ? (
                        <Loader2 className="mr-2 size-3 animate-spin" />
                      ) : null}
                      {showComparison
                        ? "Refresh comparison"
                        : "Reload and compare revisions"}
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Configuration Form */}
            <div className="mt-5 w-full min-w-0">
              <Card className="w-full min-w-0 gap-0 overflow-hidden rounded-xl border-border bg-card py-0 shadow-none">
                <CardContent className="space-y-6 p-4 sm:p-5 lg:p-6">
                  {/* Identity */}
                  <div className="w-full min-w-0">
                    <div className="mb-4">
                      <h3 className="text-xs font-semibold text-foreground">
                        Workload configuration
                      </h3>

                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {workload.name} · Based on configuration revision{" "}
                        {workload.config_revision}
                      </p>
                    </div>

                    <div className="grid w-full grid-cols-1 items-start gap-x-5 gap-y-4 md:grid-cols-3">
                      {/* Workload Name */}
                      <div className={fieldWrapperClass}>
                        <Label className={labelClass}>Workload name</Label>

                        <Input
                          value={form.name}
                          disabled={isArchived || saving}
                          onChange={(e) => updateField("name", e.target.value)}
                          className={`${fieldControlClass} !block`}
                          placeholder="Enter workload name"
                        />
                      </div>

                      {/* Workload Type */}
                      <div className={fieldWrapperClass}>
                        <Label className={labelClass}>Workload type</Label>

                        <Select
                          value={form.workloadType}
                          disabled={isArchived || saving}
                          onValueChange={(value) =>
                            value !== null && updateField("workloadType", value)
                          }
                        >
                          <SelectTrigger className={fieldControlClass}>
                            <SelectValue placeholder="Select workload type" />
                          </SelectTrigger>

                          <SelectContent className={selectContentClass}>
                            {TYPE_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                className={selectItemClass}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Environment */}
                      <div className={fieldWrapperClass}>
                        <Label className={labelClass}>Environment</Label>

                        <Select
                          value={form.environment}
                          disabled={isArchived || saving}
                          onValueChange={(value) =>
                            value !== null && updateField("environment", value)
                          }
                        >
                          <SelectTrigger className={fieldControlClass}>
                            <SelectValue placeholder="Select environment" />
                          </SelectTrigger>

                          <SelectContent className={selectContentClass}>
                            {ENVIRONMENT_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                className={selectItemClass}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}

                            {form.environment &&
                              !ENVIRONMENT_OPTIONS.some(
                                (option) => option.value === form.environment,
                              ) && (
                                <SelectItem
                                  className={selectItemClass}
                                  value={form.environment}
                                >
                                  {form.environment}
                                </SelectItem>
                              )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Infrastructure & Runtime */}
                  <div className="w-full min-w-0">
                    <div className="mb-4">
                      <h3 className="text-xs font-semibold text-foreground">
                        Infrastructure & runtime
                      </h3>

                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Define where and how this workload runs.
                      </p>
                    </div>

                    <div className="grid w-full min-w-0 grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                      <div className={fieldWrapperClass}>
                        <Label className={labelClass}>Provider</Label>

                        <Select
                          value={form.provider}
                          disabled={isArchived || saving}
                          onValueChange={(value) =>
                            value !== null && updateField("provider", value)
                          }
                        >
                          <SelectTrigger className={fieldControlClass}>
                            <SelectValue placeholder="Select provider" />
                          </SelectTrigger>

                          <SelectContent className={selectContentClass}>
                            {PROVIDER_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                className={selectItemClass}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}

                            {form.provider &&
                              !PROVIDER_OPTIONS.some(
                                (option) => option.value === form.provider,
                              ) && (
                                <SelectItem
                                  className={selectItemClass}
                                  value={form.provider}
                                >
                                  {form.provider}
                                </SelectItem>
                              )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className={fieldWrapperClass}>
                        <Label className={labelClass}>Runtime target</Label>

                        <Select
                          value={form.runtime}
                          disabled={isArchived || saving}
                          onValueChange={(value) =>
                            value !== null && updateField("runtime", value)
                          }
                        >
                          <SelectTrigger className={fieldControlClass}>
                            <SelectValue placeholder="Select runtime" />
                          </SelectTrigger>

                          <SelectContent className={selectContentClass}>
                            {RUNTIME_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                className={selectItemClass}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}

                            {form.runtime &&
                              !RUNTIME_OPTIONS.some(
                                (option) => option.value === form.runtime,
                              ) && (
                                <SelectItem
                                  className={selectItemClass}
                                  value={form.runtime}
                                >
                                  {form.runtime}
                                </SelectItem>
                              )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="w-full min-w-0 space-y-3">
                    <h3 className="text-xs font-semibold text-foreground">
                      Metadata (optional)
                    </h3>

                    <Textarea
                      value={form.metadata}
                      disabled={isArchived || saving}
                      onChange={(e) => updateField("metadata", e.target.value)}
                      rows={4}
                      className="min-h-[100px] w-full resize-y rounded-md border border-input bg-background font-mono text-sm text-foreground shadow-none placeholder:text-muted-foreground hover:border-ring/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
                      placeholder='{ "team": "commerce", "owner": "platform" }'
                    />

                    <p className="text-xs text-muted-foreground">
                      Bounded metadata only. Values are validated before saving.
                    </p>
                  </div>

                  {/* Draft Revision */}
                  <div className="rounded-lg border border-border bg-muted/50 px-4 py-3.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      Draft revision sent with save
                    </p>

                    <p className="mt-2 font-mono text-sm text-foreground">
                      expected_config_revision: {workload.config_revision}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revision Comparison */}
            {showComparison && latestWorkload && (
              <Card className="mt-5 gap-0 overflow-hidden rounded-xl border-border bg-card py-0 shadow-none">
                <CardHeader className="px-4 py-4 sm:px-5">
                  <CardTitle className="text-[13px] font-semibold text-foreground">
                    Revision comparison
                  </CardTitle>

                  <CardDescription className="text-xs text-muted-foreground">
                    Review your draft against the latest saved configuration.
                  </CardDescription>
                </CardHeader>

                <CardContent className="grid grid-cols-1 gap-4 px-4 pb-4 sm:grid-cols-2 sm:px-5">
                  <div className="rounded-lg border border-border bg-muted/50 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-600 dark:text-violet-400">
                      Your local draft
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      Based on revision {workload.config_revision}
                    </p>

                    <p className="mt-3 break-all text-sm font-medium text-foreground">
                      {form.name}
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {typeLabel}
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {form.environment} · {form.provider} / {form.runtime}
                    </p>
                  </div>

                  <div className="rounded-lg border border-border bg-muted/50 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-600 dark:text-amber-300">
                      Latest configuration
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      Revision {latestWorkload.config_revision}
                    </p>

                    <p className="mt-3 break-all text-sm font-medium text-foreground">
                      {latestWorkload.name}
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {latestTypeLabel}
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {latestWorkload.environment} ·{" "}
                      {latestWorkload.provider || "—"} /{" "}
                      {latestWorkload.runtime_target || "—"}
                    </p>
                  </div>
                </CardContent>

                <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Your local draft has not been overwritten.
                  </p>

                  <Button
                    type="button"
                    onClick={() => {
                      const latestForm = mapApiWorkload(latestWorkload);

                      setForm(latestForm);
                      setBaseline(latestForm);
                      setWorkload(latestWorkload);
                      setConflict(false);
                      setShowComparison(false);
                      setMessage("Latest configuration loaded.");
                    }}
                    className="btn-dark h-9 w-full cursor-pointer px-4 text-xs font-medium sm:w-auto"
                  >
                    Use latest configuration
                  </Button>
                </div>
              </Card>
            )}

            {/* Feedback */}
            {message && (
              <div className="mt-4 rounded-lg border border-border bg-muted px-4 py-3 text-xs leading-relaxed text-foreground">
                {message}
              </div>
            )}

            {/* Footer Actions */}
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                onClick={handleSave}
                disabled={!hasChanges || saving || isArchived}
                className="btn-dark h-10 w-full cursor-pointer px-5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 size-3.5 animate-spin" />
                    Saving configuration...
                  </>
                ) : (
                  "Save configuration"
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                className="h-10 w-full cursor-pointer border-border bg-background px-5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:w-auto"
              >
                Cancel
              </Button>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
