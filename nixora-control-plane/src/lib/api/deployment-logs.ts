import { apiRequest, ApiError } from "@/lib/api";

export type DeploymentLogSource = "build" | "runtime" | "orchestrator" | "all";

export type DeploymentLog = {
  id: string;
  sequence: number;
  timestamp: string;
  source: Exclude<DeploymentLogSource, "all">;
  level: string;
  message: string;
  trace_id: string | null;
  span_id: string | null;
  metadata: unknown;
};

export type DeploymentLogsResponse = {
  data: {
    logs: DeploymentLog[];
    pagination: {
      next_cursor: string | null;
      has_more: boolean;
    };
  };
};

type FetchDeploymentLogsOptions = {
  source?: DeploymentLogSource;
  cursor?: string | null;
  limit?: number;
};

export async function fetchDeploymentLogs(
  deploymentId: string,
  options: FetchDeploymentLogsOptions = {},
): Promise<DeploymentLogsResponse> {
  const params = new URLSearchParams({
    source: options.source ?? "all",
    limit: String(options.limit ?? 100),
  });

  if (options.cursor) {
    params.set("cursor", options.cursor);
  }

  return apiRequest<DeploymentLogsResponse>(
    `/v1/deployments/${encodeURIComponent(deploymentId)}/logs?${params.toString()}`,
  );
}

type StreamDeploymentLogsOptions = {
  source: DeploymentLogSource;
  lastEventId: string | null;
  signal: AbortSignal;
  onLog: (log: DeploymentLog) => void;
  onOpen?: () => void;
};

export async function streamDeploymentLogs(
  deploymentId: string,
  options: StreamDeploymentLogsOptions,
): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("API URL is not configured.");
  }

  const accessToken = sessionStorage.getItem("access_token");

  if (!accessToken) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const params = new URLSearchParams({
    source: options.source,
  });

  const headers = new Headers({
    Accept: "text/event-stream",
    Authorization: `Bearer ${accessToken}`,
  });

  if (options.lastEventId) {
    headers.set("Last-Event-ID", options.lastEventId);
  }

  const response = await fetch(
    `${baseUrl.replace(/\/+$/, "")}/v1/deployments/${encodeURIComponent(deploymentId)}/logs/stream?${params}`,
    {
      method: "GET",
      headers,
      signal: options.signal,
    },
  );

  if (!response.ok) {
    const responseText = await response.text();

    let data: unknown = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = responseText;
    }

    const errorData =
      typeof data === "object" && data !== null
        ? (data as {
            message?: string;
            code?: string;
            error?: string | { message?: string; code?: string };
          })
        : {};

    const nestedError =
      typeof errorData.error === "object" && errorData.error !== null
        ? errorData.error
        : undefined;

    const message =
      nestedError?.message ||
      errorData.message ||
      (typeof errorData.error === "string" ? errorData.error : undefined) ||
      `Stream request failed with status ${response.status}`;

    throw new ApiError(
      message,
      response.status,
      data,
      nestedError?.code || errorData.code,
    );
  }

  if (!response.body) {
    throw new Error("The log stream returned an empty response.");
  }
  options.onOpen?.();

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, "\n");

      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        let eventName = "";
        let eventData = "";

        for (const line of frame.split("\n")) {
          if (line.startsWith("event:")) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            eventData += line.slice(5).trim();
          }
        }

        if (eventName !== "log.line" || !eventData) continue;

        try {
          const log = JSON.parse(eventData) as DeploymentLog;
          options.onLog(log);
        } catch {
          // Ignore malformed stream events.
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
