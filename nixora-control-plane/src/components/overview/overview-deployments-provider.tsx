"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { apiRequest } from "@/lib/api";

export type Deployment = {
  id: string;
  workload_id: string;
  status:
    | "awaiting_approval"
    | "queued"
    | "analyzing"
    | "planning"
    | "building"
    | "deploying"
    | "verifying"
    | "succeeded"
    | "failed"
    | "cancelled";
  snapshot?: {
    provider?: string;
    runtime?: string;
    region?: string;
    environment?: string;
  } | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type Workload = {
  id: string;
  name: string;
  type: string;
  environment: string;
  provider: string;
  runtime_target: string;
  status: string;
  archived_at?: string | null;
  created_at?: string | null;
};

type Approval = {
  id: string;
  deployment_id: string;
  status: string;
  deadline_at: string;
};

type DeploymentsResponse = {
  data: {
    deployments: Deployment[];
    pagination: {
      next_cursor: string | null;
      has_more: boolean;
    };
  };
};

type WorkloadsResponse = {
  data: {
    workloads: Workload[];
    pagination: {
      next_cursor: string | null;
      has_more: boolean;
    };
  };
};

type ApprovalsResponse = {
  data: {
    approvals: Approval[];
  };
};

type ContextValue = {
  deployments: Deployment[];
  allDeployments: Deployment[];
  workloads: Workload[];
  approvalDeadlines: Record<string, string>;
  loading: boolean;
  error: string | null;
  retry: () => void;
};

const OverviewDeploymentsContext = createContext<ContextValue | null>(null);

export function OverviewDeploymentsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [allDeployments, setAllDeployments] = useState<Deployment[]>([]);
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [approvalDeadlines, setApprovalDeadlines] = useState<
    Record<string, string>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestVersion, setRequestVersion] = useState(0);

  const retry = useCallback(() => {
    setRequestVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchDashboardData() {
      try {
        setLoading(true);
        setError(null);

        const [firstDeploymentResponse, firstWorkloadResponse] =
          await Promise.all([
            apiRequest<DeploymentsResponse>("/v1/deployments?limit=100"),
            apiRequest<WorkloadsResponse>("/v1/workloads?limit=100"),
          ]);

        const allDeploymentRecords = [
          ...firstDeploymentResponse.data.deployments,
        ];

        let deploymentCursor =
          firstDeploymentResponse.data.pagination.next_cursor;
        let deploymentsHaveMore =
          firstDeploymentResponse.data.pagination.has_more;

        while (deploymentsHaveMore && deploymentCursor) {
          const response = await apiRequest<DeploymentsResponse>(
            `/v1/deployments?limit=100&cursor=${encodeURIComponent(deploymentCursor)}`,
          );

          allDeploymentRecords.push(...response.data.deployments);

          deploymentCursor = response.data.pagination.next_cursor;
          deploymentsHaveMore = response.data.pagination.has_more;
        }

        const allWorkloads = [...firstWorkloadResponse.data.workloads];

        let workloadCursor = firstWorkloadResponse.data.pagination.next_cursor;
        let workloadsHaveMore = firstWorkloadResponse.data.pagination.has_more;

        while (workloadsHaveMore && workloadCursor) {
          const response = await apiRequest<WorkloadsResponse>(
            `/v1/workloads?limit=100&cursor=${encodeURIComponent(workloadCursor)}`,
          );

          allWorkloads.push(...response.data.workloads);

          workloadCursor = response.data.pagination.next_cursor;
          workloadsHaveMore = response.data.pagination.has_more;
        }

        const recentDeployments = allDeploymentRecords.slice(0, 5);

        const pendingDeployments = recentDeployments.filter(
          (deployment) => deployment.status === "awaiting_approval",
        );

        const approvalResults = await Promise.all(
          pendingDeployments.map(async (deployment) => {
            try {
              const response = await apiRequest<ApprovalsResponse>(
                `/v1/deployments/${encodeURIComponent(deployment.id)}/approvals`,
              );

              const pendingApproval = response.data.approvals.find(
                (approval) => approval.status === "pending",
              );

              return pendingApproval
                ? {
                    deploymentId: deployment.id,
                    deadline: pendingApproval.deadline_at,
                  }
                : null;
            } catch {
              return null;
            }
          }),
        );

        const deadlines: Record<string, string> = {};

        for (const result of approvalResults) {
          if (result) {
            deadlines[result.deploymentId] = result.deadline;
          }
        }

        if (!cancelled) {
          setDeployments(recentDeployments);
          setAllDeployments(allDeploymentRecords);
          setWorkloads(allWorkloads);
          setApprovalDeadlines(deadlines);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load dashboard data.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, [requestVersion]);

  return (
    <OverviewDeploymentsContext.Provider
      value={{
        deployments,
        allDeployments,
        workloads,
        approvalDeadlines,
        loading,
        error,
        retry,
      }}
    >
      {children}
    </OverviewDeploymentsContext.Provider>
  );
}

export function useOverviewDeployments() {
  const context = useContext(OverviewDeploymentsContext);

  if (!context) {
    throw new Error(
      "useOverviewDeployments must be used within OverviewDeploymentsProvider",
    );
  }

  return context;
}
