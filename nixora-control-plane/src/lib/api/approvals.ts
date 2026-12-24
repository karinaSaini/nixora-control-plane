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
  status: ApprovalStatus;
  decision: ApprovalDecision | null;
  approver_id: string | null;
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
