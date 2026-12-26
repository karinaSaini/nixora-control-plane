import { apiRequest } from "@/lib/api";

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "expired"
  | "cancelled";

export type ApprovalDecision = "approve" | "reject";

export type ApiDeploymentApproval = {
  id: string;
  deployment_id: string;
  requester_id: string;
  requester_name: string | null;
  status: ApprovalStatus;
  decision: ApprovalDecision | null;
  approver_id: string | null;
  approver_name: string | null;
  reason: string | null;
  source_fingerprint: string;
  config_revision: number;
  target_environment: string;
  policy_version: string;
  plan_version: string;
  requested_at: string | null;
  deadline_at: string;
  decided_at: string | null;
};

type ApiEnvelope<T> = {
  data: T;
  meta: unknown;
};

export async function fetchDeploymentApprovals(
  deploymentId: string,
): Promise<ApiDeploymentApproval[]> {
  const response = await apiRequest<
    ApiEnvelope<{ approvals: ApiDeploymentApproval[] }>
  >(`/v1/deployments/${encodeURIComponent(deploymentId)}/approvals`);

  return response.data.approvals;
}

export async function submitDeploymentApproval(
  deploymentId: string,
  decision: ApprovalDecision,
  reason?: string,
): Promise<ApiDeploymentApproval> {
  const response = await apiRequest<
    ApiEnvelope<{ approval: ApiDeploymentApproval }>
  >(`/v1/deployments/${encodeURIComponent(deploymentId)}/approvals`, {
    method: "POST",
    body: JSON.stringify({
      decision,
      ...(reason?.trim() ? { reason: reason.trim() } : {}),
    }),
  });

  return response.data.approval;
}

export type ApiOrganizationApproval = ApiDeploymentApproval & {
  workload_name: string | null;
  deployment_status: string | null;
  deployment_created_at: string | null;
};

type OrganizationApprovalsResponse = {
  data: {
    approvals: ApiOrganizationApproval[];
    pagination: {
      limit: number;
      offset: number;
      has_more: boolean;
    };
  };
};

export async function fetchOrganizationApprovals(
  status?: ApprovalStatus,
  limit = 100,
  offset = 0,
): Promise<OrganizationApprovalsResponse["data"]> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  if (status) {
    params.set("status", status);
  }

  const response = await apiRequest<OrganizationApprovalsResponse>(
    `/v1/approvals?${params.toString()}`,
  );

  return response.data;
}
