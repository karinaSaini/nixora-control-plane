"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { AppLayout } from "@/components/layout/app-layout";
import { ReleaseChangesHeader } from "@/components/deployments/release-changes/release-changes-header";
import { ComparisonNotice } from "@/components/deployments/release-changes/comparison-notice";
import { SourceFilesSection } from "@/components/deployments/release-changes/source-files-section";
import { DependenciesSection } from "@/components/deployments/release-changes/dependencies-section";
import { BuildOutputSection } from "@/components/deployments/release-changes/build-output-section";
import { ComparisonSidebar } from "@/components/deployments/release-changes/comparison-sidebar";
import { NoBaselineView } from "@/components/deployments/release-changes/no-baseline-view";

type ComparisonState =
  | "compared"
  | "partial_artifact"
  | "partial_lockfile"
  | "partial_source_manifest"
  | "lists_truncated"
  | "no_baseline";

export default function ReleaseChangesPage() {
  const params = useParams<{ deploymentId: string }>();
  const router = useRouter();

  const deploymentId = params.deploymentId;
  const baselineId = "dpl_0181";

  const [comparisonState, setComparisonState] =
    useState<ComparisonState>("compared");

  const isPartialArtifact = comparisonState === "partial_artifact";
  const isPartialLockfile = comparisonState === "partial_lockfile";
  const isPartialSourceManifest = comparisonState === "partial_source_manifest";
  const isListsTruncated = comparisonState === "lists_truncated";
  const isNoBaseline = comparisonState === "no_baseline";

  const isPartial =
    isPartialArtifact || isPartialLockfile || isPartialSourceManifest;

  const reportStatus = isNoBaseline
    ? "no_baseline"
    : isPartialArtifact
      ? "partial · artifacts comparison unavailable"
      : isPartialLockfile
        ? "partial · lockfile comparison unavailable"
        : isPartialSourceManifest
          ? "partial · source comparison unavailable"
          : "ready";

  return (
    <AppLayout>
      <section className="mx-auto w-full max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* Preview State */}
        <div className="flex items-center justify-end gap-2">
          <span className="text-xs text-muted-foreground">Preview state</span>

          <select
            value={comparisonState}
            onChange={(event) =>
              setComparisonState(event.target.value as ComparisonState)
            }
            className="h-9 rounded-lg border border-border bg-card px-3 text-xs text-foreground"
          >
            <option value="compared">Compared</option>

            <option value="partial_artifact">
              Partial · Artifact unavailable
            </option>

            <option value="partial_lockfile">
              Partial · Lockfile unavailable
            </option>

            <option value="partial_source_manifest">
              Partial · Source manifest incomplete
            </option>

            <option value="lists_truncated">Lists truncated</option>

            <option value="no_baseline">No baseline · First deployment</option>
          </select>
        </div>

        {/* Page Header */}
        <ReleaseChangesHeader
          deploymentId={deploymentId}
          baselineId={baselineId}
          isNoBaseline={isNoBaseline}
          isPartial={isPartial}
          onBack={() => router.push(`/deployments/${deploymentId}`)}
        />

        {/* Read-only / Partial / No Baseline Notice */}
        <ComparisonNotice isNoBaseline={isNoBaseline} isPartial={isPartial} />

        {/* Normal Comparison Report */}
        {!isNoBaseline && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(280px,0.95fr)]">
            {/* Left Column */}
            <div className="min-w-0 space-y-5">
              <SourceFilesSection
                isPartialSourceManifest={isPartialSourceManifest}
                isListsTruncated={isListsTruncated}
              />

              <DependenciesSection isPartialLockfile={isPartialLockfile} />

              <BuildOutputSection
                isPartialArtifact={isPartialArtifact}
                baselineId={baselineId}
              />
            </div>

            {/* Right Column */}
            <aside className="min-w-0 lg:sticky lg:top-5">
              <ComparisonSidebar
                deploymentId={deploymentId}
                baselineId={baselineId}
                reportStatus={reportStatus}
              />
            </aside>
          </div>
        )}

        {/* No Baseline View */}
        {isNoBaseline && <NoBaselineView deploymentId={deploymentId} />}
      </section>
    </AppLayout>
  );
}
