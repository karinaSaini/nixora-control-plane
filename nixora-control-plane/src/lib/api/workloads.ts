import { apiRequest } from "@/lib/api";

export type ApiWorkload = {
  id: string;
  name: string;
  slug: string;
  type: string;
  environment: string;
  provider: string | null;
  runtime_target: string | null;
  status: "active" | "archived";
  config_revision: number;
  latest_deployment_id: string | null;
  created_at: string | null;
  updated_at: string | null;
  archived_at?: string | null;
};

type WorkloadsResponse = {
  data: {
    workloads: ApiWorkload[];
    pagination: {
      next_cursor: string | null;
      has_more: boolean;
    };
  };
};

export async function fetchAllApiWorkloads(): Promise<ApiWorkload[]> {
  const result: ApiWorkload[] = [];
  let cursor: string | null = null;

  do {
    const params = new URLSearchParams({ limit: "100" });

    if (cursor) {
      params.set("cursor", cursor);
    }

    const response = await apiRequest<WorkloadsResponse>(
      `/v1/workloads?${params.toString()}`,
    );

    result.push(...response.data.workloads);

    const pagination = response.data.pagination;

    cursor =
      pagination.has_more && pagination.next_cursor
        ? pagination.next_cursor
        : null;
  } while (cursor);

  return result;
}
