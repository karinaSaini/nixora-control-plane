"use client";

import { useEffect, useRef, useState } from "react";
import {
  GitBranch,
  Copy,
  Check,
  Lock,
  Globe,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  GitCommit,
  ChevronDown,
} from "lucide-react";

export type GitHubBranch = {
  name: string;
  latestCommitSha: string;
};

export type GitHubCommit = {
  sha: string;
  message: string;
  committedAt: string;
  valid?: boolean;
};

type GitHubCommitStepProps = {
  repository: string;
  isPrivate: boolean;
  branches: GitHubBranch[];
  selectedBranch: string;
  onBranchChange: (branch: string) => void;
  commits: GitHubCommit[];
  selectedCommitSha: string;
  onCommitChange: (commit: GitHubCommit) => void;
  onChangeRepository: () => void;
  onBack: () => void;
  onContinue: () => void;
  loadingBranches?: boolean;
  loadingCommits?: boolean;
  error?: boolean;
  staleCommits?: boolean;
  onRetry?: () => void;
};

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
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

export function GitHubCommitStep({
  repository,
  isPrivate,
  branches,
  selectedBranch,
  onBranchChange,
  commits,
  selectedCommitSha,
  onCommitChange,
  onChangeRepository,
  onBack,
  onContinue,
  loadingBranches = false,
  loadingCommits = false,
  error = false,
  staleCommits = false,
  onRetry,
}: GitHubCommitStepProps) {
  const [copiedSha, setCopiedSha] = useState("");
  const [branchDropdownOpen, setBranchDropdownOpen] = useState(false);
  const branchDropdownRef = useRef<HTMLDivElement>(null);

  const selectedCommit = commits.find(
    (commit) => commit.sha === selectedCommitSha,
  );

  const currentBranch = branches.find(
    (branch) => branch.name === selectedBranch,
  );

  useEffect(() => {
    if (!branchDropdownOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        branchDropdownRef.current &&
        !branchDropdownRef.current.contains(event.target as Node)
      ) {
        setBranchDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setBranchDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [branchDropdownOpen]);

  const handleBranchSelect = (branch: GitHubBranch) => {
    onBranchChange(branch.name);
    setBranchDropdownOpen(false);
  };

  const copySHA = async (sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedSha(sha);
      window.setTimeout(() => setCopiedSha(""), 2000);
    } catch (error) {
      console.error("Failed to copy commit SHA:", error);
    }
  };

  return (
    <div className="w-full min-w-0">
      {/* Selected repository */}
      <div
        data-onboarding="github-selected-repository"
        className="mb-5 flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <GitHubIcon className="size-4 shrink-0 text-muted-foreground" />

          <span className="min-w-0 truncate font-mono text-[13px] text-card-foreground">
            {repository}
          </span>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
            {isPrivate ? (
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
        </div>

        <button
          type="button"
          onClick={onChangeRepository}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center text-left text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Change repository
        </button>
      </div>

      {/* Branch selection */}
      <div
        data-onboarding="github-deployment-branch"
        className="rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <div>
          <label className="block text-[13px] font-semibold text-card-foreground">
            Branch
          </label>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Select a branch to view its available commits.
          </p>
        </div>

        <div className="relative mt-4" ref={branchDropdownRef}>
          <button
            type="button"
            id="github-branch"
            aria-haspopup="listbox"
            aria-expanded={branchDropdownOpen}
            disabled={loadingBranches || branches.length === 0}
            onClick={() => setBranchDropdownOpen((open) => !open)}
            className="flex h-11 w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-md border border-input bg-background px-3 text-left outline-none transition-colors hover:bg-muted/30 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex min-w-0 items-center gap-3">
              <GitBranch
                className="size-3.75 shrink-0 text-muted-foreground"
                strokeWidth={1.8}
              />

              <span className="truncate font-mono text-[13px] text-foreground">
                {loadingBranches
                  ? "Fetching available branches..."
                  : selectedBranch || "Select a branch"}
              </span>
            </span>

            <span className="flex shrink-0 items-center gap-3">
              {loadingBranches ? (
                <span className="relative flex size-6 shrink-0 items-center justify-center">
                  <span className="absolute size-5 rounded-full border-2 border-[#7D57EF]/20" />
                  <LoaderCircle
                    className="relative size-5 animate-spin text-[#A78BFA]"
                    strokeWidth={2.5}
                  />
                </span>
              ) : (
                <>
                  {currentBranch && (
                    <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                      {currentBranch.latestCommitSha.slice(0, 7)}
                    </span>
                  )}

                  <ChevronDown
                    className={`size-4 text-muted-foreground transition-transform duration-200 ${
                      branchDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </>
              )}
            </span>
          </button>

          {branchDropdownOpen && branches.length > 0 && (
            <div
              role="listbox"
              aria-labelledby="github-branch"
              className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-lg border border-border bg-card p-2 shadow-lg space-y-2"
            >
              {branches.map((branch) => {
                const isSelected = selectedBranch === branch.name;

                return (
                  <button
                    key={branch.name}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleBranchSelect(branch)}
                    className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                      isSelected ? "bg-muted" : "hover:bg-muted/60"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <GitBranch
                        className="size-3.75 shrink-0 text-muted-foreground"
                        strokeWidth={1.8}
                      />
                      <span className="truncate font-mono text-[12px] text-card-foreground">
                        {branch.name}
                      </span>
                    </span>

                    <span className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {branch.latestCommitSha.slice(0, 7)}
                      </span>

                      {isSelected && (
                        <Check className="size-3.5 text-foreground" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Used only to find a commit. Deployments don&apos;t follow this branch.
        </p>
      </div>

      {/* Stale commits notice */}
      {staleCommits && (
        <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-500" />

              <div className="min-w-0">
                <p className="text-[13px] font-medium text-amber-500">
                  Commit list may be out of date
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Refresh to check for the latest commits on this branch.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRetry}
              className="btn-surface inline-flex h-9 w-full shrink-0 items-center justify-center gap-2 px-3 text-xs sm:w-auto"
            >
              <RefreshCw className="size-3.5" />
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* Commit selection */}
      {error ? (
        <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-500" />

              <div className="min-w-0">
                <p className="text-[13px] font-medium text-amber-500">
                  GitHub is temporarily unavailable
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Your choices are kept. Try again in a moment.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRetry}
              className="btn-surface inline-flex h-9 w-full shrink-0 items-center justify-center gap-2 px-3 text-xs sm:w-auto"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </button>
          </div>
        </div>
      ) : branches.length === 0 && !loadingBranches ? (
        <div className="mt-5 rounded-xl border border-border bg-card px-4 py-10 text-center sm:px-5">
          <GitBranch className="mx-auto mb-3 size-5 text-muted-foreground" />

          <p className="text-[13px] font-medium text-card-foreground">
            No branches found
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            This repository doesn&apos;t have any accessible branches.
          </p>
        </div>
      ) : (
        <div
          data-onboarding="github-deployment-commits"
          className="mt-5 overflow-hidden rounded-xl border border-border bg-card"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-card-foreground">
                Commits
              </h2>

              <p className="mt-1 truncate text-xs text-muted-foreground">
                On branch{" "}
                <span className="font-mono text-card-foreground">
                  {selectedBranch || "branch"}
                </span>
              </p>
            </div>

            <GitCommit className="size-4 shrink-0 text-muted-foreground" />
          </div>

          {loadingCommits ? (
            <div className="space-y-0 p-4 sm:p-5">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="flex gap-3 border-b border-border py-4 last:border-0"
                >
                  <div className="mt-1 size-4 shrink-0 animate-pulse rounded-full bg-muted" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                    <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted" />
                  </div>

                  <div className="h-5 w-14 shrink-0 animate-pulse rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : commits.length === 0 ? (
            <div className="px-4 py-10 text-center sm:px-5">
              <GitCommit className="mx-auto mb-3 size-5 text-muted-foreground" />

              <p className="text-[13px] font-medium text-card-foreground">
                No commits on this branch
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Choose another branch to view its commits.
              </p>
            </div>
          ) : (
            <div className="max-h-[min(50vh,32rem)] divide-y divide-border overflow-y-auto overscroll-contain">
              {commits.map((commit) => {
                const selected = selectedCommitSha === commit.sha;
                const valid = commit.valid !== false;

                return (
                  <label
                    key={commit.sha}
                    className={`flex min-w-0 cursor-pointer gap-3 px-4 py-4 transition-colors sm:px-5 ${
                      selected ? "bg-muted/70" : "hover:bg-muted/30"
                    } ${!valid ? "cursor-not-allowed opacity-60" : ""}`}
                  >
                    <input
                      type="radio"
                      name="github-commit"
                      checked={selected}
                      disabled={!valid}
                      onChange={() => onCommitChange(commit)}
                      className="mt-1 size-3.5 shrink-0 accent-primary"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="wrap-break-word text-[13px] font-medium leading-relaxed text-card-foreground">
                        {commit.message}
                      </p>

                      <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                        {commit.committedAt}
                      </p>

                      {!valid && (
                        <p className="mt-2 text-[11px] leading-relaxed text-red-400">
                          This commit couldn&apos;t be validated. Choose a
                          different commit.
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className="rounded border border-border bg-background px-1.5 py-1 font-mono text-[10px] text-muted-foreground">
                        {commit.sha.slice(0, 7)}
                      </span>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          void copySHA(commit.sha);
                        }}
                        className="inline-flex items-center gap-1 whitespace-nowrap text-[10px] text-muted-foreground transition-colors hover:text-foreground !cursor-pointer"
                        aria-label={`Copy full SHA for ${commit.message}`}
                      >
                        {copiedSha === commit.sha ? (
                          <Check className="size-3" />
                        ) : (
                          <Copy className="size-3" />
                        )}

                        {copiedSha === commit.sha ? "Copied" : "Copy SHA"}
                      </button>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <div
        data-onboarding="github-branch-commit-navigation"
        className="sticky bottom-0 z-20 mt-5 flex flex-row items-center justify-center gap-3 bg-background/95 px-2 py-3 backdrop-blur-sm sm:justify-end"
      >
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 cursor-pointer items-center justify-center px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Back
        </button>

        <button
          type="button"
          onClick={onContinue}
          disabled={
            !selectedCommit ||
            selectedCommit.valid === false ||
            loadingCommits ||
            loadingBranches ||
            error ||
            staleCommits
          }
          className="btn-primary inline-flex h-10 cursor-pointer items-center justify-center px-5 text-[13px] font-medium disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
