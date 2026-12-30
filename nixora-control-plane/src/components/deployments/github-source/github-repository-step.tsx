"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Lock,
  Globe,
  RefreshCw,
  AlertCircle,
  Clock3,
  Check,
  ExternalLink,
} from "lucide-react";

export type GitHubRepository = {
  id: string;
  fullName: string;
  private: boolean;
  accessible?: boolean;
};

type GitHubRepositoryStepProps = {
  repositories: GitHubRepository[];
  selectedRepositoryId: string;
  onSelectRepository: (repository: GitHubRepository) => void;
  onBackToDeployment: () => void;
  onContinue: () => void;
  browseOnly?: boolean;
  loading?: boolean;
  error?: boolean;
  connectionUnavailable?: boolean;
  onRetry?: () => void;
  onReconnect?: () => void;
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

export function GitHubRepositoryStep({
  repositories,
  selectedRepositoryId,
  onSelectRepository,
  onBackToDeployment,
  onContinue,
  browseOnly = false,
  loading = false,
  error = false,
  connectionUnavailable = false,
  onRetry,
  onReconnect,
}: GitHubRepositoryStepProps) {
  const [search, setSearch] = useState("");

  const filteredRepositories = useMemo(
    () =>
      repositories.filter((repository) =>
        repository.fullName.toLowerCase().includes(search.toLowerCase()),
      ),
    [repositories, search],
  );

  const selectedRepository = repositories.find(
    (repository) => repository.id === selectedRepositoryId,
  );

  const unavailableRepository = repositories.some(
    (repository) => repository.accessible === false,
  );

  return (
    <div className="w-full min-w-0">
      <div
        data-onboarding="github-repositories-card"
        className="overflow-hidden rounded-xl border border-border bg-card"
      >
        <div className="px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-card-foreground">
            Repository
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {browseOnly
              ? "Browse repositories available to your connected GitHub account."
              : "Select the GitHub repository you want to deploy from."}
          </p>
        </div>

        {loading ? (
          <div className="space-y-0 p-4 sm:p-5">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 border-b border-border py-4 last:border-0"
              >
                <div className="size-4 shrink-0 animate-pulse rounded-full bg-muted" />
                <div className="size-4 shrink-0 animate-pulse rounded bg-muted" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                </div>

                <div className="h-6 w-16 shrink-0 animate-pulse rounded-full bg-muted" />
              </div>
            ))}
          </div>
        ) : connectionUnavailable ? (
          <div className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 rounded-lg border border-amber-500/70 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <GitHubIcon className="mt-0.5 size-4 shrink-0 text-amber-500" />

                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-amber-500">
                    GitHub connection unavailable
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    The connection may have been removed. Reconnect GitHub to
                    continue — your draft is kept.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onReconnect}
                className="btn-surface inline-flex h-9 w-full shrink-0 cursor-pointer items-center justify-center gap-2 px-3 text-xs sm:w-auto"
              >
                Reconnect GitHub
                <ExternalLink className="size-3.5" />
              </button>
            </div>
          </div>
        ) : error ? (
          <div className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 rounded-lg border border-amber-500/70 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-500" />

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
                className="btn-surface inline-flex h-9 w-full shrink-0 cursor-pointer items-center justify-center gap-2 px-3 text-xs sm:w-auto"
              >
                <RefreshCw className="size-3.5" />
                Retry
              </button>
            </div>
          </div>
        ) : (
          <>
            <div data-onboarding="github-repositories-selection">
              <div
                data-onboarding="github-repositories-search"
                className="border-b border-border p-4 sm:p-5"
              >
                <label
                  htmlFor="repository-search"
                  className="mb-2 block text-xs font-medium text-card-foreground"
                >
                  Search repositories
                </label>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    id="repository-search"
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search repositories..."
                    className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
                  />
                </div>
              </div>

              {filteredRepositories.length > 0 ? (
                <div
                  data-onboarding="github-repositories-list"
                  className="divide-y divide-border"
                >
                  {filteredRepositories.map((repository) => {
                    const selected = selectedRepositoryId === repository.id;
                    const inaccessible = repository.accessible === false;

                    return (
                      <button
                        key={repository.id}
                        type="button"
                        disabled={inaccessible}
                        aria-pressed={selected}
                        onClick={() => onSelectRepository(repository)}
                        className={`flex w-full min-w-0 cursor-pointer items-center gap-3 px-4 py-4 text-left transition-colors sm:px-5 ${
                          selected ? "bg-muted/70" : "hover:bg-muted/40"
                        } ${inaccessible ? "cursor-not-allowed opacity-50" : ""}`}
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? "border-foreground bg-foreground text-background"
                              : "border-muted-foreground/50 bg-background"
                          }`}
                        >
                          {selected && <Check className="size-2.5" />}
                        </span>

                        <GitHubIcon className="size-4 shrink-0 text-muted-foreground" />

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs text-muted-foreground">
                            {repository.fullName.split("/")[0]} /
                          </span>

                          <span className="mt-0.5 block wrap-break-word text-[13px] font-medium text-card-foreground">
                            {repository.fullName.split("/").slice(1).join("/")}
                          </span>

                          {inaccessible && (
                            <span className="mt-1 block text-[11px] leading-relaxed text-red-400">
                              No longer accessible — choose another repository.
                            </span>
                          )}
                        </span>

                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
                          {repository.private ? (
                            <>
                              <Lock className="size-3" />
                              <span>Private</span>
                            </>
                          ) : (
                            <>
                              <Globe className="size-3" />
                              <span>Public</span>
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : repositories.length === 0 ? (
                <div className="px-4 py-10 text-center sm:px-5">
                  <AlertCircle className="mx-auto mb-3 size-5 text-muted-foreground" />

                  <p className="text-[13px] font-medium text-card-foreground">
                    No repositories available
                  </p>

                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                    The installation doesn&apos;t include any repositories.
                    Change access on GitHub, then refresh.
                  </p>

                  <button
                    type="button"
                    onClick={onRetry}
                    className="btn-surface mt-4 inline-flex h-9 cursor-pointer items-center justify-center px-4 text-xs"
                  >
                    Refresh
                  </button>
                </div>
              ) : (
                <div className="px-4 py-10 text-center sm:px-5">
                  <Search className="mx-auto mb-3 size-5 text-muted-foreground" />

                  <p className="text-[13px] font-medium text-card-foreground">
                    No repositories match &ldquo;{search}&rdquo;
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Check the name or clear the search.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="btn-surface mt-4 inline-flex h-9 cursor-pointer items-center justify-center px-4 text-xs"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>

            {unavailableRepository && (
              <div className="border-t border-border bg-muted/20 px-4 py-3 sm:px-5">
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Some repositories may no longer be accessible. Choose an
                  available repository to continue.
                </p>
              </div>
            )}

            {!unavailableRepository && (
              <div className="border-t border-border bg-muted/20 px-4 py-3 sm:px-5">
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Showing repositories this installation can access. Change
                  access on GitHub.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <div
        data-onboarding="github-repository-navigation"
        className="mt-4 flex flex-row items-center justify-end gap-3 sm:mt-5"
      >
        <button
          type="button"
          onClick={onBackToDeployment}
          className="inline-flex h-10 cursor-pointer items-center justify-center px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {browseOnly ? "Back to source connections" : "Back to deployment"}
        </button>

        {!browseOnly && (
          <button
            type="button"
            disabled={
              !selectedRepository ||
              selectedRepository.accessible === false ||
              loading ||
              error ||
              connectionUnavailable
            }
            onClick={onContinue}
            className="btn-primary inline-flex h-10 cursor-pointer items-center justify-center px-5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
}
