"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import {
  fetchDeploymentLogs,
  streamDeploymentLogs,
  type DeploymentLog,
  type DeploymentLogSource,
} from "@/lib/api/deployment-logs";

import { RefreshCw, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DeploymentLogsProps = {
  deploymentId: string;
  deploymentStatus:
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
};

type Pagination = {
  next_cursor: string | null;
  has_more: boolean;
};

const TERMINAL_STATUSES = ["succeeded", "failed", "cancelled"];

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

export function DeploymentLogs({
  deploymentId,
  deploymentStatus,
}: DeploymentLogsProps) {
  const [logs, setLogs] = useState<DeploymentLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [logSource, setLogSource] = useState<DeploymentLogSource>("all");
  const [pagination, setPagination] = useState<Pagination>({
    next_cursor: null,
    has_more: false,
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [streamStatus, setStreamStatus] = useState<
    "connecting" | "live" | "reconnecting" | "stopped"
  >("stopped");

  const [lastConnectedAt, setLastConnectedAt] = useState<string | null>(null);

  const seenSequencesRef = useRef(new Set<number>());

  const logContainerRef = useRef<HTMLDivElement>(null);
  const [followingTail, setFollowingTail] = useState(true);

  const isTerminal = TERMINAL_STATUSES.includes(deploymentStatus);

  useEffect(() => {
    if (!followingTail || !logContainerRef.current) return;

    logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
  }, [logs, followingTail]);

  useEffect(() => {
    let disposed = false;
    let streamController: AbortController | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let lastEventId: string | null = null;

    const seenSequences = new Set<number>();

    const appendLog = (log: DeploymentLog) => {
      if (disposed || seenSequences.has(log.sequence)) return;

      seenSequences.add(log.sequence);
      seenSequencesRef.current = seenSequences;
      lastEventId = `log-${log.sequence}`;

      setLogs((previous) =>
        [...previous, log].sort((a, b) => a.sequence - b.sequence),
      );
    };

    const connectStream = async () => {
      if (disposed || isTerminal) return;

      const controller = new AbortController();
      streamController = controller;

      try {
        await streamDeploymentLogs(deploymentId, {
          source: logSource,
          lastEventId,
          signal: controller.signal,
          onLog: appendLog,
          onOpen: () => {
            setStreamStatus("live");
            setLastConnectedAt(new Date().toISOString());
          },
        });

        if (!disposed && !controller.signal.aborted && !isTerminal) {
          setStreamStatus("reconnecting");
          reconnectTimer = setTimeout(() => void connectStream(), 1000);
        }
      } catch (error) {
        if (disposed || controller.signal.aborted) return;
        setStreamStatus("reconnecting");

        if (error instanceof ApiError && error.status === 410) {
          try {
            const response = await fetchDeploymentLogs(deploymentId, {
              source: logSource,
              limit: 100,
            });

            if (disposed) return;

            response.data.logs.forEach((log) => {
              seenSequences.add(log.sequence);
            });

            seenSequencesRef.current = seenSequences;

            const latestLog = response.data.logs[response.data.logs.length - 1];

            lastEventId = latestLog ? `log-${latestLog.sequence}` : null;

            setLogs((previous) => {
              const merged = new Map(
                previous.map((log) => [log.sequence, log]),
              );

              response.data.logs.forEach((log) => {
                merged.set(log.sequence, log);
              });

              return [...merged.values()].sort(
                (a, b) => a.sequence - b.sequence,
              );
            });

            setPagination(response.data.pagination);
          } catch {
            if (!disposed) {
              setLogsError("Unable to recover the log stream.");
            }
          }
        }

        if (!disposed) {
          reconnectTimer = setTimeout(
            () => void connectStream(),
            error instanceof ApiError && error.status === 429 ? 5000 : 2000,
          );
        }
      }
    };

    const loadInitialLogs = async () => {
      setLogs([]);
      setLogsError(null);
      setLogsLoading(true);
      setPagination({ next_cursor: null, has_more: false });
      seenSequencesRef.current = seenSequences;

      try {
        const response = await fetchDeploymentLogs(deploymentId, {
          source: logSource,
          limit: 100,
        });

        if (disposed) return;

        const initialLogs = response.data.logs;

        initialLogs.forEach((log) => {
          seenSequences.add(log.sequence);
        });

        const latestLog = initialLogs[initialLogs.length - 1];

        lastEventId = latestLog ? `log-${latestLog.sequence}` : null;

        setLogs(initialLogs);
        setPagination(response.data.pagination);
        setLogsLoading(false);

        if (!isTerminal) {
          void connectStream();
        }
      } catch (error) {
        if (disposed) return;

        setLogsError(
          error instanceof Error
            ? error.message
            : "Unable to load deployment logs.",
        );
        setLogsLoading(false);
      }
    };

    void loadInitialLogs();

    return () => {
      disposed = true;

      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }

      streamController?.abort();
    };
  }, [deploymentId, deploymentStatus, logSource, refreshKey, isTerminal]);

  const loadMoreLogs = async () => {
    if (!pagination.next_cursor || loadingMore) return;

    setLoadingMore(true);

    try {
      const response = await fetchDeploymentLogs(deploymentId, {
        source: logSource,
        cursor: pagination.next_cursor,
        limit: 100,
      });

      const newLogs = response.data.logs.filter(
        (log) => !seenSequencesRef.current.has(log.sequence),
      );

      newLogs.forEach((log) => {
        seenSequencesRef.current.add(log.sequence);
      });

      setLogs((previous) =>
        [...previous, ...newLogs].sort((a, b) => a.sequence - b.sequence),
      );

      setPagination(response.data.pagination);
    } catch (error) {
      setLogsError(
        error instanceof Error ? error.message : "Unable to load more logs.",
      );
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Deployment logs
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isTerminal
              ? "Recorded logs from this deployment."
              : "Deployment output with live updates."}
          </p>
          {!isTerminal && (
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span
                className={`size-2 rounded-full ${
                  streamStatus === "live"
                    ? "bg-emerald-500"
                    : streamStatus === "reconnecting"
                      ? "bg-amber-500"
                      : "bg-muted-foreground"
                }`}
              />

              <span className="text-muted-foreground">
                {streamStatus === "live"
                  ? `Live updates · ${lastConnectedAt ? formatLogDate(lastConnectedAt) : "Connected"}`
                  : streamStatus === "reconnecting"
                    ? "Reconnecting..."
                    : "Connecting..."}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {logs.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setFollowingTail(true);

                requestAnimationFrame(() => {
                  if (logContainerRef.current) {
                    logContainerRef.current.scrollTop =
                      logContainerRef.current.scrollHeight;
                  }
                });
              }}
              className="h-8 gap-2 text-xs"
            >
              <span
                className={`size-1.5 rounded-full ${
                  followingTail ? "bg-emerald-500" : "bg-muted-foreground"
                }`}
              />
              {followingTail ? "Following tail" : "Resume following"}
            </Button>
          )}
          <Select
            value={logSource}
            onValueChange={(value) =>
              setLogSource(value as DeploymentLogSource)
            }
          >
            <SelectTrigger className="h-8 w-30 border-border bg-background text-xs shadow-none cursor-pointer">
              <SelectValue>
                {logSource === "all"
                  ? "All sources"
                  : logSource === "build"
                    ? "Build"
                    : logSource === "runtime"
                      ? "Runtime"
                      : "Orchestrator"}
              </SelectValue>
            </SelectTrigger>

            <SelectContent align="end">
              <SelectItem value="all">All sources</SelectItem>
              <SelectItem value="build">Build</SelectItem>
              <SelectItem value="runtime">Runtime</SelectItem>
              <SelectItem value="orchestrator">Orchestrator</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={logsLoading}
            className="h-10 cursor-pointer gap-2 px-3 text-xs btn-surface"
          >
            <RefreshCw className={logsLoading ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>
      </div>

      {logsLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading deployment logs...
        </p>
      ) : logsError && logs.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-destructive">{logsError}</p>
          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            className="mt-3 rounded-lg border border-border px-4 py-2 text-xs text-foreground hover:bg-muted"
          >
            Try again
          </button>
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 flex size-11 items-center justify-center rounded-full ">
            <CircleDashed className="size-5 text-muted-foreground" />
          </div>

          <h3 className="text-sm font-medium text-foreground">No logs yet</h3>

          <p className="mt-1.5 text-xs text-muted-foreground">
            Logs appear when the first stage starts.
          </p>
        </div>
      ) : (
        <>
          {logsError && (
            <p className="mb-3 text-xs text-destructive">{logsError}</p>
          )}
          {streamStatus === "reconnecting" && !isTerminal && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="flex items-start gap-3">
                <RefreshCw className="mt-0.5 size-4 shrink-0 text-amber-500" />

                <div>
                  <p className="text-sm font-medium text-foreground">
                    Connection lost
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lastConnectedAt
                      ? `Last connected: ${formatLogDate(lastConnectedAt)}`
                      : "Trying to reconnect to the log stream."}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRefreshKey((value) => value + 1)}
                className="h-8 gap-2 text-xs"
              >
                <RefreshCw className="size-3.5" />
                Reconnect
              </Button>
            </div>
          )}
          <div
            ref={logContainerRef}
            onScroll={(event) => {
              const element = event.currentTarget;
              const isAtBottom =
                element.scrollHeight -
                  element.scrollTop -
                  element.clientHeight <
                48;

              setFollowingTail(isAtBottom);
            }}
            className="max-h-140 overflow-y-auto divide-y divide-border"
          >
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
                  </div>

                  <span className="text-xs tabular-nums text-muted-foreground">
                    {formatLogDate(log.timestamp)}
                  </span>
                </div>

                <p className="whitespace-pre-wrap wrap-break-word font-mono text-xs leading-relaxed text-foreground">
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
                onClick={() => void loadMoreLogs()}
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
