import { ApiError } from "@/lib/api";

export type DeploymentStreamEvent = {
  event_id: string;
  sequence: number;
  deployment_id: string;
  type: string;
  from_status: string | null;
  to_status: string | null;
  payload: Record<string, unknown>;
  created_at: string | null;
};

type StreamDeploymentEventsOptions = {
  lastEventId: string | null;
  signal: AbortSignal;
  onEvent: (event: DeploymentStreamEvent) => void;
  onOpen?: () => void;
};

export async function streamDeploymentEvents(
  deploymentId: string,
  options: StreamDeploymentEventsOptions,
): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("API URL is not configured.");
  }

  const accessToken = sessionStorage.getItem("access_token");

  if (!accessToken) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const headers = new Headers({
    Accept: "text/event-stream",
    Authorization: `Bearer ${accessToken}`,
  });

  if (options.lastEventId) {
    headers.set("Last-Event-ID", options.lastEventId);
  }

  const response = await fetch(
    `${baseUrl.replace(/\/+$/, "")}/v1/deployments/${encodeURIComponent(deploymentId)}/stream`,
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
    throw new Error("The deployment event stream returned an empty response.");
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

        if (!eventData) continue;

        try {
          const event = JSON.parse(eventData) as DeploymentStreamEvent;

          options.onEvent({
            ...event,
            type: eventName || event.type,
          });
        } catch {
          // Ignore malformed stream events.
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
