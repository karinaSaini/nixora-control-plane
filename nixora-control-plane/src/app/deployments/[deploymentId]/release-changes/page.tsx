"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { AppLayout } from "@/components/layout/app-layout";
import { ReleaseChangesHeader } from "@/components/deployments/release-changes/release-changes-header";
import { ComparisonNotice } from "@/components/deployments/release-changes/comparison-notice";
import { SourceFilesSection } from "@/components/deployments/release-changes/source-files-section";
import { DependenciesSection } from "@/components/deployments/release-changes/dependencies-section";
import { BuildOutputSection } from "@/components/deployments/release-changes/build-output-section";
import { ComparisonSidebar } from "@/components/deployments/release-changes/comparison-sidebar";
import { NoBaselineView } from "@/components/deployments/release-changes/no-baseline-view";

import {
  fetchDeploymentStep,
  type DeploymentStep,
  type ReleaseDiffReport,
} from "@/lib/api/deployment-steps";

type LoadState =
  | "loading"
  | "waiting"
  | "running"
  | "ready"
  | "failed"
  | "error"
  | "timeout";

function getErrorStatus(error: unknown): number | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }

  return undefined;
}

export default function ReleaseChangesPage() {
  const params = useParams<{ deploymentId: string }>();
  const router = useRouter();

  const deploymentId = params.deploymentId;

  const [step, setStep] = useState<DeploymentStep | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const loadStep = async () => {
      try {
        const result = await fetchDeploymentStep(deploymentId, "release_diff");

        if (cancelled) return;

        setStep(result);
        setErrorMessage(null);

        if (result.status === "failed") {
          setLoadState("failed");
          return;
        }

        if (result.status === "pending" || result.status === "running") {
          setLoadState("running");
        } else {
          if (!result.output) {
            setLoadState("error");
            setErrorMessage("The release comparison step returned no report.");
            return;
          }

          setLoadState("ready");
          return;
        }
      } catch (error) {
        if (cancelled) return;

        if (getErrorStatus(error) === 404) {
          setLoadState("waiting");
        } else {
          setLoadState("error");
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load the release comparison.",
          );
          return;
        }
      }

      attempts += 1;

      if (attempts < 30) {
        timeout = setTimeout(loadStep, 3000);
      } else {
        setLoadState("timeout");
      }
    };

    setStep(null);
    setErrorMessage(null);
    setLoadState("loading");

    void loadStep();

    return () => {
      cancelled = true;

      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [deploymentId, refreshKey]);

  const report: ReleaseDiffReport | null = step?.output ?? null;

  const isNoBaseline = report?.status === "no_baseline";
  const isPartial = report?.status === "partial";

  const reportStatus = report ? report.status : (step?.status ?? loadState);

  return (
    <AppLayout>
      <section className="mx-auto w-full max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {loadState === "loading" && (
          <div className="rounded-xl border border-border p-6 text-sm text-muted-foreground">
            Loading release comparison…
          </div>
        )}

        {(loadState === "waiting" || loadState === "running") && (
          <div className="flex flex-col gap-3 rounded-xl border border-border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">
                {loadState === "waiting"
                  ? "Waiting for release comparison"
                  : "Comparing deployment changes"}
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                {loadState === "waiting"
                  ? "The release comparison step has not been created yet."
                  : "The backend is generating the comparison report."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              className="text-sm font-medium text-primary hover:underline"
            >
              Refresh
            </button>
          </div>
        )}

        {(loadState === "failed" || loadState === "error") && (
          <div className="flex flex-col gap-3 rounded-xl border border-border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">
                {loadState === "failed"
                  ? "Release comparison failed"
                  : "Unable to load release comparison"}
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                {errorMessage ??
                  (typeof step?.error === "string"
                    ? step.error
                    : "The comparison report is currently unavailable.")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              className="text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {loadState === "timeout" && (
          <div className="flex flex-col gap-3 rounded-xl border border-border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">
                Release comparison is taking longer than expected
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                The report has not become available yet. You can try loading it
                again.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              className="text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {report && loadState === "ready" && (
          <>
            <ReleaseChangesHeader
              report={report}
              onBack={() => router.push(`/deployments/${deploymentId}`)}
            />

            <ComparisonNotice
              isNoBaseline={isNoBaseline}
              isPartial={isPartial}
            />

            {!isNoBaseline && (
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="min-w-0 space-y-5">
                  <SourceFilesSection
                    sourceFiles={report.source_files}
                    manifestVersion={report.manifest_version}
                  />

                  <DependenciesSection dependencies={report.dependencies} />

                  <BuildOutputSection artifacts={report.artifacts} />
                </div>

                <ComparisonSidebar
                  report={report}
                  reportStatus={reportStatus}
                  comparedAt={step?.finished_at ?? null}
                />
              </div>
            )}

            {isNoBaseline && (
              <NoBaselineView
                report={report}
                comparedAt={step?.finished_at ?? null}
              />
            )}
          </>
        )}
      </section>
    </AppLayout>
  );
}
