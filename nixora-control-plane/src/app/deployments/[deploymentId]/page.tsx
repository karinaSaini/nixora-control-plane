"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { AppLayout } from "@/components/layout/app-layout";

import { DeploymentHeader } from "@/components/deployments/detail/deployment-header";
import { DeploymentStatusBanner } from "@/components/deployments/detail/deployment-status-banner";
import { DeploymentCancelDialog } from "@/components/deployments/detail/deployment-cancel-dialog";
import {
  DeploymentDetailTabs,
  type DeploymentTab,
} from "@/components/deployments/detail/deployment-detail-tabs";
import { DeploymentSiteUrl } from "@/components/deployments/detail/deployment-site-url";
import { DeploymentSnapshot } from "@/components/deployments/detail/deployment-snapshot";
import { DeploymentWorkflow } from "@/components/deployments/detail/deployment-workflow";
import {
  DeploymentSecurityChecks,
  type SecurityCheckStatus,
} from "@/components/deployments/detail/deployment-security-checks";
import { DeploymentReleaseChanges } from "@/components/deployments/detail/deployment-release-changes";
import {
  DeploymentFailurePanel,
  type DeploymentFailure,
} from "@/components/deployments/detail/deployment-failure-panel";

type DeploymentStatus =
  | "awaiting_approval"
  | "queued"
  | "analyzing"
  | "planning"
  | "building"
  | "scanning"
  | "deploying"
  | "verifying"
  | "success"
  | "failed"
  | "cancelled";

const statusOptions = [
  { label: "Awaiting approval", value: "awaiting_approval" },
  { label: "Queued", value: "queued" },
  { label: "Analyzing", value: "analyzing" },
  { label: "Planning", value: "planning" },
  { label: "Building", value: "building" },
  { label: "Scanning", value: "scanning" },
  { label: "Deploying", value: "deploying" },
  { label: "Verifying", value: "verifying" },
  { label: "Successful", value: "success" },
  { label: "Failed", value: "failed" },
  { label: "Cancelled", value: "cancelled" },
];

const failureScenarios: Record<string, DeploymentFailure> = {
  source: {
    code: "GITHUB_SOURCE_FETCH_FAILED",
    title: "Couldn’t fetch the source from GitHub",
    message:
      "Nixora was unable to retrieve the source code from the connected GitHub repository.",
    severity: "warning",
    actor: "Analyzer",
    attempt: 1,
    timestamp: "Nov 2, 09:32 UTC",
    failedStage: "analyze",
    errorDetails:
      "The source fetch operation failed. Nixora could not access the selected GitHub repository to continue deployment.",
    likelyCauses: [
      "The GitHub repository may be inaccessible or the connection may no longer be valid.",
    ],
    suggestedFixes: [
      "Check that the GitHub repository is accessible and that the connected account has the required permissions.",
      "Reconnect GitHub or verify the selected repository and branch, then create a new deployment.",
    ],
    note: "This deployment cannot be retried. Resolve the source access issue and create a new deployment.",
    supportDetails: {
      requestId: "req_8f21c0",
      traceId: "trc_51a9e2",
      categorySeverity: "build · error",
      catalog: "deployment-advice-v1 · schema 1",
      support:
        "If the error isn’t in your project, contact support with the request ID.",
    },
  },

  build: {
    code: "FRONTEND_BUILD_FAILED",
    title: "The build script failed",
    message:
      "The application could not be built successfully. Review the build output and guidance below to identify the issue.",
    severity: "error",
    actor: "Builder",
    attempt: 1,
    timestamp: "Nov 2, 09:32 UTC",
    failedStage: "build",
    guidanceOnly: true,
    errorDetails:
      "The frontend build process exited with an error. The application could not proceed to the next deployment stage.",
    firstErrorFromLogs:
      "src/pages/index.astro:14:8\nCannot find module '../components/Hero.astro'",
    likelyCauses: [
      "A required dependency or package may be missing.",
      "The application may contain TypeScript, compilation, or configuration errors.",
      "The configured build command may not match the project setup.",
    ],
    suggestedFixes: [
      "Review the build logs and identify the first error reported by the build process.",
      "Install missing dependencies and verify the package versions in your project.",
      "Fix the reported compilation or configuration issue, then create a new deployment.",
    ],
    note: "The build did not complete, so the remaining deployment stages were not started.",
    guideUrl: "/docs/deployment-troubleshooting",
    supportDetails: {
      requestId: "req_8f21c0",
      traceId: "trc_51a9e2",
      categorySeverity: "build · error",
      catalog: "deployment-advice-v1 · schema 1",
      support:
        "If the error isn’t in your project, contact support with the request ID.",
    },
  },

  quota: {
    code: "CLOUDFLARE_DEPLOYMENT_QUOTA_EXCEEDED",
    title: "Something went wrong in this stage",
    message:
      "The deployment could not be completed during the Cloudflare deployment stage.",
    severity: "error",
    actor: "Cloudflare deployer",
    attempt: 1,
    timestamp: "Nov 2, 09:32 UTC",
    failedStage: "deploy",
    errorDetails:
      "Cloudflare rejected the deployment because the available deployment quota has been exceeded.",
    likelyCauses: [
      "The Cloudflare account may have reached its available deployment quota.",
    ],
    suggestedFixes: [
      "Review your Cloudflare account usage and deployment limits.",
      "Check your Cloudflare plan and confirm that deployment quota is available.",
      "Resolve the quota limitation, then create a new deployment.",
    ],
    note: "This deployment cannot be retried. Resolve the Cloudflare quota issue and create a new deployment.",
    supportDetails: {
      requestId: "req_8f21c0",
      traceId: "trc_51a9e2",
      categorySeverity: "build · error",
      catalog: "deployment-advice-v1 · schema 1",
      support:
        "If the error isn’t in your project, contact support with the request ID.",
    },
  },

  build_unavailable: {
    code: "FRONTEND_BUILD_UNAVAILABLE",
    title: "The build service was unavailable",
    message:
      "The isolated build service was temporarily unavailable while building this deployment.",
    severity: "warning",
    actor: "builder",
    attempt: 2,
    timestamp: "",
    failedStage: "build",
    guidanceOnly: true,
    errorDetails: "Isolated build service unavailable.",
    likelyCauses: ["A short service interruption"],
    suggestedFixes: [
      "Wait a few minutes — Nixora may resume this work on its own.",
      "If the deployment stays failed, create a new deployment from the same source.",
    ],
    note: "There’s no retry for a deployment. Nixora may resume it; otherwise create a new one.",
    supportDetails: {
      requestId: "req_8f21c0",
      traceId: "trc_51a9e2",
      categorySeverity: "build · error",
      catalog: "deployment-advice-v1 · schema 1",
      support:
        "If the error isn’t in your project, contact support with the request ID.",
    },
  },
};

const failureScenarioOptions = [
  { label: "GitHub source fetch failed", value: "source" },
  { label: "Frontend build failed", value: "build" },
  { label: "Cloudflare quota exceeded", value: "quota" },
  { label: "Build service unavailable", value: "build_unavailable" },
];

const securityStatusOptions = [
  { label: "Queued", value: "queued" },
  { label: "Running", value: "running" },
  { label: "Passed", value: "passed" },
  { label: "Warnings", value: "warnings" },
  { label: "Blocked", value: "blocked" },
  { label: "Unavailable", value: "unavailable" },
  { label: "Skipped", value: "skipped" },
  { label: "Report-only warning", value: "report_only" },
];

export default function DeploymentDetailPage() {
  const params = useParams<{ deploymentId: string }>();
  const router = useRouter();
  const deploymentId = params.deploymentId;

  const [status, setStatus] = useState<DeploymentStatus>("awaiting_approval");

  const [securityStatus, setSecurityStatus] =
    useState<SecurityCheckStatus>("queued");

  const [failureScenario, setFailureScenario] = useState("source");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DeploymentTab>("overview");

  const deployment = {
    workloadName: "storefront",
    environment: "Production",
    sourceType: "bundle" as const,
    sourceName: "storefront-2026-11-02.zip",
    sourceReference: "bnd_0051",
    target: "Detecting",
    configRevision: "4",
    requestedBy: "Alex Lee",
    requestedAt: "Nov 2, 09:28 UTC",
    siteUrl: undefined as string | undefined,
  };

  const failure = failureScenarios[failureScenario];

  const showSecurityChecks =
    ["queued", "scanning", "deploying", "verifying", "success"].includes(
      status,
    ) ||
    (status === "failed" &&
      (failureScenario === "quota" ||
        securityStatus === "blocked" ||
        securityStatus === "unavailable"));

  const showSecurityStateControl = showSecurityChecks || status === "failed";

  const showReleaseChanges = status === "success";

  const handleDeploymentStatusChange = (nextStatus: DeploymentStatus) => {
    setStatus(nextStatus);

    if (nextStatus === "queued") {
      setSecurityStatus("queued");
    } else if (["scanning", "deploying", "verifying"].includes(nextStatus)) {
      setSecurityStatus("running");
    } else if (nextStatus === "success") {
      setSecurityStatus("passed");
    }

    if (nextStatus === "failed" || nextStatus === "cancelled") {
      setActiveTab("overview");
    }
  };

  const handleCancelDeployment = () => {
    handleDeploymentStatusChange("cancelled");
    setCancelOpen(false);
  };

  const handleCreateDeployment = () => {
    router.push("/deployments/new");
  };

  return (
    <AppLayout>
      <section className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* Preview controls */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              Deployment state
            </span>

            <select
              value={status}
              onChange={(event) =>
                handleDeploymentStatusChange(
                  event.target.value as DeploymentStatus,
                )
              }
              className="h-9 rounded-lg border border-border bg-card px-3 text-xs text-foreground"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {status === "failed" && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Failure scenario
              </span>

              <select
                value={failureScenario}
                onChange={(event) => setFailureScenario(event.target.value)}
                className="h-9 rounded-lg border border-border bg-card px-3 text-xs text-foreground"
              >
                {failureScenarioOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showSecurityStateControl && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Security state
              </span>

              <select
                value={securityStatus}
                onChange={(event) =>
                  setSecurityStatus(event.target.value as SecurityCheckStatus)
                }
                className="h-9 rounded-lg border border-border bg-card px-3 text-xs text-foreground"
              >
                {securityStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Deployment header */}
        <DeploymentHeader
          deploymentId={deploymentId}
          workloadName={deployment.workloadName}
          environment={deployment.environment}
          status={status}
          requestedBy={deployment.requestedBy}
          sourceType={deployment.sourceType}
          sourceRevision="e41b9d2"
          target={deployment.target}
          liveUpdatedAt="09:32:44 UTC"
          onReviewApproval={() =>
            router.push(`/deployments/${deploymentId}/approval`)
          }
          onCancelDeployment={() => setCancelOpen(true)}
        />

        {/* Status banner / failure panel */}
        {status === "failed" &&
        (securityStatus === "blocked" || securityStatus === "unavailable") ? (
          <DeploymentStatusBanner
            status={status}
            securityStatus={securityStatus}
          />
        ) : status === "failed" ? (
          <DeploymentFailurePanel
            failure={failure}
            onViewLogs={() => setActiveTab("logs")}
            onCreateDeployment={handleCreateDeployment}
          />
        ) : (
          <DeploymentStatusBanner
            status={status}
            onReviewApproval={() =>
              router.push(`/deployments/${deploymentId}/approval`)
            }
            onCreateDeployment={handleCreateDeployment}
          />
        )}

        {/* Detail tabs */}
        <DeploymentDetailTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(340px,1fr)]">
            <div className="min-w-0 space-y-5">
              <DeploymentWorkflow
                status={status}
                failedStage={
                  status === "failed" ? failure.failedStage : undefined
                }
              />

              {showSecurityChecks && (
                <DeploymentSecurityChecks
                  status={securityStatus}
                  isDeploymentFailed={status === "failed"}
                />
              )}
            </div>

            <div className="space-y-5">
              <DeploymentSiteUrl url={deployment.siteUrl} status={status} />

              <DeploymentSnapshot
                workloadName={deployment.workloadName}
                sourceType={deployment.sourceType}
                sourceName={deployment.sourceName}
                sourceReference={deployment.sourceReference}
                target={deployment.target}
                environment={deployment.environment}
                configRevision={deployment.configRevision}
                requestedBy={deployment.requestedBy}
                requestedAt={deployment.requestedAt}
                providerProduct="Cloudflare · product after planning"
                planVersion="Created during planning"
                sourcePath="root apps/storefront"
              />

              {showReleaseChanges && (
                <DeploymentReleaseChanges
                  comparisonStatus="compared"
                  onViewChanges={() =>
                    router.push(`/deployments/${deploymentId}/release-changes`)
                  }
                />
              )}
            </div>
          </div>
        )}

        {/* Other tabs */}
        {activeTab !== "overview" && (
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="text-sm font-medium text-foreground">
              {activeTab === "events"
                ? "Deployment events"
                : activeTab === "logs"
                  ? "Deployment logs"
                  : "Deployment steps"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              This view will be connected to deployment data next.
            </p>
          </div>
        )}

        {/* Cancel deployment dialog */}
        <DeploymentCancelDialog
          open={cancelOpen}
          onOpenChange={setCancelOpen}
          deploymentId={deploymentId}
          workloadName={deployment.workloadName}
          environment={deployment.environment}
          onConfirm={handleCancelDeployment}
        />
      </section>
    </AppLayout>
  );
}
