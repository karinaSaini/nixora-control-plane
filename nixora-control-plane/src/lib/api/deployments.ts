import { apiRequest } from "@/lib/api";

export type ApiDeployment = {
  id: string;
  workload_id: string;
  status: string;
  state_version: number;
  operation_id: string;
  config_revision: number;
  source_fingerprint: string;
  deployment_kind: "deployment" | "rollback";
  original_deployment_id: string | null;
  target_deployment_id: string | null;
  snapshot: {
    provider?: string;
    runtime?: string;
    environment?: string;
    workload_type?: string;
    source?: {
      id?: string;
      kind?: string;
      fingerprint?: string;
      repository?: string;
      commit_sha?: string;
    };
  };
  failure_code: string | null;
  result: {
    deployment_type?: string;
    provider?: string;
    product?: string;
    resource_name?: string;
    url?: string;
    status?: string;
    health?: Record<string, unknown>;
  } | null;
  created_at: string | null;
  updated_at: string | null;
};

type DeploymentsResponse = {
  data: {
    deployments: ApiDeployment[];
    pagination: {
      next_cursor: string | null;
      has_more: boolean;
    };
  };
};

export async function fetchAllApiDeployments(
  workloadId?: string,
): Promise<ApiDeployment[]> {
  const result: ApiDeployment[] = [];
  let cursor: string | null = null;

  do {
    const params = new URLSearchParams({ limit: "100" });

    if (workloadId) {
      params.set("workload_id", workloadId);
    }

    if (cursor) {
      params.set("cursor", cursor);
    }

    const response = await apiRequest<DeploymentsResponse>(
      `/v1/deployments?${params.toString()}`,
    );

    result.push(...response.data.deployments);

    const pagination = response.data.pagination;

    cursor =
      pagination.has_more && pagination.next_cursor
        ? pagination.next_cursor
        : null;
  } while (cursor);

  return result;
}

type DeploymentDetailsResponse = {
  data: {
    deployment: ApiDeployment;
    events: {
      id: string;
      sequence: number;
      type: string;
      from_status: string | null;
      to_status: string | null;
      payload: Record<string, unknown>;
      created_at: string | null;
    }[];
  };
};

export async function fetchApiDeployment(
  deploymentId: string,
): Promise<ApiDeployment> {
  const response = await apiRequest<DeploymentDetailsResponse>(
    `/v1/deployments/${encodeURIComponent(deploymentId)}`,
  );

  return response.data.deployment;
}
