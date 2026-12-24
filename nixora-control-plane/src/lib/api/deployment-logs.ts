import { apiRequest } from "@/lib/api";

export type DeploymentLogSource = "build" | "runtime" | "orchestrator" | "all";

export type DeploymentLog = {
  id: string;
  sequence: number;
  timestamp: string;
  source: Exclude<DeploymentLogSource, "all">;
  level: string;
  message: string;
  trace_id: string | null;
  span_id: string | null;
  metadata: unknown;
};

export type DeploymentLogsResponse = {
  data: {
    logs: DeploymentLog[];
    pagination: {
      next_cursor: string | null;
      has_more: boolean;
    };
  };
};

type FetchDeploymentLogsOptions = {
  source?: DeploymentLogSource;
  cursor?: string | null;
  limit?: number;
};

export async function fetchDeploymentLogs(
  deploymentId: string,
  options: FetchDeploymentLogsOptions = {},
): Promise<DeploymentLogsResponse> {
  const params = new URLSearchParams({
    source: options.source ?? "all",
    limit: String(options.limit ?? 100),
  });

  if (options.cursor) {
    params.set("cursor", options.cursor);
  }

  return apiRequest<DeploymentLogsResponse>(
    `/v1/deployments/${encodeURIComponent(deploymentId)}/logs?${params.toString()}`,
  );
}
