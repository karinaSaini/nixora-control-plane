"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Clock3 } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent } from "@/components/ui/card";

import {
  DeploymentWorkload,
  type WorkloadDetails,
} from "@/components/deployments/deployment-workload";
import { DeploymentServiceError } from "@/components/deployments/deployment-service-error";

import {
  DeploymentSource,
  type SourceType,
  type BundleSource,
  type GitHubSource,
} from "@/components/deployments/deployment-source";

import { DeploymentOptions } from "@/components/deployments/deployment-options";

export default function NewDeploymentPage() {
  const router = useRouter();

  // Temporary UI preview.
  // Replace with the actual API 503 error state during integration.
  const [isServiceUnavailable] = useState(true);

  // Selected workload data.
  // Replace this static preview data with the workload API response later.
  const workload: WorkloadDetails = {
    name: "storefront",
    environment: "Production",
    provider: "Cloudflare",
    runtime: "Static site",
    revision: "Revision 4",
  };

  // Available source data.
  // Replace with verified bundles returned by the backend.
  const bundle: BundleSource = {
    id: "bnd_0051",
    fileName: "storefront-2026-11-02.zip",
    rootDirectory: "apps/storefront",
    checksum: "e41b9d2...1f4a",
    verified: true,
  };

  // Deployment source selection.
  const [sourceType, setSourceType] = useState<SourceType>("bundle");

  // GitHub connection status.
  // Backend OAuth integration will provide this status later.
  const [githubConnected] = useState(true);

  const githubSource: GitHubSource | null = {
    account: "@meridian-labs",
    repository: "meridian-labs/storefront",
    commitMessage: "Fix hero image loading",
    committedAt: "Nov 2, 2026 · 09:12 UTC",
    sha: "3f9a1c2e8b7d4f60a1c95e2d7b3f08c4a6e19d27",
    branch: "main",
    deploysTo: "storefront · Production",
    sourceReferenceId: "src_0102",
    fingerprint: "github:784512309@3f9a1c2",
  };

  // Advanced option values.
  const [target, setTarget] = useState("auto");
  const [framework, setFramework] = useState("Vite");
  const [outputDirectory, setOutputDirectory] = useState("dist");

  const cardClass =
    "rounded-xl border border-border bg-card text-card-foreground shadow-none";

  const sourceReady =
    sourceType === "bundle"
      ? bundle.verified
      : githubConnected && Boolean(githubSource);

  const sourceIdentifier =
    sourceType === "bundle" ? "source_bundle_id" : "github_source_reference_id";

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="w-full">
          {/* Breadcrumb */}
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link
              href="/workloads"
              className="transition-colors hover:text-foreground"
            >
              Workloads
            </Link>

            <span>/</span>
            <span>{workload.name}</span>
            <span>/</span>

            <Link
              href="/deployments"
              className="transition-colors hover:text-foreground"
            >
              Deployments
            </Link>

            <span>/</span>
            <span className="font-medium text-foreground">New</span>
          </div>

          {/* Header */}
          <header className="mb-6">
            <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-[28px]">
              New deployment
            </h1>

            <p className="app-page-description mt-1.5 text-sm leading-relaxed">
              Deploy a verified bundle or a pinned GitHub commit to Cloudflare.
            </p>
          </header>

          {/* Service unavailable error */}
          {isServiceUnavailable && <DeploymentServiceError />}

          {/* Main layout */}
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_350px] lg:gap-5">
            {/* Left column */}
            <div className="min-w-0 space-y-4 sm:space-y-5">
              <DeploymentWorkload workload={workload} />

              <DeploymentSource
                sourceType={sourceType}
                onSourceTypeChange={setSourceType}
                bundle={bundle}
                githubConnected={githubConnected}
                githubSource={githubSource}
              />

              <DeploymentOptions
                target={target}
                onTargetChange={setTarget}
                framework={framework}
                onFrameworkChange={setFramework}
                outputDirectory={outputDirectory}
                onOutputDirectoryChange={setOutputDirectory}
              />

              {/* Production approval */}
              <Card className="rounded-xl border border-[#F5A524]/20 bg-[#FFF6E5] text-[#9A5B00] shadow-none dark:border-[#F5A524]/20 dark:bg-[#1F1607] dark:text-[#F5A524]">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Clock3 className="mt-0.5 size-4 shrink-0 text-[#9A5B00] dark:text-[#F5A524]" />

                    <div>
                      <p className="text-[13px] font-semibold text-[#9A5B00] dark:text-[#F5A524]">
                        Production deployments wait for approval
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        After you create it, an eligible admin other than you
                        must approve before analysis and build start.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!sourceReady) return;

                    router.push("/deployments/new/pre-flight");
                  }}
                  className="btn-primary flex h-10 cursor-pointer items-center justify-center px-4 py-2 text-sm font-medium"
                >
                  {isServiceUnavailable
                    ? "Run pre-flight checks"
                    : "Create deployment"}
                </button>

                <Link
                  href="/deployments"
                  className="cursor-pointer text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Cancel
                </Link>
              </div>
            </div>

            {/* Request Preview */}
            <Card className={`${cardClass} lg:sticky lg:top-6`}>
              <CardContent className="p-4 sm:p-5">
                <h2 className="text-[15px] font-semibold text-card-foreground">
                  Request
                </h2>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  POST /v1/deployments with an Idempotency-Key. A 202 response
                  opens the deployment detail in awaiting_approval.
                </p>

                <div className="mt-3 space-y-1 wrap-break-word rounded-lg border border-border bg-muted p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  <p>workload_id</p>
                  <p>{sourceReady ? sourceIdentifier : "source · pending"}</p>
                  <p>options.frontend.target</p>
                  <p>options.frontend.framework</p>
                  <p>options.frontend.output_directory</p>
                </div>

                {sourceType === "github" && (
                  <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                    Exactly one source is sent. source_bundle_id is omitted when
                    a GitHub reference is used.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
