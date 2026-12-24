import { apiRequest } from "@/lib/api";

export type ReleaseDiffList<T> = {
  count: number;
  items: T[];
  truncated: boolean;
};

export type DependencyChange = {
  name: string;
  versions?: string[];
  from_versions?: string[];
  to_versions?: string[];
  direct: boolean;
};

export type ArtifactFileDelta = {
  path: string;
  baseline_bytes: number;
  target_bytes: number;
  delta_bytes: number;
};

export type ReleaseDiffReport = {
  schema_version: string;
  diff_version: string;
  manifest_version: string;
  dependency_parser_version: string;
  status: "ready" | "partial" | "no_baseline";
  reason: string | null;
  baseline: {
    deployment_id: string;
    source_id: string | null;
    source_fingerprint: string | null;
  } | null;
  target: {
    deployment_id: string;
    source_id: string | null;
    source_fingerprint: string;
  };
  source_files: {
    status: "ready" | "unavailable";
    reason: string | null;
    added: ReleaseDiffList<string>;
    removed: ReleaseDiffList<string>;
    changed: ReleaseDiffList<string>;
  };
  dependencies: {
    status: "ready" | "unavailable";
    reason: string | null;
    parser_version?: string;
    baseline_lockfile?: string | null;
    target_lockfile?: string | null;
    added: ReleaseDiffList<DependencyChange>;
    removed: ReleaseDiffList<DependencyChange>;
    upgraded: ReleaseDiffList<DependencyChange>;
    downgraded: ReleaseDiffList<DependencyChange>;
    changed: ReleaseDiffList<DependencyChange>;
  };
  artifacts: {
    status: "ready" | "unavailable";
    reason?: string;
    file_count?: {
      baseline: number;
      target: number;
      delta: number;
    };
    total_bytes?: {
      baseline: number;
      target: number;
      delta: number;
    };
    largest_file_deltas?: ReleaseDiffList<ArtifactFileDelta>;
  };
  limitations: string[];
};

export type DeploymentStep = {
  name: string;
  attempt: number;
  status: string;
  input: Record<string, unknown>;
  output: ReleaseDiffReport | null;
  error: unknown;
  started_at: string | null;
  finished_at: string | null;
};

type DeploymentStepResponse = {
  data: {
    step: DeploymentStep;
  };
};

export async function fetchDeploymentStep(
  deploymentId: string,
  stepName: string,
): Promise<DeploymentStep> {
  const response = await apiRequest<DeploymentStepResponse>(
    `/v1/deployments/${encodeURIComponent(deploymentId)}/steps/${encodeURIComponent(stepName)}`,
  );

  return response.data.step;
}

export type DeploymentWorkflowStep = {
  name: string;
  attempt: number;
  status: "running" | "succeeded" | "failed" | string;
  input: Record<string, unknown>;
  output: unknown;
  error: unknown;
  started_at: string | null;
  finished_at: string | null;
};

type DeploymentWorkflowStepResponse = {
  data: {
    step: DeploymentWorkflowStep;
  };
};

export async function fetchDeploymentWorkflowStep(
  deploymentId: string,
  stepName: string,
): Promise<DeploymentWorkflowStep> {
  const response = await apiRequest<DeploymentWorkflowStepResponse>(
    `/v1/deployments/${encodeURIComponent(deploymentId)}/steps/${encodeURIComponent(stepName)}`,
  );

  return response.data.step;
}

export type ClientBundleScanFinding = {
  rule_id: string;
  file: string;
  line: number | null;
  detector: string;
  severity: "high" | "medium" | "low" | string;
  confidence: "high" | "medium" | "low" | string;
  fingerprint: string;
};

export type ClientBundleScanReport = {
  schema_version?: string;
  scanner_version?: string;
  allowlist_version?: string;
  status: string;
  policy_action?: string;
  enforcement_mode?: string;
  reason?: string;
  files_scanned?: number;
  files_skipped?: number;
  bytes_scanned?: number;
  bytes_skipped?: number;
  findings_truncated?: boolean;
  findings?: ClientBundleScanFinding[];
  summary?: {
    high: number;
    medium: number;
    low: number;
  };
  source_fingerprint?: string;
  config_revision?: number;
  deployment_id?: string;
  duration_ms?: number;
};
