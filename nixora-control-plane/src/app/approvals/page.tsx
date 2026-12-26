"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { AppLayout } from "@/components/layout/app-layout";
import { ApprovalsHeader } from "@/components/approvals/approvals-header";
import { ApprovalsSummary } from "@/components/approvals/approvals-summary";
import {
  ApprovalsTable,
  type StatusFilter,
} from "@/components/approvals/approvals-table";

import {
  fetchOrganizationApprovals,
  type ApiOrganizationApproval,
} from "@/lib/api/approvals";

export default function ApprovalsPage() {
  const router = useRouter();

  const [approvals, setApprovals] = useState<ApiOrganizationApproval[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadApprovals = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const allApprovals: ApiOrganizationApproval[] = [];
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const response = await fetchOrganizationApprovals(
          undefined,
          100,
          offset,
        );

        allApprovals.push(...response.approvals);
        hasMore = response.pagination.has_more;
        offset += response.approvals.length;

        if (response.approvals.length === 0) {
          hasMore = false;
        }
      }

      setApprovals(allApprovals);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load approval requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApprovals();
  }, [loadApprovals]);

  const counts = useMemo(
    () => ({
      pending: approvals.filter((item) => item.status === "pending").length,
      approved: approvals.filter((item) => item.status === "approved").length,
      rejected: approvals.filter((item) => item.status === "rejected").length,
      expired: approvals.filter((item) => item.status === "expired").length,
    }),
    [approvals],
  );

  const filteredApprovals = useMemo(() => {
    const query = search.trim().toLowerCase();

    return approvals.filter((approval) => {
      const matchesStatus =
        statusFilter === "all" || approval.status === statusFilter;

      const searchableText = [
        approval.id,
        approval.deployment_id,
        approval.requester_id,
        approval.workload_name ?? "",
        approval.target_environment,
      ]
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [approvals, search, statusFilter]);

  const handleReview = (deploymentId: string) => {
    router.push(`/deployments/${encodeURIComponent(deploymentId)}/approval`);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <ApprovalsHeader
          loading={loading}
          onRefresh={() => void loadApprovals()}
        />

        <ApprovalsSummary counts={counts} />

        <ApprovalsTable
          approvals={approvals}
          filteredApprovals={filteredApprovals}
          loading={loading}
          error={error}
          search={search}
          statusFilter={statusFilter}
          onSearchChange={setSearch}
          onStatusChange={setStatusFilter}
          onReview={handleReview}
          onRetry={() => void loadApprovals()}
          onClearFilters={handleClearFilters}
        />
      </section>
    </AppLayout>
  );
}
