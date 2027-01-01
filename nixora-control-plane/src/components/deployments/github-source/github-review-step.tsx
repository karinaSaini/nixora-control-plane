"use client";

import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import {
  GitCommit,
  Copy,
  Check,
  CheckCircle2,
  Lock,
  Globe,
  LoaderCircle,
  RefreshCw,
  Clock3,
  XCircle,
} from "lucide-react";

export type GitHubSourceReview = {
  account: string;
  repository: string;
  isPrivate: boolean;
  commitMessage: string;
  committedAt: string;
  sha: string;
  branch: string;
  workload: string;
  environment: string;
  sourceReferenceId?: string;
  fingerprint?: string;
};

export type GitHubReviewStatus =
  | "idle"
  | "adding"
  | "outcome-uncertain"
  | "commit-invalid"
  | "workload-archived"
  | "not-found"
  | "permission"
  | "cooldown";

type GitHubReviewStepProps = {
  source: GitHubSourceReview;
  onBack: () => void;
  onAddSource: () => void;
  added?: boolean;
  loading?: boolean;
  status?: GitHubReviewStatus;
  error?: string;
  onBackToDeployment: () => void;
  onChangeCommit?: () => void;
  onRefreshSources?: () => void;
  onChooseCommit?: () => void;
  onBackToWorkloads?: () => void;
  onRefresh?: () => void;
  onContinue?: () => void;
};

function GitHubIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.62 1.22 3.26.93.1-.72.39-1.22.71-1.5-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.42.11-2.96 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.54.23 2.68.12 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.61 5.24-5.1 5.52.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

export function GitHubReviewStep({
  source,
  onBack,
  onAddSource,
  added = false,
  loading = false,
  status = "idle",
  error = "",
  onBackToDeployment,
  onChangeCommit,
  onRefreshSources,
  onChooseCommit,
  onBackToWorkloads,
  onRefresh,
  onContinue,
}: GitHubReviewStepProps) {
  const [copied, setCopied] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(30);

  useEffect(() => {
    if (status !== "cooldown") return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCooldownSeconds(30);

    const interval = window.setInterval(() => {
      setCooldownSeconds((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(interval);
          return 0;
        }

        return seconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status]);

  const isCooldown = status === "cooldown" && cooldownSeconds > 0;
  const isAdding = loading || status === "adding";

  const copySHA = async () => {
    try {
      await navigator.clipboard.writeText(source.sha);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy commit SHA:", error);
    }
  };

  return (
    <div className="w-full min-w-0">
      {/* API error */}
      {error && !added && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Source status */}
      {added ? (
        <div
          data-onboarding="github-source-added-success"
          className="mb-5 rounded-xl border border-[#16794A] bg-[#EAF7EF] p-4 text-[#16794A] dark:border-[#45D483] dark:bg-[#0A1F14] dark:text-[#45D483] sm:mb-6 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">Source added</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Reference {source.sourceReferenceId} pins{" "}
                {source.sha.slice(0, 7)} to {source.workload}. Go back to finish
                your deployment.
              </p>
            </div>
          </div>
        </div>
      ) : status === "adding" || loading ? (
        <div className="mb-5 rounded-xl border border-border bg-card p-4 sm:mb-6 sm:p-5">
          <button
            type="button"
            disabled
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-muted px-4 text-[13px] font-medium text-muted-foreground"
          >
            <LoaderCircle className="size-4 animate-spin" />
            Adding...
          </button>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Validating the commit and saving the reference. Keep this page open.
          </p>
        </div>
      ) : status === "outcome-uncertain" ? (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#9A5B00] bg-[#FFF6E5] p-4 text-[#9A5B00] dark:border-[#F5A524] dark:bg-[#1F1607] dark:text-[#F5A524] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <Clock3 className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <p className="text-[14px] font-semibold">
                We couldn&apos;t confirm the source was added
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Refresh sources before trying again so you don&apos;t create a
                duplicate reference.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefreshSources}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 px-3 text-[13px] font-medium btn-surface"
          >
            <RefreshCw className="size-3.5" />
            Refresh sources
          </button>
        </div>
      ) : status === "commit-invalid" ? (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#C0262D] bg-[#FFECEC] p-4 text-[#C0262D] dark:border-[#FF6166] dark:bg-[#240D0E] dark:text-[#FF6166] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <XCircle className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">Select a valid commit</p>
              <p className="mt-1 text-xs text-muted-foreground">
                The commit couldn&apos;t be validated. Choose a commit again.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onChooseCommit}
            className="inline-flex h-9 shrink-0 items-center justify-center px-4 text-[13px] font-medium text-white btn-surface cursor-pointer"
          >
            Choose commit
          </button>
        </div>
      ) : status === "workload-archived" ? (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#EAEAEA] bg-[#F2F2F2] p-4 text-[#222222] dark:border-[#222222] dark:bg-[#1A1A1A] dark:text-[#222222] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <Lock className="size-5 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-foreground">
                {source.workload} is archived
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Choose an active workload to add a source.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackToWorkloads}
            className="inline-flex h-10 shrink-0 items-center justify-center px-4 text-[13px] font-medium btn-surface cursor-pointer"
          >
            Back to workloads
          </button>
        </div>
      ) : status === "not-found" ? (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#9A5B00] bg-[#FFF6E5] p-4 text-[#9A5B00] dark:border-[#F5A524] dark:bg-[#1F1607] dark:text-[#F5A524] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <Clock3 className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">
                Something you chose is no longer available
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Refresh the selection that changed and choose again.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 px-4 text-[13px] font-medium btn-surface cursor-pointer"
          >
            <RefreshCw className="size-3.5" />
            Refresh
          </button>
        </div>
      ) : status === "permission" ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-border bg-muted/70 p-4 sm:p-5">
          <Lock className="size-5 text-muted-foreground" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-foreground">
              You can&apos;t add sources
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Ask an admin or developer for source permissions.
            </p>
          </div>
        </div>
      ) : status === "cooldown" ? (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#9A5B00] bg-[#FFF6E5] p-4 text-[#9A5B00] dark:border-[#F5A524] dark:bg-[#1F1607] dark:text-[#F5A524] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <Clock3 className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">Too many requests</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Try again in {cooldownSeconds} seconds.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onContinue}
            disabled={isCooldown}
            className="inline-flex h-10 shrink-0 items-center justify-center px-4 text-[13px] font-medium btn-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue
          </button>
        </div>
      ) : (
        <div className="mb-5 rounded-xl border border-[#0062D1] bg-[#EAF3FF] p-4 text-[#0062D1] dark:border-[#52A8FF] dark:bg-[#0A1A2F] dark:text-[#52A8FF] sm:mb-6 sm:p-5">
          <div className="flex items-start gap-3">
            <GitCommit className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-medium">
                Adding pins this exact commit
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Nixora saves the full 40-character SHA for {source.workload}.
                Later pushes to {source.branch} can&apos;t change it.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Source details */}
      <div
        data-onboarding="github-deployment-review"
        className="overflow-hidden rounded-xl border border-border bg-card"
      >
        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <GitHubIcon className="size-4 shrink-0 text-black dark:text-white" />
            <h2 className="text-sm font-semibold text-card-foreground">
              GitHub source
            </h2>
          </div>

          <span className="inline-flex w-fit items-center gap-1 rounded-full border border-border bg-background/70 px-2 py-1 text-[10px] font-medium text-muted-foreground backdrop-blur-[2px]">
            <GitHubIcon className="size-3 text-neutral-500 dark:text-neutral-400" />
            Pinned commit
          </span>
        </div>

        <div className="divide-y divide-border px-4 sm:px-5">
          <DetailRow label="GitHub account" value={source.account} />

          <DetailRow
            label="Repository"
            value={source.repository}
            mono
            trailing={
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
                {source.isPrivate ? (
                  <>
                    <Lock className="size-3" />
                    Private
                  </>
                ) : (
                  <>
                    <Globe className="size-3" />
                    Public
                  </>
                )}
              </span>
            }
          />

          <DetailRow
            label="Commit"
            value={source.commitMessage}
            description={source.committedAt}
          />

          <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] sm:gap-4">
            <span className="text-xs text-muted-foreground">Full SHA</span>
            <div className="flex min-w-0 items-start justify-between gap-3">
              <span className="min-w-0 break-all font-mono text-[11px] leading-relaxed text-card-foreground">
                {source.sha}
              </span>
              <button
                type="button"
                onClick={copySHA}
                aria-label="Copy full commit SHA"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {copied ? (
                  <Check className="size-3" />
                ) : (
                  <Copy className="size-3" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <DetailRow
            label="Branch"
            value={source.branch}
            description="Used only to find this commit"
          />

          <DetailRow
            label="Deploys to"
            value={source.workload}
            description={source.environment}
          />

          <DetailRow
            label="Source reference"
            value={
              source.sourceReferenceId || "Created when you add this source"
            }
            mono
          />

          {added && source.fingerprint && (
            <DetailRow label="Fingerprint" value={source.fingerprint} mono />
          )}
        </div>
      </div>

      {/* Navigation */}
      <div
        data-onboarding="github-review-navigation"
        className="mt-5 flex flex-row flex-wrap items-center justify-center gap-3 sm:mt-6 sm:justify-end"
      >
        {added ? (
          <>
            <button
              type="button"
              data-onboarding="github-source-added-change-commit"
              onClick={onChangeCommit}
              className="inline-flex h-10 cursor-pointer items-center justify-center px-4 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Choose another commit
            </button>
            <button
              type="button"
              data-onboarding="github-source-added-back-to-deployment"
              onClick={onBackToDeployment}
              className="btn-primary inline-flex h-10 cursor-pointer items-center justify-center px-5 text-[13px] font-medium"
            >
              Back to deployment
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 cursor-pointer items-center justify-center px-4 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Back
            </button>
            <button
              type="button"
              data-onboarding="github-review-add-source"
              onClick={onAddSource}
              disabled={isAdding || status !== "idle"}
              className="btn-primary inline-flex h-10 cursor-pointer items-center justify-center px-5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAdding ? (
                <>
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                  Adding source...
                </>
              ) : (
                "Add source"
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
  description,
  trailing,
}: {
  label: string;
  value: string;
  mono?: boolean;
  description?: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] sm:items-start sm:gap-4">
      <span className="text-xs text-muted-foreground">{label}</span>

      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`wrap-break-word text-xs leading-relaxed text-card-foreground ${
              mono ? "font-mono" : ""
            }`}
          >
            {value}
          </p>
          {description && (
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {trailing}
      </div>
    </div>
  );
}
