"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";

import { PreflightHeader } from "@/components/deployments/pre-flight/pre-flight-header";
import { PreflightReport } from "@/components/deployments/pre-flight/pre-flight-report";
import { PreflightReportDetails } from "@/components/deployments/pre-flight/pre-flight-report-details";
import { PreflightStatusBanner } from "@/components/deployments/pre-flight/pre-flight-status-banner";

import type {
  PreflightReportData,
  PreflightStatus,
} from "@/components/deployments/pre-flight/pre-flight-types";

const initialReport: PreflightReportData = {
  status: "ready",

  workload: "storefront",
  environment: "Production",
  source: "bnd_0051 · e41b9d2",
  configRevision: "4",
  options: "Target Auto · Astro · dist",

  configuration: {
    framework: "Astro",
    packageManager: "pnpm",
    target: "Static site",
    projectRoot: "apps/storefront",
    outputDirectory: "dist",
  },

  checks: [
    {
      id: "project-root",
      title: "Project root found",
      description: "apps/storefront exists in bnd_0051.",
      status: "passed",
      whatWeFound:
        "The directory apps/storefront was found in the selected bundle.",
      whyItMatters:
        "The project root determines where configuration and build files are resolved.",
      technicalDetails: "project_root: apps/storefront",
    },
    {
      id: "package-json",
      title: "package.json is valid",
      description: "package.json at the project root parsed without errors.",
      status: "passed",
      whatWeFound: "The package.json file was parsed successfully.",
      whyItMatters:
        "Nixora needs the package configuration to identify the project setup.",
      technicalDetails: "package_json: valid",
    },
    {
      id: "lockfile",
      title: "Supported lockfile found",
      description: "pnpm-lock.yaml is present.",
      status: "passed",
      whatWeFound: "A pnpm-lock.yaml file was found.",
      whyItMatters:
        "A supported lockfile helps ensure reproducible dependency installation.",
      technicalDetails: "lockfile: pnpm-lock.yaml",
    },
    {
      id: "build-script",
      title: "Build script defined",
      description: 'package.json has a "build" script.',
      status: "passed",
      whatWeFound: 'The package.json contains a "build" script.',
      whyItMatters: "The deployment needs a build command to produce the site.",
      technicalDetails: "build_script: defined",
    },
    {
      id: "framework",
      title: "Framework detected: Astro",
      description: "astro is a dependency and astro.config.mjs exists.",
      status: "passed",
      whatWeFound: "Astro dependency and configuration were detected.",
      whyItMatters:
        "Framework detection helps determine the correct build configuration.",
      technicalDetails: "framework: astro",
    },
    {
      id: "target",
      title: "Target is compatible",
      description:
        "Astro static output matches the workload’s Static site runtime.",
      status: "passed",
      whatWeFound: "The detected static output matches the selected workload.",
      whyItMatters: "An incompatible runtime target can prevent deployment.",
      technicalDetails: "target: static",
    },
    {
      id: "output-directory",
      title: "Output directory follows convention",
      description: "Astro builds to dist; this deployment uses dist.",
      status: "passed",
      whatWeFound: "The configured output directory is dist.",
      whyItMatters:
        "Nixora needs to know where the generated static files are located.",
      technicalDetails: "output_directory: dist",
    },

    {
      id: "ssr-worker",
      title: "SSR Worker config",
      description: "Not needed for a static target.",
      status: "skipped",
      whatWeFound: "SSR Worker configuration was not required.",
      whyItMatters: "This check only applies to SSR deployments.",
      technicalDetails: "check: ssr_worker · status: skipped",
    },
  ],

  details: {
    reportId: "pf_0042",
    ruleset: "2026.11.1",
    sourceFingerprint: "bundle:e41b9d2",
    schema: "1",
    checkedAt: "09:24 UTC",
  },
};

const warningCheck = {
  id: "multiple-lockfiles",
  title: "More than one lockfile",
  description: "",
  status: "warning" as const,
  whatWeFound: "Found pnpm-lock.yaml and package-lock.json in apps/storefront.",
  whyItMatters:
    "Install uses one package manager, so dependencies may resolve differently from your local setup.",
  suggestedFix:
    "Keep the lockfile for the package manager you use (pnpm) and remove the other. Then upload a new bundle.",
  technicalDetails:
    "code: multiple_lockfiles · status: warning · severity: warning\nevidence: pnpm-lock.yaml · package-lock.json\nruleset: 2026.11.1",
};

const blockingCheck = {
  id: "build-script",
  title: "Build script missing",
  description: "",
  status: "blocking" as const,
  whatWeFound: 'package.json has no "build" script.',
  whyItMatters:
    "Nixora runs your build script to produce the site, so the build can’t start without it.",
  suggestedFix:
    'Add a "build" script to package.json (for Astro: "astro build"), upload a new bundle and run pre-flight again.',
  technicalDetails:
    "code: build_script · status: failed · severity: blocking\nevidence: scripts: dev, preview\nruleset: 2026.11.1",
};

const skippedCheck = {
  id: "ssr-worker",
  title: "SSR Worker config",
  description: "Not needed for a static target.",
  status: "skipped" as const,
  whatWeFound: "SSR Worker configuration was not required.",
  whyItMatters: "This check only applies to SSR deployments.",
  technicalDetails: "check: ssr_worker · status: skipped",
};

function getPreviewReport(status: PreflightStatus): PreflightReportData {
  if (status === "running") {
    return { ...initialReport, status: "running" };
  }

  if (status === "warnings") {
    return {
      ...initialReport,
      status: "warnings",
      checks: [
        warningCheck,
        ...initialReport.checks.filter((check) => check.id !== "lockfile"),
      ],
    };
  }

  if (status === "blocking") {
    return {
      ...initialReport,
      status: "blocking",
      checks: [
        blockingCheck,
        ...initialReport.checks.filter((check) => check.id !== "build-script"),
      ],
    };
  }

  if (status === "stale") {
    return {
      ...initialReport,
      status: "stale",
      checks: [
        warningCheck,
        ...initialReport.checks.filter((check) => check.id !== "lockfile"),
      ],
    };
  }

  if (status === "expired") {
    return {
      ...initialReport,
      status: "expired",
      checks: [
        warningCheck,
        ...initialReport.checks.filter((check) => check.id !== "lockfile"),
      ],
      details: {
        ...initialReport.details,
        checkedAt: "08:41 UTC · expired",
      },
    };
  }

  if (status === "failed") {
    return {
      ...initialReport,
      status: "failed",
      checks: [],
      details: {
        ...initialReport.details,
        reportId: "pf_0042",
        checkedAt: "09:25 UTC · run failed",
      },
    };
  }

  return initialReport;
}

export default function PreflightPage() {
  const router = useRouter();

  const [previewState, setPreviewState] = useState<PreflightStatus>("ready");
  const [report, setReport] = useState<PreflightReportData>(initialReport);

  const handleRefresh = () => {
    setPreviewState("ready");
    setReport(initialReport);
  };

  const handlePreviewStateChange = (status: PreflightStatus) => {
    setPreviewState(status);
    setReport(getPreviewReport(status));
  };

  const handleCreateDeployment = () => {
    if (report.status !== "ready" && report.status !== "warnings") {
      return;
    }
  };

  const handleChangeSource = () => {
    router.push("/deployments/new");
  };

  const handleCancel = () => {
    router.push("/deployments");
  };

  return (
    <AppLayout>
      <main className="mx-auto w-full max-w-360 px-4 py-6 sm:px-6 lg:px-8">
        <PreflightHeader
          status={report.status}
          previewState={previewState}
          onPreviewStateChange={handlePreviewStateChange}
        />

        {/* Full-width status banner */}
        <div className="mb-5">
          <PreflightStatusBanner
            status={report.status}
            onRefresh={handleRefresh}
            onChangeSource={handleChangeSource}
            onCancel={handleCancel}
          />
        </div>

        {/* Two-column report layout */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_348px] lg:gap-5">
          {report.status === "failed" ? (
            <div className="flex min-h-29.5 flex-col items-center justify-center rounded-lg border border-border px-4 py-7 text-center">
              <LoaderCircle className="mb-3 size-5 animate-spin text-muted-foreground" />
              <p className="text-[13px] font-semibold text-foreground">
                No report was produced
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                No checks ran because the source couldn’t be read.
              </p>
            </div>
          ) : (
            <PreflightReport report={report} />
          )}

          <PreflightReportDetails
            report={report}
            onCreateDeployment={handleCreateDeployment}
            onChangeSource={handleChangeSource}
            onCancel={handleCancel}
            onRefresh={handleRefresh}
          />
        </div>
      </main>
    </AppLayout>
  );
}
