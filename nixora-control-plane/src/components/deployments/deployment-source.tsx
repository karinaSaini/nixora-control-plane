"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Copy, ExternalLink, File, GitCommit, ShieldCheck } from "lucide-react";

export type SourceType = "bundle" | "github";

export type BundleSource = {
  id: string;
  fileName: string;
  rootDirectory: string;
  checksum: string;
  verified: boolean;
};

export type GitHubSource = {
  account: string;
  repository: string;
  commitMessage: string;
  committedAt: string;
  sha: string;
  branch: string;
  deploysTo: string;
  sourceReferenceId: string;
  fingerprint: string;
};

type DeploymentSourceProps = {
  sourceType: SourceType;
  onSourceTypeChange: (source: SourceType) => void;
  bundle: BundleSource;
  githubConnected: boolean;
  githubSource?: GitHubSource | null;
  onConnectGitHub?: () => void;
  onChangeCommit?: () => void;
};

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1.01 1.73 2.66 1.23 3.31.94.1-.73.4-1.23.72-1.51-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.16a10.8 10.8 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.62 1.55.23 2.7.12 2.98.72.79 1.15 1.8 1.15 3.03 0 4.33-2.64 5.28-5.15 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
    </svg>
  );
}

export function DeploymentSource({
  sourceType,
  onSourceTypeChange,
  bundle,
  githubConnected,
  githubSource,
  onConnectGitHub,
  onChangeCommit,
}: DeploymentSourceProps) {
  const [copied, setCopied] = useState(false);

  const handleCopySHA = async () => {
    if (!githubSource?.sha) return;

    try {
      await navigator.clipboard.writeText(githubSource.sha);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy commit SHA:", error);
    }
  };

  const selectedCard = "border-primary bg-muted";

  const normalCard = "border-border bg-card hover:border-ring";

  return (
    <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-none">
      <CardContent className="p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-[15px] font-semibold text-card-foreground">
            Source
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Choose exactly one immutable source.
          </p>
        </div>

        {/* Source selection */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label
            className={`block cursor-pointer rounded-lg border p-3.5 transition-colors sm:p-4 ${
              sourceType === "bundle" ? selectedCard : normalCard
            }`}
          >
            <div className="flex items-start gap-2.5">
              <input
                type="radio"
                name="deployment-source"
                value="bundle"
                checked={sourceType === "bundle"}
                onChange={() => onSourceTypeChange("bundle")}
                className="mt-0.5 size-3.5 shrink-0 accent-primary"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <File className="size-4 text-muted-foreground" />

                  <span className="text-[13px] font-medium text-card-foreground">
                    Verified bundle
                  </span>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Deploy an uploaded archive after verification.
                </p>
              </div>
            </div>
          </label>

          <label
            className={`block cursor-pointer rounded-lg border p-3.5 transition-colors sm:p-4 ${
              sourceType === "github" ? selectedCard : normalCard
            }`}
          >
            <div className="flex items-start gap-2.5">
              <input
                type="radio"
                name="deployment-source"
                value="github"
                checked={sourceType === "github"}
                onChange={() => onSourceTypeChange("github")}
                className="mt-0.5 size-3.5 shrink-0 accent-primary"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <GitHubIcon className="size-4 text-muted-foreground" />

                  <span className="text-[13px] font-medium text-card-foreground">
                    GitHub repository
                  </span>

                  {githubConnected && githubSource && (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                      Pinned
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Pin a commit from a connected repository.
                </p>
              </div>
            </div>
          </label>
        </div>

        {/* Verified bundle details */}
        {sourceType === "bundle" && (
          <div className="mt-3 rounded-lg border border-border bg-muted p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center gap-2">
              <File className="size-4 text-muted-foreground" />

              <span className="text-[13px] font-medium text-card-foreground">
                {bundle.id}
              </span>

              {bundle.verified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-(--status-success)/30 bg-(--status-success)/10 px-2 py-0.5 text-[10px] font-medium text-(--status-success)">
                  <ShieldCheck className="size-3" />
                  Verified
                </span>
              )}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {bundle.fileName} · root {bundle.rootDirectory}
            </p>

            <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-muted-foreground">
              SHA-256 {bundle.checksum}
            </p>
          </div>
        )}

        {/* GitHub disconnected */}
        {sourceType === "github" && !githubConnected && (
          <div className="mt-3 flex flex-col gap-4 rounded-lg border border-border bg-muted p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="flex min-w-0 items-start gap-3">
              <GitHubIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-card-foreground">
                  Connect GitHub to choose a repository
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  An organization owner or admin installs the Nixora GitHub App.
                  Your deployment draft is kept while you connect.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!onConnectGitHub}
              onClick={onConnectGitHub}
              className="btn-primary inline-flex h-10 shrink-0 items-center justify-center gap-2 px-4 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
            >
              Connect GitHub
              <ExternalLink className="size-3.5" />
            </button>
          </div>
        )}

        {/* GitHub connected and commit pinned */}
        {sourceType === "github" && githubConnected && githubSource && (
          <div className="mt-3 rounded-lg border border-border bg-card p-3.5 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitHubIcon className="size-4 text-muted-foreground" />

                <span className="text-[13px] font-semibold text-card-foreground">
                  GitHub source
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                <GitCommit className="size-3" />
                Pinned commit
              </span>
            </div>

            <div className="divide-y divide-border">
              <DetailRow label="GitHub account" value={githubSource.account} />

              <DetailRow label="Repository" value={githubSource.repository} />

              <DetailRow
                label="Commit"
                value={`${githubSource.commitMessage} · ${githubSource.committedAt}`}
              />

              <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] gap-3 py-3">
                <span className="text-[12px] text-muted-foreground">
                  Full SHA
                </span>

                <div className="flex min-w-0 items-start justify-between gap-2">
                  <span className="break-all font-mono text-[11px] leading-relaxed text-card-foreground">
                    {githubSource.sha}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopySHA}
                    aria-label={copied ? "SHA copied" : "Copy commit SHA"}
                    className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Copy className="size-3 cursor-pointer" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <DetailRow
                label="Branch"
                value={`${githubSource.branch} · used only to find this commit`}
              />

              <DetailRow label="Deploys to" value={githubSource.deploysTo} />

              <DetailRow
                label="Source reference"
                value={githubSource.sourceReferenceId}
                mono
              />

              <DetailRow
                label="Fingerprint"
                value={githubSource.fingerprint}
                mono
              />
            </div>

            <button
              type="button"
              disabled={!onChangeCommit}
              onClick={onChangeCommit}
              className="btn-surface mt-3 inline-flex h-8 items-center gap-2 px-3 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GitCommit className="size-3.5" />
              Change commit
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] gap-3 py-3">
      <span className="text-[12px] text-muted-foreground">{label}</span>

      <span
        className={`min-w-0 wrap-break-word text-[12px] text-card-foreground ${
          mono ? "font-mono text-[11px]" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}
