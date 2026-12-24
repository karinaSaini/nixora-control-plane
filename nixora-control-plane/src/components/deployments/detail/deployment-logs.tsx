"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchDeploymentLogs,
  type DeploymentLog,
  type DeploymentLogSource,
} from "@/lib/api/deployment-logs";

type DeploymentLogsProps = {
  deploymentId: string;
};

type Pagination = {
  next_cursor: string | null;
  has_more: boolean;
};

function formatLogDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return (
    date.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC"
  );
}

export function DeploymentLogs({ deploymentId }: DeploymentLogsProps) {
  const [logs, setLogs] = useState<DeploymentLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [logSource, setLogSource] = useState<DeploymentLogSource>("all");
  const [pagination, setPagination] = useState<Pagination>({
    next_cursor: null,
    has_more: false,
  });
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchLogs = useCallback(
    async (cursor: string | null = null, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLogsLoading(true);
      }

      setLogsError(null);

      try {
        const response = await fetchDeploymentLogs(deploymentId, {
          source: logSource,
          cursor,
          limit: 100,
        });

        setLogs((previous) =>
          append ? [...previous, ...response.data.logs] : response.data.logs,
        );

        setPagination(response.data.pagination);
      } catch (err) {
        setLogsError(
          err instanceof Error
            ? err.message
            : "Unable to load deployment logs.",
        );
      } finally {
        setLogsLoading(false);
        setLoadingMore(false);
      }
    },
    [deploymentId, logSource],
  );

  useEffect(() => {
    setLogs([]);
    setPagination({ next_cursor: null, has_more: false });
    void fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Deployment logs
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Logs recorded during this deployment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={logSource}
            onChange={(event) =>
              setLogSource(event.target.value as DeploymentLogSource)
            }
            className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground"
          >
            <option value="all">All sources</option>
            <option value="build">Build</option>
            <option value="runtime">Runtime</option>
            <option value="orchestrator">Orchestrator</option>
          </select>

          <button
            type="button"
            onClick={() => void fetchLogs()}
            disabled={logsLoading}
            className="rounded-lg border border-border px-3 py-2 text-xs text-foreground hover:bg-muted disabled:opacity-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {logsLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading deployment logs...
        </p>
      ) : logsError ? (
        <div className="py-6 text-center">
          <p className="text-sm text-destructive">{logsError}</p>
          <button
            type="button"
            onClick={() => void fetchLogs()}
            className="mt-3 rounded-lg border border-border px-4 py-2 text-xs text-foreground hover:bg-muted"
          >
            Try again
          </button>
        </div>
      ) : logs.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No deployment logs are available yet.
        </p>
      ) : (
        <>
          <div className="divide-y divide-border">
            {logs.map((log) => (
              <div key={log.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-[10px] uppercase text-muted-foreground">
                      {log.source}
                    </span>
                    <span className="text-xs font-medium uppercase text-foreground">
                      {log.level}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      #{log.sequence}
                    </span>
                  </div>

                  <span className="text-xs tabular-nums text-muted-foreground">
                    {formatLogDate(log.timestamp)}
                  </span>
                </div>

                <p className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-foreground">
                  {log.message}
                </p>

                {(log.trace_id || log.span_id) && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
                    {log.trace_id && <span>Trace: {log.trace_id}</span>}
                    {log.span_id && <span>Span: {log.span_id}</span>}
                  </div>
                )}

                {log.metadata != null &&
                  (typeof log.metadata !== "object" ||
                    Object.keys(log.metadata as object).length > 0) && (
                    <pre className="overflow-x-auto rounded-lg bg-muted/60 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                      {JSON.stringify(log.metadata, null, 2)}
                    </pre>
                  )}
              </div>
            ))}
          </div>

          {pagination.has_more && pagination.next_cursor && (
            <div className="mt-5 border-t border-border pt-4 text-center">
              <button
                type="button"
                onClick={() => void fetchLogs(pagination.next_cursor, true)}
                disabled={loadingMore}
                className="rounded-lg border border-border px-4 py-2 text-xs text-foreground hover:bg-muted disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load more logs"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
