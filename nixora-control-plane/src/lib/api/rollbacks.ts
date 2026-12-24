import { apiRequest } from "@/lib/api";

export type ApiRollback = {
  id: string;
  source_deployment_id: string;
  target_deployment_id: string;
  rollback_deployment_id: string;
  requested_by: string;
  status: string;
  created_at: string | null;
  updated_at: string | null;
  failure: {
    code: string;
    message: string;
    details: unknown;
  } | null;
};

export type ApiRollbackDeployment = {
  id: string;
  deployment_kind: string;
  status: string;
  state: string;
  workload_id: string;
  config_revision: number;
  target_deployment_id: string | null;
};

type ApiEnvelope<T> = {
  data: T;
  meta: unknown;
};

type CreateRollbackResponse = ApiEnvelope<{
  rollback: ApiRollback;
  deployment: ApiRollbackDeployment;
  links: {
    stream: string;
  };
}>;

type FetchRollbackResponse = ApiEnvelope<{
  rollback: ApiRollback;
  source_deployment: ApiRollbackDeployment;
  target_deployment: ApiRollbackDeployment;
  deployment: ApiRollbackDeployment;
}>;

export type CreateRollbackResult = {
  rollback: ApiRollback;
  deployment: ApiRollbackDeployment;
  stream: string;
};

export type RollbackDetails = {
  rollback: ApiRollback;
  source_deployment: ApiRollbackDeployment;
  target_deployment: ApiRollbackDeployment;
  deployment: ApiRollbackDeployment;
};

export async function createRollback(
  sourceDeploymentId: string,
  targetDeploymentId: string,
  reason: string,
): Promise<CreateRollbackResult> {
  const response = await apiRequest<CreateRollbackResponse>(
    `/v1/deployments/${encodeURIComponent(sourceDeploymentId)}/rollback`,
    {
      method: "POST",
      headers: {
        "Idempotency-Key": crypto.randomUUID(),
      },
      body: JSON.stringify({
        reason: reason.trim(),
        target_deployment_id: targetDeploymentId,
        confirm: true,
      }),
    },
  );

  return {
    rollback: response.data.rollback,
    deployment: response.data.deployment,
    stream: response.data.links.stream,
  };
}

export async function fetchRollback(
  rollbackId: string,
): Promise<RollbackDetails> {
  const response = await apiRequest<FetchRollbackResponse>(
    `/v1/rollbacks/${encodeURIComponent(rollbackId)}`,
  );

  return response.data;
}
