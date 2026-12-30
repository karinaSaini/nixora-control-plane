"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, LoaderCircle } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import { PreflightHeader } from "@/components/deployments/pre-flight/pre-flight-header";
import { PreflightReport } from "@/components/deployments/pre-flight/pre-flight-report";
import { PreflightReportDetails } from "@/components/deployments/pre-flight/pre-flight-report-details";
import { PreflightStatusBanner } from "@/components/deployments/pre-flight/pre-flight-status-banner";

import type {
  PreflightReportData,
  PreflightStatus,
} from "@/components/deployments/pre-flight/pre-flight-types";

import { apiRequest } from "@/lib/api";

type ApiEnvelope<T> = {
  data: T;
};

type ApiWorkload = {
  id: string;
  name: string;
  environment: string;
  status: string;
  config_revision: number;
};

type ApiBundle = {
  id: string;
  workload_id: string;
  filename: string;
  status: string;
  project_root: string;
  checksum_sha256: string;
};

type ApiCheck = {
  id: string;
  code: string;
  status: string;
  severity: string;
  title: string;
  summary: string;
  why_it_matters?: string | null;
  recommended_action?: string | null;
  evidence?: unknown;
};

type ApiReport = {
  schema_version?: string | number;
  ruleset_version?: string;
  status: "ready" | "warnings" | "blocking";
  summary?: {
    passed: number;
    warnings: number;
    blocking: number;
  };
  detected?: {
    framework?: string | null;
    package_manager?: string | null;
    target?: string | null;
    project_root?: string | null;
    output_path?: string | null;
    worker_config?: string | null;
    worker_assets_directory?: string | null;
    worker_entry?: string | null;
  };
  checks?: ApiCheck[];
  limitations?: string[];
};

type ApiPreflight = {
  id: string;
  workload_id: string;
  status: "queued" | "running" | "succeeded" | "failed";
  source_fingerprint: string;
  config_revision: number;
  ruleset_version: string;
  report: ApiReport | null;
  error: string | null;
  created_at: string;
  expires_at: string;
  stale: boolean;
};

type ApiPreflightResponse = ApiEnvelope<{
  preflight: ApiPreflight;
  cached?: boolean;
}>;

type ApiDeploymentResponse = ApiEnvelope<{
  deployment: {
    id: string;
    status: string;
  };
}>;

const emptyReport: PreflightReportData = {
  status: "running",
  workload: "Loading workload",
  environment: "—",
  source: "Loading source",
  configRevision: "—",
  options: "Using workload defaults",
  configuration: {
    framework: "Detecting",
    packageManager: "Detecting",
    target: "Detecting",
    projectRoot: "—",
    outputDirectory: "—",
  },
  checks: [],
  details: {
    reportId: "—",
    ruleset: "—",
    sourceFingerprint: "—",
    schema: "—",
    checkedAt: "—",
  },
};

function formatLabel(value?: string | null) {
  if (!value) return "Not detected";

  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatUtc(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);

  return `${datePart}, ${timePart} UTC`;
}

function stringifyEvidence(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;

  if (typeof value === "string") return value;

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function mapCheck(check: ApiCheck) {
  const normalizedStatus = check.status.toLowerCase();
  const normalizedSeverity = check.severity.toLowerCase();

  const status =
    normalizedStatus === "failed" ||
    normalizedSeverity === "blocking" ||
    normalizedSeverity === "error"
      ? "blocking"
      : normalizedStatus === "warning" || normalizedSeverity === "warning"
        ? "warning"
        : normalizedStatus === "skipped"
          ? "skipped"
          : "passed";

  const evidence = stringifyEvidence(check.evidence);

  return {
    id: check.id || check.code,
    title: check.title,
    description: check.summary || "",
    status: status as "passed" | "warning" | "blocking" | "skipped",
    whatWeFound: check.summary || "No additional details provided.",
    whyItMatters: check.why_it_matters || "No additional explanation provided.",
    suggestedFix: check.recommended_action || undefined,
    technicalDetails: [
      `code: ${check.code}`,
      `status: ${check.status}`,
      `severity: ${check.severity}`,
      evidence ? `evidence: ${evidence}` : undefined,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

function mapPreflightStatus(preflight: ApiPreflight): PreflightStatus {
  if (preflight.stale) return "stale";

  if (new Date(preflight.expires_at).getTime() <= Date.now()) {
    return "expired";
  }

  if (preflight.status === "queued" || preflight.status === "running") {
    return "running";
  }

  if (preflight.status === "failed") {
    return "failed";
  }

  if (preflight.status === "succeeded" && preflight.report) {
    return preflight.report.status;
  }

  return "failed";
}

function mapReport(
  preflight: ApiPreflight,
  workload: ApiWorkload,
  bundle: ApiBundle | null,
): PreflightReportData {
  const apiReport = preflight.report;
  const detected = apiReport?.detected;

  const status = mapPreflightStatus(preflight);

  const fingerprint = preflight.source_fingerprint;

  return {
    status,
    workload: workload.name,
    environment: formatLabel(workload.environment),
    source: `${bundle?.filename || "GitHub source"} · ${fingerprint.slice(0, 8)}`,
    configRevision: String(preflight.config_revision),

    // No deployment options are currently being overridden.
    options: "Workload defaults (no overrides)",

    configuration: {
      framework: formatLabel(detected?.framework),
      packageManager: formatLabel(detected?.package_manager),
      target: formatLabel(detected?.target),
      projectRoot: detected?.project_root || bundle?.project_root || ".",
      outputDirectory: detected?.output_path || "Not detected",
    },

    // Use summary counts returned by the backend.
    summary: apiReport?.summary
      ? {
          passed: apiReport.summary.passed,
          warnings: apiReport.summary.warnings,
          blocking: apiReport.summary.blocking,
        }
      : undefined,

    checks: (apiReport?.checks || []).map(mapCheck),

    // Use limitations returned by the backend.
    limitations: apiReport?.limitations ?? [],

    details: {
      reportId: preflight.id,
      ruleset: preflight.ruleset_version,
      sourceFingerprint: fingerprint,
      schema: String(apiReport?.schema_version ?? "—"),
      checkedAt: formatUtc(preflight.created_at),
    },
  };
}

function PreflightContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const workloadId = searchParams.get("workload_id");
  const sourceBundleId = searchParams.get("source_bundle_id");

  const githubSourceReferenceId = searchParams.get(
    "github_source_reference_id",
  );

  const [report, setReport] = useState<PreflightReportData>(emptyReport);
  const [workload, setWorkload] = useState<ApiWorkload | null>(null);
  const [bundle, setBundle] = useState<ApiBundle | null>(null);
  const [preflight, setPreflight] = useState<ApiPreflight | null>(null);

  const [pageError, setPageError] = useState("");
  const [isCreatingDeployment, setIsCreatingDeployment] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;
    let pollTimeout: ReturnType<typeof setTimeout> | undefined;

    const runPreflight = async () => {
      const hasBundle = Boolean(sourceBundleId);
      const hasGitHubSource = Boolean(githubSourceReferenceId);

      if (!workloadId || hasBundle === hasGitHubSource) {
        setPageError(
          "Workload or a valid source reference is missing. Return to deployment setup and select a source.",
        );
        setReport({ ...emptyReport, status: "failed" });
        return;
      }

      setPageError("");
      setReport((current) => ({ ...current, status: "running" }));
      setPreflight(null);
      setBundle(null);

      try {
        const [workloadResponse, bundleResponse] = await Promise.all([
          apiRequest<ApiEnvelope<{ workload: ApiWorkload }>>(
            `/v1/workloads/${encodeURIComponent(workloadId)}`,
          ),
          sourceBundleId
            ? apiRequest<ApiEnvelope<{ source_bundle: ApiBundle }>>(
                `/v1/source-bundles/${encodeURIComponent(sourceBundleId)}`,
              )
            : Promise.resolve(null),
        ]);

        if (!active) return;

        const loadedWorkload = workloadResponse.data.workload;
        const loadedBundle = bundleResponse?.data.source_bundle ?? null;

        if (loadedWorkload.id !== workloadId) {
          throw new Error("The selected workload could not be verified.");
        }

        if (loadedWorkload.status !== "active") {
          throw new Error("This workload is not active.");
        }

        if (loadedBundle) {
          if (
            loadedBundle.id !== sourceBundleId ||
            loadedBundle.workload_id !== workloadId
          ) {
            throw new Error(
              "The selected source bundle does not belong to this workload.",
            );
          }

          if (loadedBundle.status !== "verified") {
            throw new Error("The selected source bundle is not verified.");
          }
        }

        setWorkload(loadedWorkload);
        setBundle(loadedBundle);

        const sourcePayload = sourceBundleId
          ? { source_bundle_id: sourceBundleId }
          : {
              github_source_reference_id: githubSourceReferenceId,
            };

        const createResponse = await apiRequest<ApiPreflightResponse>(
          "/v1/preflights",
          {
            method: "POST",
            body: JSON.stringify({
              workload_id: workloadId,
              ...sourcePayload,
              options: {},
              force_refresh: refreshVersion > 0,
            }),
          },
        );

        if (!active) return;

        let currentPreflight = createResponse.data.preflight;

        setPreflight(currentPreflight);
        setReport(mapReport(currentPreflight, loadedWorkload, loadedBundle));

        const sourceQuery = sourceBundleId
          ? new URLSearchParams({
              source_bundle_id: sourceBundleId,
            }).toString()
          : new URLSearchParams({
              github_source_reference_id: githubSourceReferenceId!,
            }).toString();

        while (
          active &&
          (currentPreflight.status === "queued" ||
            currentPreflight.status === "running")
        ) {
          await new Promise<void>((resolve) => {
            pollTimeout = setTimeout(resolve, 2500);
          });

          if (!active) return;

          const pollResponse = await apiRequest<ApiPreflightResponse>(
            `/v1/preflights/${currentPreflight.id}?${sourceQuery}`,
          );

          if (!active) return;

          currentPreflight = pollResponse.data.preflight;

          setPreflight(currentPreflight);
          setReport(mapReport(currentPreflight, loadedWorkload, loadedBundle));
        }

        if (active) {
          setPreflight(currentPreflight);
          setReport(mapReport(currentPreflight, loadedWorkload, loadedBundle));
        }
      } catch (error) {
        if (!active) return;

        setPageError(
          error instanceof Error
            ? error.message
            : "Unable to run the pre-flight check.",
        );

        setReport((current) => ({
          ...current,
          status: "failed",
        }));
      }
    };

    void runPreflight();

    return () => {
      active = false;

      if (pollTimeout) {
        clearTimeout(pollTimeout);
      }
    };
  }, [workloadId, sourceBundleId, githubSourceReferenceId, refreshVersion]);

  const handleRefresh = useCallback(() => {
    setPageError("");
    setReport((current) => ({ ...current, status: "running" }));
    setRefreshVersion((current) => current + 1);
  }, []);

  const handleCreateDeployment = async () => {
    const hasBundle = Boolean(sourceBundleId);
    const hasGitHubSource = Boolean(githubSourceReferenceId);

    if (
      !workloadId ||
      hasBundle === hasGitHubSource ||
      !preflight ||
      (report.status !== "ready" && report.status !== "warnings") ||
      isCreatingDeployment
    ) {
      return;
    }

    setIsCreatingDeployment(true);
    setPageError("");

    try {
      const sourcePayload = sourceBundleId
        ? { source_bundle_id: sourceBundleId }
        : {
            github_source_reference_id: githubSourceReferenceId,
          };

      const response = await apiRequest<ApiDeploymentResponse>(
        "/v1/deployments",
        {
          method: "POST",
          headers: {
            "Idempotency-Key": crypto.randomUUID(),
          },
          body: JSON.stringify({
            workload_id: workloadId,
            ...sourcePayload,
            preflight_id: preflight.id,
            options: {},
          }),
        },
      );

      const deploymentId = response.data.deployment.id;

      if (!deploymentId) {
        throw new Error("The server did not return a deployment ID.");
      }

      router.push(`/deployments/${deploymentId}`);
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Unable to create the deployment.",
      );
    } finally {
      setIsCreatingDeployment(false);
    }
  };

  const handleChangeSource = () => {
    router.push(
      workloadId
        ? `/deployments/new?workload_id=${encodeURIComponent(workloadId)}`
        : "/deployments/new",
    );
  };

  const handleCancel = () => {
    router.push("/deployments");
  };

  return (
    <AppLayout>
      <main className="mx-auto w-full max-w-360 px-4 py-6 sm:px-6 lg:px-8">
        <PreflightHeader
          status={report.status}
          workloadName={workload?.name || "—"}
          environment={workload ? formatLabel(workload.environment) : "—"}
          sourceName={
            bundle?.filename ||
            (githubSourceReferenceId ? "GitHub Repository" : "—")
          }
        />

        {pageError && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/5 px-3 py-3 text-xs text-red-500">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p className="min-w-0 wrap-break-word">{pageError}</p>
          </div>
        )}

        <div className="mb-5" data-onboarding="preflight-status">
          <PreflightStatusBanner
            status={report.status}
            onRefresh={handleRefresh}
            onChangeSource={handleChangeSource}
            onCancel={handleCancel}
          />
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_348px] lg:gap-5">
          <div data-onboarding="preflight-report">
            {report.status === "failed" ? (
              <div className="flex min-h-29.5 flex-col items-center justify-center rounded-lg border border-border px-4 py-7 text-center">
                <AlertCircle className="mb-3 size-5 text-red-500" />
                <p className="text-[13px] font-semibold text-foreground">
                  No report was produced
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {pageError || "The source could not be analyzed."}
                </p>
              </div>
            ) : (
              <PreflightReport report={report} />
            )}
          </div>

          <PreflightReportDetails
            report={report}
            onCreateDeployment={handleCreateDeployment}
            onChangeSource={handleChangeSource}
            onCancel={handleCancel}
            onRefresh={handleRefresh}
          />

          {isCreatingDeployment && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground lg:col-start-2">
              <LoaderCircle className="size-3.5 animate-spin" />
              Creating deployment…
            </div>
          )}
        </div>
      </main>
    </AppLayout>
  );
}

export default function PreflightPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center gap-2 text-xs text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Loading pre-flight check...
        </div>
      }
    >
      <PreflightContent />
    </Suspense>
  );
}
