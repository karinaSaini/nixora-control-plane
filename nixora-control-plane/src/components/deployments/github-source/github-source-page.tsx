"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, CircleCheck, Info } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { apiRequest } from "@/lib/api";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { WorkloadDetails } from "@/components/deployments/deployment-workload";

import { GitHubSourceHeader } from "./github-source-header";
import { GitHubSourceStepper } from "./github-source-stepper";
import {
  GitHubRepositoryStep,
  type GitHubRepository,
} from "./github-repository-step";
import {
  GitHubCommitStep,
  type GitHubBranch,
  type GitHubCommit,
} from "./github-commit-step";
import {
  GitHubReviewStep,
  type GitHubSourceReview,
  type GitHubReviewStatus,
} from "./github-review-step";

type RepositoryPreviewState =
  | "live"
  | "populated"
  | "loading"
  | "empty"
  | "provider-error"
  | "connection-unavailable"
  | "repository-removed";

type CommitPreviewState =
  | "normal"
  | "branches-loading"
  | "no-branches"
  | "commits-loading"
  | "no-commits"
  | "invalid-commit"
  | "stale-commits";

type ReviewPreviewState = GitHubReviewStatus;

type GitHubConnection = {
  connection_id: string;
  account_login: string;
  status: string;
};

type GitHubConnectionsResponse = {
  data: {
    connections: GitHubConnection[];
  };
  meta: {
    request_id: string;
    trace_id: string;
    timestamp: string;
  };
};

type GitHubSourceReference = {
  source_reference_id: string;
  workload_id: string;
  repository_id: number;
  repository_full_name: string;
  commit_sha: string;
  source_fingerprint: string;
};

type GitHubSourceReferenceResponse = {
  data: GitHubSourceReference;
};

type GitHubRepositoriesResponse = {
  data: {
    repositories: {
      repository_id: number;
      full_name: string;
      private: boolean;
    }[];
  };
  meta: {
    request_id: string;
    trace_id: string;
    timestamp: string;
  };
};

type GitHubBranchesResponse = {
  data: {
    branches: {
      name: string;
      commit_sha: string;
    }[];
  };
  meta: {
    request_id: string;
    trace_id: string;
    timestamp: string;
  };
};

type GitHubCommitsResponse = {
  data: {
    commits: {
      sha: string;
      message: string;
      committed_at: string;
    }[];
  };
  meta: {
    request_id: string;
    trace_id: string;
    timestamp: string;
  };
};

type GitHubCommitDetailsResponse = {
  data: {
    repository_id: number;
    repository_full_name: string;
    commit_sha: string;
  };
  meta: {
    request_id: string;
    trace_id: string;
    timestamp: string;
  };
};

function GitHubIcon({ className = "size-5" }: { className?: string }) {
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

export function GitHubSourcePage() {
  const router = useRouter();

  const searchParams = useSearchParams();
  const workloadId = searchParams.get("workload_id") ?? "";
  const browseOnly = searchParams.get("mode") === "browse";
  const [workload, setWorkload] = useState<WorkloadDetails | null>(null);
  const [workloadLoading, setWorkloadLoading] = useState(true);
  const [workloadError, setWorkloadError] = useState("");

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [selectedRepositoryId, setSelectedRepositoryId] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("main");
  const [selectedCommitSha, setSelectedCommitSha] = useState("");
  const [sourceAdded, setSourceAdded] = useState(false);

  const [repositoryPreview, setRepositoryPreview] =
    useState<RepositoryPreviewState>("live");

  const [commitPreview, setCommitPreview] =
    useState<CommitPreviewState>("normal");

  const [reviewPreview, setReviewPreview] =
    useState<ReviewPreviewState>("idle");

  const [addingSource, setAddingSource] = useState(false);

  const [sourceReference, setSourceReference] =
    useState<GitHubSourceReference | null>(null);

  const [sourceError, setSourceError] = useState("");

  // GitHub connections API state.
  const [connections, setConnections] = useState<GitHubConnection[]>([]);
  const [connectionsLoading, setConnectionsLoading] = useState(true);
  const [connectionsError, setConnectionsError] = useState(false);

  // GitHub repositories API state.
  const [githubRepositories, setGithubRepositories] = useState<
    GitHubRepository[]
  >([]);
  const [repositoriesLoading, setRepositoriesLoading] = useState(false);
  const [repositoriesError, setRepositoriesError] = useState(false);

  // GitHub branches API state.
  const [githubBranches, setGithubBranches] = useState<GitHubBranch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [branchesError, setBranchesError] = useState(false);
  const [branchesRetryKey, setBranchesRetryKey] = useState(0);
  const [branchesLoadedFor, setBranchesLoadedFor] = useState("");

  // GitHub commits API state.
  const [commits, setCommits] = useState<GitHubCommit[]>([]);
  const [commitsLoading, setCommitsLoading] = useState(false);
  const [commitsError, setCommitsError] = useState(false);

  // GitHub commit details API state.
  const [commitDetailsLoading, setCommitDetailsLoading] = useState(false);
  const [commitDetailsError, setCommitDetailsError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadWorkload() {
      if (browseOnly) {
        setWorkload(null);
        setWorkloadError("");
        setWorkloadLoading(false);
        return;
      }
      if (!workloadId) {
        setWorkload(null);
        setWorkloadError("Workload context is missing.");
        setWorkloadLoading(false);
        return;
      }

      try {
        setWorkloadLoading(true);
        setWorkloadError("");

        const response = await apiRequest<{
          data: {
            workload: {
              id: string;
              name: string;
              status: string;
              environment: string;
              provider: string;
              runtime_target: string;
              config_revision: number;
            };
          };
        }>(`/v1/workloads/${encodeURIComponent(workloadId)}`);

        if (cancelled) return;

        const item = response.data.workload;

        if (item.id !== workloadId || item.status !== "active") {
          throw new Error("Workload is unavailable or inactive.");
        }

        const formatLabel = (value: string | null | undefined) =>
          value
            ? value
                .split(/[_\s-]+/)
                .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(" ")
            : "Not configured";

        setWorkload({
          name: item.name,
          environment: formatLabel(item.environment),
          provider: formatLabel(item.provider),
          runtime: formatLabel(item.runtime_target),
          revision: `Revision ${item.config_revision}`,
        });
      } catch (error) {
        if (!cancelled) {
          setWorkload(null);
          setWorkloadError(
            error instanceof Error ? error.message : "Unable to load workload.",
          );
        }
      } finally {
        if (!cancelled) setWorkloadLoading(false);
      }
    }

    void loadWorkload();

    return () => {
      cancelled = true;
    };
  }, [workloadId, browseOnly]);

  // Fetch GitHub connections and repositories.
  const loadConnections = useCallback(async () => {
    setConnectionsLoading(true);
    setConnectionsError(false);
    setRepositoriesLoading(true);
    setRepositoriesError(false);

    try {
      const connectionResponse = await apiRequest<GitHubConnectionsResponse>(
        "/v1/source-providers/github/connections",
      );

      const availableConnections = connectionResponse.data.connections ?? [];

      const activeConnections = availableConnections.filter(
        (connection) => connection.status === "active",
      );

      setConnections(activeConnections);

      if (activeConnections.length === 0) {
        setGithubRepositories([]);
        setSelectedRepositoryId("");
        return;
      }

      const connectionId = activeConnections[0].connection_id;

      try {
        const repositoryResponse = await apiRequest<GitHubRepositoriesResponse>(
          `/v1/source-providers/github/repositories?connection_id=${encodeURIComponent(connectionId)}`,
        );

        const mappedRepositories: GitHubRepository[] = (
          repositoryResponse.data.repositories ?? []
        ).map((repository) => ({
          id: String(repository.repository_id),
          fullName: repository.full_name,
          private: repository.private,
        }));

        setGithubRepositories(mappedRepositories);

        setSelectedRepositoryId((currentId) => {
          const currentRepositoryExists = mappedRepositories.some(
            (repository) => repository.id === currentId,
          );

          if (currentRepositoryExists) {
            return currentId;
          }

          return mappedRepositories[0]?.id ?? "";
        });

        setRepositoriesError(false);
      } catch (error) {
        console.error("Failed to load GitHub repositories:", error);
        setGithubRepositories([]);
        setRepositoriesError(true);
      }
    } catch (error) {
      console.error("Failed to load GitHub connections:", error);
      setConnections([]);
      setGithubRepositories([]);
      setSelectedRepositoryId("");
      setConnectionsError(true);
    } finally {
      setConnectionsLoading(false);
      setRepositoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConnections();
  }, [loadConnections]);

  // Repository preview states.
  // All repository data comes from the live GitHub API.
  const isLiveConnection = repositoryPreview === "live";

  const previewRepositories: GitHubRepository[] =
    repositoryPreview === "empty"
      ? []
      : repositoryPreview === "populated"
        ? githubRepositories
        : repositoryPreview === "repository-removed"
          ? githubRepositories.map((repository) =>
              repository.id === selectedRepositoryId
                ? { ...repository, accessible: false }
                : repository,
            )
          : githubRepositories;

  const repositoryLoading =
    repositoryPreview === "loading" ||
    (isLiveConnection && (connectionsLoading || repositoriesLoading));

  const repositoryError =
    repositoryPreview === "provider-error" ||
    (isLiveConnection && (connectionsError || repositoriesError));

  const connectionUnavailable =
    repositoryPreview === "connection-unavailable" ||
    (isLiveConnection &&
      !connectionsLoading &&
      !connectionsError &&
      connections.length === 0);

  // Only use a real connected GitHub account.
  const currentConnection =
    repositoryPreview === "connection-unavailable" ? undefined : connections[0];

  // Fetch actual branches when the commit-selection step is active.
  useEffect(() => {
    if (currentStep !== 2) {
      return;
    }

    let cancelled = false;

    const fetchBranches = async () => {
      if (!selectedRepositoryId || !currentConnection?.connection_id) {
        setGithubBranches([]);
        setSelectedBranch("");
        setSelectedCommitSha("");
        setBranchesLoadedFor("");
        setBranchesError(false);
        setBranchesLoading(false);
        return;
      }

      setBranchesLoading(true);
      setBranchesError(false);
      setBranchesLoadedFor("");

      try {
        const branchResponse = await apiRequest<GitHubBranchesResponse>(
          `/v1/source-providers/github/repositories/${encodeURIComponent(selectedRepositoryId)}/branches?connection_id=${encodeURIComponent(currentConnection.connection_id)}`,
        );

        if (cancelled) {
          return;
        }

        const mappedBranches: GitHubBranch[] = (
          branchResponse.data.branches ?? []
        ).map((branch) => ({
          name: branch.name,
          latestCommitSha: branch.commit_sha,
        }));

        setGithubBranches(mappedBranches);

        // Select the first actual branch returned by GitHub.
        setSelectedBranch(mappedBranches[0]?.name ?? "");
        setSelectedCommitSha("");
        setBranchesLoadedFor(selectedRepositoryId);
        setBranchesError(false);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("Failed to load GitHub branches:", error);
        setGithubBranches([]);
        setSelectedBranch("");
        setSelectedCommitSha("");
        setBranchesLoadedFor("");
        setBranchesError(true);
      } finally {
        if (!cancelled) {
          setBranchesLoading(false);
        }
      }
    };

    void fetchBranches();

    return () => {
      cancelled = true;
    };
  }, [
    currentStep,
    selectedRepositoryId,
    currentConnection?.connection_id,
    branchesRetryKey,
  ]);

  // Fetch actual commits for the selected repository and branch.
  useEffect(() => {
    if (currentStep !== 2) {
      return;
    }

    if (
      !selectedRepositoryId ||
      !currentConnection?.connection_id ||
      branchesLoading ||
      branchesLoadedFor !== selectedRepositoryId ||
      !selectedBranch ||
      !githubBranches.some((branch) => branch.name === selectedBranch)
    ) {
      setCommits([]);
      setSelectedCommitSha("");
      setCommitsLoading(false);
      setCommitsError(false);
      return;
    }

    let cancelled = false;

    const fetchCommits = async () => {
      setCommitsLoading(true);
      setCommitsError(false);
      setCommits([]);
      setSelectedCommitSha("");

      try {
        const commitResponse = await apiRequest<GitHubCommitsResponse>(
          `/v1/source-providers/github/repositories/${encodeURIComponent(selectedRepositoryId)}/commits?connection_id=${encodeURIComponent(currentConnection.connection_id)}&branch=${encodeURIComponent(selectedBranch)}`,
        );

        if (cancelled) {
          return;
        }

        const mappedCommits: GitHubCommit[] = (
          commitResponse.data.commits ?? []
        ).map((commit) => ({
          sha: commit.sha,
          message: commit.message,
          committedAt:
            new Date(commit.committed_at).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
              timeZone: "UTC",
            }) + " UTC",
        }));

        setCommits(mappedCommits);
        setSelectedCommitSha(mappedCommits[0]?.sha ?? "");
        setCommitsError(false);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("Failed to load GitHub commits:", error);
        setCommits([]);
        setSelectedCommitSha("");
        setCommitsError(true);
      } finally {
        if (!cancelled) {
          setCommitsLoading(false);
        }
      }
    };

    void fetchCommits();

    return () => {
      cancelled = true;
    };
  }, [
    currentStep,
    selectedRepositoryId,
    currentConnection?.connection_id,
    selectedBranch,
    githubBranches,
    branchesLoading,
    branchesLoadedFor,
  ]);

  // Fetch details for the selected commit.
  useEffect(() => {
    if (
      currentStep !== 2 ||
      !selectedRepositoryId ||
      !currentConnection?.connection_id ||
      !selectedCommitSha
    ) {
      setCommitDetailsLoading(false);
      setCommitDetailsError(false);
      return;
    }

    let cancelled = false;

    const fetchCommitDetails = async () => {
      setCommitDetailsLoading(true);
      setCommitDetailsError(false);

      try {
        const response = await apiRequest<GitHubCommitDetailsResponse>(
          `/v1/source-providers/github/repositories/${encodeURIComponent(selectedRepositoryId)}/commits/${encodeURIComponent(selectedCommitSha)}?connection_id=${encodeURIComponent(currentConnection.connection_id)}`,
        );

        if (cancelled) {
          return;
        }

        const details = response.data;

        if (
          String(details.repository_id) !== selectedRepositoryId ||
          details.commit_sha !== selectedCommitSha
        ) {
          throw new Error("Commit details do not match the selected commit.");
        }

        setCommitDetailsError(false);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("Failed to load GitHub commit details:", error);
        setCommitDetailsError(true);
      } finally {
        if (!cancelled) {
          setCommitDetailsLoading(false);
        }
      }
    };

    void fetchCommitDetails();

    return () => {
      cancelled = true;
    };
  }, [
    currentStep,
    selectedRepositoryId,
    currentConnection?.connection_id,
    selectedCommitSha,
  ]);

  // Branch and commit preview states.
  const previewBranches = commitPreview === "no-branches" ? [] : githubBranches;

  const previewCommits =
    commitPreview === "no-commits"
      ? []
      : commitPreview === "invalid-commit"
        ? commits.map((commit, index) =>
            index === 0 ? { ...commit, valid: false } : commit,
          )
        : commits;

  const branchLoading = commitPreview === "branches-loading" || branchesLoading;

  const commitLoading =
    commitPreview === "commits-loading" ||
    commitsLoading ||
    commitDetailsLoading;

  const staleCommits = commitPreview === "stale-commits";

  const selectedRepository =
    previewRepositories.find(
      (repository) => repository.id === selectedRepositoryId,
    ) ?? previewRepositories[0];

  const selectedCommit = commits.find(
    (commit) => commit.sha === selectedCommitSha,
  );

  const reviewSource: GitHubSourceReview = {
    account: currentConnection ? `@${currentConnection.account_login}` : "—",
    repository: selectedRepository?.fullName ?? "—",
    isPrivate: selectedRepository?.private ?? false,
    commitMessage: selectedCommit?.message ?? "No commit selected",
    committedAt: selectedCommit
      ? selectedCommit.committedAt.replace(",", ", 2026 ·")
      : "",
    sha: selectedCommit?.sha ?? "",
    branch: selectedBranch,
    workload: workload?.name ?? "—",
    environment: workload?.environment ?? "—",
    sourceReferenceId: sourceReference?.source_reference_id,
    fingerprint: sourceReference?.source_fingerprint,
  };

  const handleAddSource = async () => {
    if (
      !workloadId ||
      !workload ||
      !currentConnection?.connection_id ||
      !selectedRepositoryId ||
      !selectedCommitSha
    ) {
      setSourceError(
        "Please complete the workload, repository and commit selection.",
      );
      return;
    }

    setAddingSource(true);
    setSourceError("");

    try {
      const response = await apiRequest<GitHubSourceReferenceResponse>(
        "/v1/source-providers/github/source-references",
        {
          method: "POST",
          body: JSON.stringify({
            connection_id: currentConnection.connection_id,
            repository_id: Number(selectedRepositoryId),
            commit_sha: selectedCommitSha,
            workload_id: workloadId,
          }),
        },
      );

      const reference = response.data;

      if (
        !reference.source_reference_id ||
        reference.workload_id !== workloadId ||
        reference.repository_id !== Number(selectedRepositoryId) ||
        reference.commit_sha.toLowerCase() !==
          selectedCommitSha.toLowerCase() ||
        !reference.source_fingerprint
      ) {
        throw new Error("The server returned an invalid source reference.");
      }

      setSourceReference(reference);
      setSourceAdded(true);
    } catch (error) {
      setSourceAdded(false);
      setSourceReference(null);
      setSourceError(
        error instanceof Error ? error.message : "Unable to add GitHub source.",
      );
    } finally {
      setAddingSource(false);
    }
  };

  const handleBackToDeployment = () => {
    if (browseOnly) {
      router.push("/organization/sources");
      return;
    }

    const query = new URLSearchParams();

    if (workloadId) {
      query.set("workload_id", workloadId);
    }

    if (sourceReference) {
      query.set(
        "github_source_reference_id",
        sourceReference.source_reference_id,
      );
      query.set("github_account", reviewSource.account);
      query.set("github_repository", sourceReference.repository_full_name);
      query.set("github_commit_message", reviewSource.commitMessage);
      query.set("github_committed_at", reviewSource.committedAt);
      query.set("github_commit_sha", sourceReference.commit_sha);
      query.set("github_branch", reviewSource.branch);
      query.set("github_fingerprint", sourceReference.source_fingerprint);
    }

    router.push(`/deployments/new?${query.toString()}`);
  };

  const handleChangeRepository = () => {
    setCurrentStep(1);
  };

  const handleChangeCommit = () => {
    setSourceAdded(false);
    setReviewPreview("idle");
    setBranchesLoadedFor("");
    setCurrentStep(2);
  };

  // Retry / reconnect GitHub connections and repositories.
  const resetRepositoryPreview = () => {
    setRepositoryPreview("live");
    void loadConnections();
  };

  // Retry the actual branches and commits APIs.
  const resetCommitPreview = () => {
    setCommitPreview("normal");
    setBranchesLoadedFor("");
    setBranchesRetryKey((previousKey) => previousKey + 1);
  };

  const resetReviewPreview = () => {
    setReviewPreview("idle");
    setAddingSource(false);
  };

  const handleChooseCommit = () => {
    setReviewPreview("idle");
    setBranchesLoadedFor("");
    setCurrentStep(2);
  };

  const handleBackToWorkloads = () => {
    setReviewPreview("idle");
    handleBackToDeployment();
  };

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="w-full">
          {/* Header */}
          <div className="min-w-0">
            <GitHubSourceHeader browseOnly={browseOnly} />
          </div>

          {!browseOnly && (
            <GitHubSourceStepper
              currentStep={currentStep}
              sourceAdded={sourceAdded}
            />
          )}

          {currentStep === 1 &&
            !repositoryLoading &&
            !repositoryError &&
            !connectionUnavailable &&
            currentConnection && (
              <div className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-muted-foreground">
                <GitHubIcon className="size-4 shrink-0 text-foreground" />

                <span className="min-w-0 wrap-break-word">
                  Connected to GitHub as @{currentConnection.account_login}
                </span>

                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--status-success)/10 px-2.5 py-1 text-[10px] font-medium text-(--status-success)">
                  <CircleCheck className="size-3.5 shrink-0" />
                  {currentConnection.status}
                </span>
              </div>
            )}
          <div
            data-onboarding-stage={
              browseOnly
                ? "browse"
                : sourceAdded
                  ? "success"
                  : currentStep === 1
                    ? "repository"
                    : currentStep === 2
                      ? "commit"
                      : "review"
            }
            className={
              browseOnly
                ? "grid items-start"
                : "grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_350px] lg:gap-6"
            }
          >
            {/* Main step content */}
            <div className="min-w-0">
              {currentStep === 1 && (
                <GitHubRepositoryStep
                  repositories={previewRepositories}
                  browseOnly={browseOnly}
                  selectedRepositoryId={selectedRepositoryId}
                  onSelectRepository={(repository) => {
                    setSelectedRepositoryId(repository.id);
                    setSelectedBranch("");
                    setSelectedCommitSha("");
                    setBranchesLoadedFor("");
                  }}
                  onBackToDeployment={handleBackToDeployment}
                  onContinue={() => {
                    if (selectedRepository) {
                      setBranchesLoadedFor("");
                      setCurrentStep(2);
                    }
                  }}
                  loading={repositoryLoading}
                  error={repositoryError}
                  connectionUnavailable={connectionUnavailable}
                  onRetry={resetRepositoryPreview}
                  onReconnect={resetRepositoryPreview}
                />
              )}
              {!browseOnly && currentStep === 2 && selectedRepository && (
                <GitHubCommitStep
                  repository={selectedRepository.fullName}
                  isPrivate={selectedRepository.private}
                  branches={previewBranches}
                  selectedBranch={selectedBranch}
                  onBranchChange={(branch) => {
                    setSelectedBranch(branch);
                    setSelectedCommitSha("");
                  }}
                  commits={previewCommits}
                  selectedCommitSha={selectedCommitSha}
                  onCommitChange={(commit) => setSelectedCommitSha(commit.sha)}
                  onChangeRepository={handleChangeRepository}
                  onBack={() => setCurrentStep(1)}
                  onContinue={() => setCurrentStep(3)}
                  loadingBranches={branchLoading}
                  loadingCommits={commitLoading}
                  error={branchesError || commitsError || commitDetailsError}
                  staleCommits={staleCommits}
                  onRetry={resetCommitPreview}
                />
              )}

              {!browseOnly && currentStep === 3 && selectedRepository && (
                <GitHubReviewStep
                  source={reviewSource}
                  onBack={() => setCurrentStep(2)}
                  onAddSource={handleAddSource}
                  loading={addingSource}
                  added={sourceAdded}
                  status={reviewPreview}
                  error={sourceError}
                  onBackToDeployment={handleBackToDeployment}
                  onChangeCommit={handleChangeCommit}
                  onRefreshSources={resetReviewPreview}
                  onChooseCommit={handleChooseCommit}
                  onBackToWorkloads={handleBackToWorkloads}
                  onRefresh={resetReviewPreview}
                  onContinue={resetReviewPreview}
                />
              )}
            </div>

            {/* Deployment summary sidebar */}
            {!browseOnly && (
              <aside className="min-w-0 lg:sticky lg:top-6">
                <Card
                  data-onboarding="github-deployment-summary"
                  className="gap-0 overflow-hidden border-border bg-card py-0 shadow-none"
                >
                  <CardHeader className="px-4 py-4 sm:px-5">
                    <CardTitle className="flex items-center gap-2.5 text-sm font-semibold text-card-foreground">
                      Deployment summary
                    </CardTitle>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Review your deployment configuration.
                    </p>
                  </CardHeader>

                  <CardContent className="space-y-5 px-4 py-4 sm:px-5 sm:py-5">
                    {/* Deployment target */}
                    <div>
                      <div className="mb-2.5 flex items-center gap-2">
                        <h3 className="text-xs font-semibold text-card-foreground">
                          Deploying to
                        </h3>
                      </div>

                      <div className="rounded-lg border border-border bg-background/50 px-3">
                        <SummaryRow
                          label="Workload"
                          value={
                            workload?.name ??
                            (workloadLoading ? "Loading..." : "—")
                          }
                        />
                        <SummaryRow
                          label="Environment"
                          value={
                            workload?.environment ??
                            (workloadLoading ? "Loading..." : "—")
                          }
                        />
                        <SummaryRow
                          label="Runtime"
                          value={
                            workload
                              ? `${workload.provider} · ${workload.runtime}`
                              : workloadLoading
                                ? "Loading..."
                                : "—"
                          }
                          last
                        />
                      </div>
                    </div>

                    {/* GitHub source */}
                    <div data-onboarding="github-deployment-source-summary">
                      <div className="mb-2.5 flex items-center gap-2">
                        <h3 className="text-xs font-semibold text-card-foreground">
                          GitHub source
                        </h3>
                      </div>

                      <div className="rounded-lg border border-border bg-background/50 px-3">
                        <SummaryRow
                          label="GitHub account"
                          value={
                            currentConnection
                              ? `@${currentConnection.account_login}`
                              : "—"
                          }
                        />

                        <SummaryRow
                          label="Repository"
                          value={selectedRepository?.fullName ?? "—"}
                          mono
                        />

                        <SummaryRow
                          label="Branch"
                          value={
                            currentStep === 1
                              ? "—"
                              : `${selectedBranch} (context only)`
                          }
                          muted={currentStep === 1}
                        />

                        <SummaryRow
                          label="Commit"
                          value={
                            currentStep === 1
                              ? "—"
                              : selectedCommit
                                ? `${selectedCommit.sha.slice(0, 7)} · ${selectedCommit.message}`
                                : "—"
                          }
                          muted={currentStep === 1 || !selectedCommit}
                        />

                        <SummaryRow
                          label="Source reference"
                          value={
                            sourceAdded
                              ? (sourceReference?.source_reference_id ??
                                "Not added yet")
                              : "Not added yet"
                          }
                          mono
                          muted={!sourceAdded}
                          last
                        />
                      </div>
                    </div>

                    {/* Draft information */}
                    <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/40 p-3">
                      <Info className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

                      <p className="text-[11px] leading-relaxed text-muted-foreground">
                        Your deployment draft is kept while you choose.
                      </p>
                    </div>

                    {sourceAdded && (
                      <div className="flex items-center gap-2 text-xs text-(--status-success)">
                        <CheckCircle2 className="size-3.5 shrink-0" />
                        <span>GitHub source added</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </aside>
            )}
          </div>
        </div>
      </section>
    </AppLayout>
  );
}

function SummaryRow({
  label,
  value,
  icon: Icon,
  mono = false,
  muted = false,
  last = false,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  mono?: boolean;
  muted?: boolean;
  last?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-start gap-2 py-3 ${
        last ? "" : "border-b border-border"
      }`}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        {Icon && <Icon className="size-3 shrink-0 text-muted-foreground" />}
        <span className="min-w-0 text-[11px] text-muted-foreground">
          {label}
        </span>
      </div>

      <span
        className={`min-w-0 wrap-break-word text-right text-xs leading-relaxed ${
          mono ? "font-mono text-[11px]" : ""
        } ${muted ? "text-muted-foreground" : "text-card-foreground"}`}
      >
        {value}
      </span>
    </div>
  );
}
