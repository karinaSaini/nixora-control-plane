"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  Globe,
  LoaderCircle,
  XCircle,
  Archive,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";

type ApiDeployment = {
  id: string;
  workload_id: string;
  status: string;
  created_at: string | null;
  updated_at: string | null;
  config_revision: number;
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

type RecentDeploymentsProps = {
  workloadId: string;
  onViewAll?: () => void;
};

function formatDeploymentId(id: string) {
  return id.length > 16 ? `${id.slice(0, 8)}...${id.slice(-4)}` : id;
}

function formatDeploymentDate(date: string | null) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
}

export function RecentDeployments({
  workloadId,
  onViewAll,
}: RecentDeploymentsProps) {
  const [deployments, setDeployments] = useState<ApiDeployment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchDeployments() {
      try {
        setIsLoading(true);
        setError("");
        setDeployments([]);

        const response = await apiRequest<DeploymentsResponse>(
          `/v1/deployments?workload_id=${encodeURIComponent(workloadId)}&limit=3`,
        );

        if (!cancelled) {
          setDeployments(response.data.deployments);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load deployments.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchDeployments();

    return () => {
      cancelled = true;
    };
  }, [workloadId]);

  return (
    <Card
      id="recent-deployments"
      data-onboarding="workload-recent-deployments"
      className="min-w-0 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-card-foreground">
            Recent deployments
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Latest deployment activity.
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium text-[#A78BFA] transition-colors hover:text-foreground"
        >
          View all
          <ChevronRight className="size-3.5" />
        </button>
      </div>

      <div className="border-t border-border">
        {/* Column headings */}
        <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(100px,1fr)_minmax(100px,0.8fr)_minmax(120px,1fr)] items-center gap-4 border-b border-border bg-muted/30 px-4 py-3 sm:grid sm:px-5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Deployment
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Type
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Status
          </span>
          <span className="text-[11px] font-medium text-muted-foreground sm:text-right">
            Created
          </span>
        </div>

        {isLoading ? (
          <p className="px-4 py-4 text-xs text-muted-foreground sm:px-5">
            Loading deployments...
          </p>
        ) : error ? (
          <p className="px-4 py-4 text-xs text-red-400 sm:px-5">{error}</p>
        ) : deployments.length === 0 ? (
          <p className="px-4 py-4 text-xs text-muted-foreground sm:px-5">
            No deployments yet.
          </p>
        ) : (
          deployments.map((deployment) => (
            <div
              key={deployment.id}
              className="grid min-w-0 grid-cols-1 gap-3 border-b border-border px-4 py-3.5 last:border-b-0 sm:grid-cols-[minmax(0,1.4fr)_minmax(100px,1fr)_minmax(100px,0.8fr)_minmax(120px,1fr)] sm:items-center sm:gap-4 sm:px-5"
            >
              {/* Deployment ID */}
              <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
                <span className="text-[11px] font-medium text-muted-foreground sm:hidden">
                  Deployment
                </span>
                <span
                  className="truncate font-mono text-xs text-foreground"
                  title={deployment.id}
                >
                  {formatDeploymentId(deployment.id)}
                </span>
              </div>

              {/* Type */}
              <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
                <span className="text-[11px] font-medium text-muted-foreground sm:hidden">
                  Type
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Globe className="size-3.5 shrink-0" />
                  Static site
                </span>
              </div>

              {/* Status */}
              <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
                <span className="text-[11px] font-medium text-muted-foreground sm:hidden">
                  Status
                </span>
                <StatusBadge status={deployment.status} />
              </div>

              {/* Created */}
              <div className="flex min-w-0 items-center justify-between gap-2 sm:block sm:text-right">
                <span className="text-[11px] font-medium text-muted-foreground sm:hidden">
                  Created
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatDeploymentDate(deployment.created_at)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = status.toLowerCase();

  const statusStyles: Record<string, string> = {
    ready: "bg-emerald-500/10 text-emerald-400",
    archived: "bg-muted/70 text-muted-foreground",
    succeeded: "bg-emerald-500/10 text-emerald-400",
    verified: "bg-emerald-500/10 text-emerald-400",
    building: "bg-blue-500/10 text-blue-400",
    failed: "bg-red-500/10 text-red-400",
    rejected: "bg-red-500/10 text-red-400",
    cancelled: "bg-muted/70 text-muted-foreground",
  };

  const Icon =
    normalizedStatus === "archived"
      ? Archive
      : normalizedStatus === "building"
        ? LoaderCircle
        : normalizedStatus === "failed" ||
            normalizedStatus === "rejected" ||
            normalizedStatus === "cancelled"
          ? XCircle
          : CheckCircle2;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
        statusStyles[normalizedStatus] ?? "bg-muted/70 text-muted-foreground"
      }`}
    >
      <Icon
        className={`size-3 ${
          normalizedStatus === "building" ? "animate-spin" : ""
        }`}
      />
      {status}
    </span>
  );
}
