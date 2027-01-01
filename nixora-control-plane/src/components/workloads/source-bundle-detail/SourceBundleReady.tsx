"use client";

import { CircleCheck, LockKeyhole, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface SourceBundleReadyProps {
  workloadId: string;
  bundleId: string;
  filename: string | null;
  sizeBytes: number | null;
  checksumSha256: string | null;
  projectRoot: string | null;
  status: string;
  retryable: boolean;
  failure: {
    code: string;
    message: string;
  } | null;
  createdAt: string | null;
  updatedAt: string | null;
  onDeploy?: () => void;
  isDeploying?: boolean;
}

const verificationSteps = [
  { id: 1, label: "Workload" },
  { id: 2, label: "Archive & root" },
  { id: 3, label: "Review" },
  { id: 4, label: "Upload" },
  { id: 5, label: "Verify" },
] as const;

function formatStatus(status: string) {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);

  const formattedTime = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);

  return `${formattedDate} · ${formattedTime} UTC`;
}

function formatFileSize(bytes: number | null) {
  if (bytes === null || !Number.isFinite(bytes) || bytes < 0) {
    return "—";
  }

  if (bytes < 1024) {
    return `${bytes} Bytes`;
  }

  const units = ["KB", "MB", "GB", "TB"];
  let size = bytes / 1024;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

export default function SourceBundleReady({
  workloadId,
  bundleId,
  filename,
  sizeBytes,
  checksumSha256,
  projectRoot,
  status,
  retryable,
  failure,
  createdAt,
  updatedAt,
  onDeploy,
  isDeploying = false,
}: SourceBundleReadyProps) {
  const isVerified = status === "verified";

  const details = [
    { label: "Bundle ID", value: bundleId },
    { label: "Workload ID", value: workloadId },
    { label: "Status", value: formatStatus(status) },
    { label: "Retryable", value: retryable ? "Yes" : "No" },
    { label: "Created", value: formatDate(createdAt) },
    { label: "Updated", value: formatDate(updatedAt) },
    { label: "Archive", value: filename || "—" },
    { label: "Size", value: formatFileSize(sizeBytes) },
    { label: "SHA-256", value: checksumSha256 || "—" },
    { label: "Project root", value: projectRoot || "—" },
  ];

  return (
    <div
      className="w-full min-w-0 text-foreground"
      data-onboarding-source-bundle-status={status}
    >
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-360 flex-1 flex-col px-3 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pt-16">
        {/* Header */}
        <header
          className="mb-8 flex flex-col justify-between gap-6 sm:mb-10 sm:flex-row sm:items-start"
          data-onboarding="source-bundle-header"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-card-foreground sm:text-3xl">
                {isVerified ? "Source bundle ready" : "Source bundle status"}
              </h1>

              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
                  isVerified
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : failure
                      ? "bg-destructive/10 text-destructive"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {isVerified ? (
                  <ShieldCheck className="size-3.5" strokeWidth={2.2} />
                ) : (
                  <span
                    className={`size-1.5 rounded-full ${
                      failure ? "bg-destructive" : "bg-muted-foreground"
                    }`}
                  />
                )}
                {formatStatus(status)}
              </div>
            </div>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {isVerified
                ? "Verification succeeded. This immutable bundle can be deployed."
                : "Here is the latest status returned by the source bundle service."}
            </p>
          </div>

          <Button
            type="button"
            onClick={onDeploy}
            data-onboarding="source-bundle-deploy"
            disabled={!isVerified || !onDeploy || isDeploying}
            className="h-11 w-full shrink-0 btn-primary cursor-pointer sm:w-auto"
          >
            {isDeploying ? "Starting deployment..." : "Deploy this bundle"}
          </Button>
        </header>

        {/* Verification steps */}
        {isVerified && (
          <section
            className="mb-7 w-full pb-7 sm:mb-8"
            data-onboarding="source-bundle-verification"
          >
            {/* Mobile step indicator */}
            <div className="sm:hidden">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Step 5 of 5
                </span>

                <span className="flex items-center gap-1 text-[10px] font-medium text-(--status-success)">
                  <CircleCheck className="size-3.5" />
                  Completed
                </span>
              </div>

              <p className="mt-1.5 text-sm font-semibold text-foreground">
                Verify
              </p>

              <div
                className="mt-3 flex h-1 w-full gap-1.5"
                role="progressbar"
                aria-label="Source bundle progress"
                aria-valuemin={1}
                aria-valuemax={5}
                aria-valuenow={5}
              >
                {verificationSteps.map((step) => (
                  <div
                    key={step.id}
                    className="h-full flex-1 rounded-full bg-(--status-success)"
                  />
                ))}
              </div>
            </div>

            {/* Desktop and tablet stepper */}
            <div className="hidden w-full max-w-2xl sm:block">
              <ol className="grid w-full grid-cols-[auto_minmax(12px,1fr)_auto_minmax(12px,1fr)_auto_minmax(12px,1fr)_auto_minmax(12px,1fr)_auto] items-center gap-x-2 sm:gap-x-3">
                {verificationSteps.map((step, index) => {
                  const stepPosition = [
                    "col-start-1",
                    "col-start-3",
                    "col-start-5",
                    "col-start-7",
                    "col-start-9",
                  ][index];

                  return (
                    <div key={step.id} className="contents">
                      <li
                        className={`flex min-w-0 items-center gap-1.5 sm:gap-2 ${stepPosition}`}
                      >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-(--status-success) bg-(--status-success) text-white">
                          <CircleCheck className="size-4" strokeWidth={2} />
                        </span>

                        <span className="whitespace-nowrap text-[11px] font-medium text-foreground sm:text-xs">
                          {step.label}
                        </span>
                      </li>

                      {index < verificationSteps.length - 1 && (
                        <div
                          className={`relative h-px w-full overflow-hidden bg-border ${
                            [
                              "col-start-2",
                              "col-start-4",
                              "col-start-6",
                              "col-start-8",
                            ][index]
                          }`}
                        >
                          <div className="absolute inset-0 w-full bg-(--status-success)" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </ol>
            </div>
          </section>
        )}

        {/* Failure information */}
        {failure && (
          <Card className="mb-5 gap-0 border-destructive/25 bg-destructive/5 py-0">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-destructive">
                {failure.code}
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {failure.message}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Bundle details */}
        <Card
          className="gap-0 overflow-hidden border-border bg-card py-0"
          data-onboarding="source-bundle-details"
        >
          <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
            <CardTitle className="text-sm font-semibold text-card-foreground">
              Bundle details
            </CardTitle>

            <p className="text-xs text-muted-foreground">
              Information returned by the source bundle API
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

                <span className="min-w-0 break-all text-sm text-card-foreground">
                  {item.value}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Immutable source */}
        {isVerified && (
          <Card
            className="mt-5 gap-0 border-border bg-card py-0 shadow-none"
            data-onboarding="source-bundle-immutable"
          >
            <CardContent className="flex gap-3 p-5 sm:p-6">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-card-foreground">
                  Immutable source
                </h2>

                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  This verified source bundle is stored as a fixed artifact.
                  Uploading a new archive creates a separate bundle.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
