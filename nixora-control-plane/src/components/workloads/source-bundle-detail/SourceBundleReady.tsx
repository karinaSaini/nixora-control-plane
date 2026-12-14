"use client";

import { Check, LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface SourceBundleReadyProps {
  organizationName: string;
  workloadName: string;
  bundleId: string;
  environment?: string;
  archiveName: string;
  size: string;
  sha256: string;
  projectRoot: string;
  uploadedAt: string;
  onDeploy?: () => void;
  isDeploying?: boolean;
}

export default function SourceBundleReady({
  organizationName,
  workloadName,
  bundleId,
  environment = "Production",
  archiveName,
  size,
  sha256,
  projectRoot,
  uploadedAt,
  onDeploy,
  isDeploying = false,
}: SourceBundleReadyProps) {
  const details = [
    { label: "Bundle ID", value: bundleId },
    { label: "Archive", value: archiveName },
    { label: "Size", value: size },
    { label: "SHA-256", value: sha256 },
    { label: "Project root", value: projectRoot },
    { label: "Uploaded", value: uploadedAt },
  ];

  const verificationSteps = [
    "Workload",
    "Archive & root",
    "Review",
    "Upload",
    "Verify",
  ];

  return (
    <div className="w-full min-w-0 text-foreground">
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-360 flex-1 flex-col px-3 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pt-16">
        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-6 sm:mb-10 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">
                {organizationName}
              </span>

              <span className="rounded-md border border-border bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                {environment}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-card-foreground sm:text-3xl">
              Source bundle ready
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Verification succeeded. This immutable bundle can be deployed.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Verified
            </div>
          </div>

          <Button
            type="button"
            onClick={onDeploy}
            disabled={!onDeploy || isDeploying}
            className="w-full shrink-0 sm:w-auto btn-primary cursor-pointer h-11"
          >
            {isDeploying ? "Starting deployment..." : "Deploy this bundle"}
          </Button>
        </header>

        {/* Verification steps */}
        <section className="mb-7  pb-7 sm:mb-8">
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            {verificationSteps.map((step) => (
              <div key={step} className="flex items-center gap-2">
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-emerald-500 text-emerald-600 dark:text-emerald-400">
                  <Check className="size-2.5" strokeWidth={2.5} />
                </span>

                <span className="text-xs font-medium text-muted-foreground">
                  {step}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Bundle details */}
        <Card className="gap-0 overflow-hidden border-border bg-card py-0 ">
          <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
            <CardTitle className="text-sm font-semibold text-card-foreground">
              Bundle details
            </CardTitle>

            <p className="text-xs text-muted-foreground">
              Verified source archive information
            </p>
          </CardHeader>

          <CardContent className="px-5 py-0 sm:px-6">
            {details.map((item, index) => (
              <div
                key={item.label}
                className={`grid min-w-0 grid-cols-1 gap-2 py-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-5 ${
                  index !== details.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <span className="text-sm text-muted-foreground">
                  {item.label}
                </span>

                <span
                  className={`min-w-0 break-all text-sm text-card-foreground ${
                    item.label === "SHA-256"
                      ? "font-mono text-xs leading-6"
                      : ""
                  }`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Immutable source */}
        <Card className="mt-5 gap-0 border-border bg-card py-0 shadow-none">
          <CardContent className="flex gap-3 p-5 sm:p-6">
            <LockKeyhole className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-card-foreground">
                Immutable source
              </h2>

              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Deployments pin this checksum. Uploading a new archive creates a
                new bundle; it never changes this one.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
