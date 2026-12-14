"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { AppLayout } from "@/components/layout/app-layout";

import { DeploymentHeader } from "@/components/deployments/detail/deployment-header";
import { DeploymentStatusBanner } from "@/components/deployments/detail/deployment-status-banner";
import {
  DeploymentDetailTabs,
  type DeploymentTab,
} from "@/components/deployments/detail/deployment-detail-tabs";
import { DeploymentSiteUrl } from "@/components/deployments/detail/deployment-site-url";
import { DeploymentSnapshot } from "@/components/deployments/detail/deployment-snapshot";
import { DeploymentWorkflow } from "@/components/deployments/detail/deployment-workflow";
import { DeploymentApprovalDialog } from "@/components/deployments/detail/deployment-approval-dialog";
import {
  DeploymentSecurityChecks,
  type SecurityCheckStatus,
} from "@/components/deployments/detail/deployment-security-checks";
import { DeploymentReleaseChanges } from "@/components/deployments/detail/deployment-release-changes";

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
  | "failed";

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

  const [approvalOpen, setApprovalOpen] = useState(false);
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

  const showSecurityChecks = [
    "queued",
    "scanning",
    "deploying",
    "verifying",
    "success",
  ].includes(status);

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
  };

  const handleApprove = () => {
    handleDeploymentStatusChange("queued");
    setApprovalOpen(false);
  };

  const handleReject = (reason: string) => {
    console.log("Rejection reason:", reason);
    setStatus("failed");
    setApprovalOpen(false);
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

          {showSecurityChecks && (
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
          onReviewApproval={() => setApprovalOpen(true)}
        />

        <DeploymentStatusBanner
          status={status}
          onReviewApproval={() => setApprovalOpen(true)}
        />

        <DeploymentDetailTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(340px,1fr)]">
            <div className="min-w-0 space-y-5">
              <DeploymentWorkflow status={status} />

              {showSecurityChecks && (
                <DeploymentSecurityChecks status={securityStatus} />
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

        <DeploymentApprovalDialog
          open={approvalOpen}
          onOpenChange={setApprovalOpen}
          workloadName={deployment.workloadName}
          environment={deployment.environment}
          sourceName={deployment.sourceName}
          sourceReference={deployment.sourceReference}
          sourceType={deployment.sourceType}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      </section>
    </AppLayout>
  );
}
