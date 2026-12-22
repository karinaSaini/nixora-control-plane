"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/app-layout";
import { apiRequest } from "@/lib/api";

import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  GitBranch,
  LockKeyhole,
  RefreshCw,
  TriangleAlert,
  UserRound,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type GitHubConnection = {
  connection_id: string;
  account_login: string;
  status: string;
};

type CallbackResponse = GitHubConnection | { data: GitHubConnection };

type CallbackStatus =
  | "connected"
  | "cancelled"
  | "expired"
  | "already-connected"
  | "unauthorized"
  | "admin-required"
  | "unavailable"
  | "session-ended"
  | "rate-limited";

const GITHUB_INSTALL_STATUS_KEY = "github_install_status";
const GITHUB_INSTALL_RESULT_KEY = "github_install_result";

function getErrorStatus(error: unknown): CallbackStatus {
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (
    message.includes("429") ||
    message.includes("too many") ||
    message.includes("rate limit")
  ) {
    return "rate-limited";
  }

  if (message.includes("expired") || message.includes("state_expired")) {
    return "expired";
  }

  if (
    message.includes("already connected") ||
    message.includes("already_connected")
  ) {
    return "already-connected";
  }

  if (
    message.includes("admin") ||
    message.includes("owner") ||
    message.includes("organization permission")
  ) {
    return "admin-required";
  }

  if (
    message.includes("401") ||
    message.includes("bearer_token") ||
    message.includes("session")
  ) {
    return "session-ended";
  }

  if (
    message.includes("403") ||
    message.includes("unauthorized") ||
    message.includes("not authorized") ||
    message.includes("forbidden")
  ) {
    return "unauthorized";
  }

  if (
    message.includes("network") ||
    message.includes("failed to fetch") ||
    message.includes("500") ||
    message.includes("502") ||
    message.includes("503") ||
    message.includes("504")
  ) {
    return "unavailable";
  }

  return "cancelled";
}

function getErrorContent(status: CallbackStatus) {
  const content: Record<
    Exclude<CallbackStatus, "connected">,
    {
      title: string;
      description: string;
      tone: "danger" | "warning" | "info" | "neutral";
    }
  > = {
    cancelled: {
      title: "Connection couldn't be completed",
      description:
        "The installation was cancelled or the link was invalid. Start the connection again.",
      tone: "danger",
    },
    expired: {
      title: "Installation link expired",
      description:
        "The installation link expired after 10 minutes. Start again to connect.",
      tone: "warning",
    },
    "already-connected": {
      title: "GitHub is already connected",
      description:
        "Refresh to load the current connection. A second installation isn't needed.",
      tone: "info",
    },
    unauthorized: {
      title: "This GitHub account can't use that installation",
      description:
        "Sign in to GitHub with the account that installed Nixora, or choose the correct account, then try again.",
      tone: "warning",
    },
    "admin-required": {
      title: "Admin required",
      description:
        "Only organization owners and admins can connect GitHub. Ask an admin to connect it, then choose GitHub when you deploy.",
      tone: "neutral",
    },
    unavailable: {
      title: "GitHub is temporarily unavailable",
      description:
        "GitHub is temporarily unavailable. Try again in a moment, you may need to start a fresh connection.",
      tone: "warning",
    },
    "session-ended": {
      title: "Your session ended",
      description: "Sign in again. Your place in the connection flow is kept.",
      tone: "neutral",
    },
    "rate-limited": {
      title: "Too many attempts",
      description: "Try connecting again in 30 seconds.",
      tone: "warning",
    },
  };

  return content[status as Exclude<CallbackStatus, "connected">];
}

function GitHubIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} fill-current`}
      aria-hidden="true"
    >
      <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.77 2.02 3.2 1.55.1-.72.4-1.2.72-1.48-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.41.36.77 1.04.77 2.1v3.1c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
    </svg>
  );
}

function GitHubHeader({ status }: { status: CallbackStatus }) {
  const badgeStyles: Record<CallbackStatus, string> = {
    connected: "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
    cancelled: "border-destructive/20 bg-destructive/10 text-destructive",
    expired: "border-amber-500/20 bg-amber-500/10 text-amber-500",
    "already-connected": "border-blue-500/20 bg-blue-500/10 text-blue-500",
    unauthorized: "border-amber-500/20 bg-amber-500/10 text-amber-500",
    "admin-required": "border-border bg-muted text-muted-foreground",
    unavailable: "border-amber-500/20 bg-amber-500/10 text-amber-500",
    "session-ended": "border-border bg-muted text-muted-foreground",
    "rate-limited": "border-amber-500/20 bg-amber-500/10 text-amber-500",
  };

  const labels: Record<CallbackStatus, string> = {
    connected: "Connected",
    cancelled: "Action required",
    expired: "Expired",
    "already-connected": "Already connected",
    unauthorized: "Not authorized",
    "admin-required": "Admin required",
    unavailable: "Unavailable",
    "session-ended": "Session ended",
    "rate-limited": "Too many attempts",
  };

  return (
    <CardHeader className="flex flex-col gap-4 border-b border-border/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground">
          <GitHubIcon className="size-5" />
        </div>

        <div className="min-w-0 space-y-1">
          <CardTitle className="text-base font-semibold tracking-tight">
            GitHub
          </CardTitle>
          <p className="text-xs leading-5 text-muted-foreground">
            GitHub App installation · organization-wide
          </p>
        </div>
      </div>

      <Badge
        variant="secondary"
        className={`w-fit shrink-0 gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${badgeStyles[status]}`}
      >
        {status === "connected" ? (
          <CheckCircle2 className="size-3.5" />
        ) : status === "admin-required" ? (
          <LockKeyhole className="size-3.5" />
        ) : status === "unavailable" ? (
          <TriangleAlert className="size-3.5" />
        ) : status === "expired" || status === "unauthorized" ? (
          <Clock3 className="size-3.5" />
        ) : (
          <AlertCircle className="size-3.5" />
        )}
        {labels[status]}
      </Badge>
    </CardHeader>
  );
}

function StateNotice({
  status,
  onRestart,
  onSignIn,
  onRefresh,
}: {
  status: CallbackStatus;
  onRestart: () => void;
  onSignIn: () => void;
  onRefresh: () => void;
}) {
  const content = getErrorContent(status);

  const tones = {
    danger: "border-destructive/25 bg-destructive/[0.05]",
    warning: "border-amber-500/25 bg-amber-500/[0.05]",
    info: "border-blue-500/25 bg-blue-500/[0.05]",
    neutral: "border-border bg-muted/30",
  };

  const iconTones = {
    danger: "text-destructive bg-destructive/10",
    warning: "text-amber-500 bg-amber-500/10",
    info: "text-blue-500 bg-blue-500/10",
    neutral: "text-muted-foreground bg-muted",
  };

  const titleTones = {
    danger: "text-destructive",
    warning: "text-amber-500",
    info: "text-blue-500",
    neutral: "text-foreground",
  };

  const icon =
    status === "cancelled" ? (
      <XCircle className="size-4" />
    ) : status === "already-connected" ? (
      <GitHubIcon className="size-4" />
    ) : status === "session-ended" ? (
      <UserRound className="size-4" />
    ) : status === "unavailable" ? (
      <TriangleAlert className="size-4" />
    ) : (
      <Clock3 className="size-4" />
    );

  return (
    <div
      className={`flex flex-col gap-4 rounded-xl border p-4 sm:p-5 ${tones[content.tone]}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconTones[content.tone]}`}
        >
          {icon}
        </div>

        <div className="min-w-0 space-y-1">
          <p className={`text-sm font-semibold ${titleTones[content.tone]}`}>
            {content.title}
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            {content.description}
          </p>
        </div>
      </div>

      <div className="shrink-0 self-start">
        {status === "session-ended" ? (
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full btn-surface cursor-pointer sm:w-auto min-w-22"
            onClick={onSignIn}
          >
            Sign in
          </Button>
        ) : status === "already-connected" ? (
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full gap-2 btn-surface cursor-pointer sm:w-auto min-w-25"
            onClick={onRefresh}
          >
            <RefreshCw className="size-4" />
            Refresh
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full btn-surface cursor-pointer sm:w-auto min-w-40"
            onClick={onRestart}
          >
            {status === "rate-limited" ? (
              <>
                <GitHubIcon className="mr-2 size-4" />
                Connect GitHub
              </>
            ) : (
              "Restart connection"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function GitHubCallbackPage() {
  const router = useRouter();
  const requestStarted = useRef(false);

  const [loading, setLoading] = useState(true);
  const [connection, setConnection] = useState<GitHubConnection | null>(null);
  const [errorStatus, setErrorStatus] = useState<CallbackStatus | null>(null);
  const [showSupportDetails, setShowSupportDetails] = useState(false);

  useEffect(() => {
    if (requestStarted.current) return;
    requestStarted.current = true;

    const completeInstallation = async () => {
      const params = new URLSearchParams(window.location.search);

      const state = params.get("state");
      const installationId = params.get("installation_id");
      const githubError = params.get("error");

      // Save the result against this exact callback URL.
      // This prevents the one-time backend callback from running again on refresh.
      const callbackCacheKey = `github_callback_outcome:${window.location.search || "no-query"}`;

      const publishFailure = (status: CallbackStatus) => {
        localStorage.removeItem(GITHUB_INSTALL_RESULT_KEY);
        localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, status);

        sessionStorage.setItem(callbackCacheKey, JSON.stringify({ status }));

        setErrorStatus(status);
      };

      // Restore the saved result if this callback URL has already been verified.
      const cachedOutcome = sessionStorage.getItem(callbackCacheKey);

      if (cachedOutcome) {
        try {
          const cached = JSON.parse(cachedOutcome) as {
            status?: CallbackStatus;
            connection?: GitHubConnection;
          };

          if (
            cached.status === "connected" &&
            cached.connection &&
            typeof cached.connection.connection_id === "string" &&
            cached.connection.connection_id.trim() &&
            typeof cached.connection.account_login === "string" &&
            cached.connection.account_login.trim() &&
            typeof cached.connection.status === "string" &&
            cached.connection.status.trim()
          ) {
            setConnection(cached.connection);

            localStorage.setItem(
              GITHUB_INSTALL_RESULT_KEY,
              JSON.stringify(cached.connection),
            );
            localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "connected");

            setLoading(false);
            return;
          }

          const validStatuses: CallbackStatus[] = [
            "cancelled",
            "expired",
            "already-connected",
            "unauthorized",
            "admin-required",
            "unavailable",
            "session-ended",
            "rate-limited",
          ];

          if (cached.status && validStatuses.includes(cached.status)) {
            localStorage.removeItem(GITHUB_INSTALL_RESULT_KEY);
            localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, cached.status);

            setErrorStatus(cached.status);
            setLoading(false);
            return;
          }
        } catch {
          // Invalid cached data should not prevent a fresh verification.
          sessionStorage.removeItem(callbackCacheKey);
        }
      }

      if (githubError || !state || !installationId) {
        publishFailure("cancelled");
        setLoading(false);
        return;
      }

      try {
        const query = new URLSearchParams({
          state,
          installation_id: installationId,
        });

        const response = await apiRequest<CallbackResponse>(
          `/v1/source-providers/github/callback?${query.toString()}`,
          { method: "GET" },
        );

        const result = "data" in response ? response.data : response;

        if (
          !result ||
          typeof result.connection_id !== "string" ||
          !result.connection_id.trim() ||
          typeof result.account_login !== "string" ||
          !result.account_login.trim() ||
          typeof result.status !== "string" ||
          !result.status.trim()
        ) {
          throw new Error("The GitHub connection response was invalid.");
        }

        const validConnection: GitHubConnection = {
          connection_id: result.connection_id,
          account_login: result.account_login,
          status: result.status,
        };

        setConnection(validConnection);

        // Cache only after successful backend verification.
        sessionStorage.setItem(
          callbackCacheKey,
          JSON.stringify({
            status: "connected",
            connection: validConnection,
          }),
        );

        localStorage.setItem(
          GITHUB_INSTALL_RESULT_KEY,
          JSON.stringify(validConnection),
        );
        localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "connected");
      } catch (err) {
        publishFailure(getErrorStatus(err));
      } finally {
        setLoading(false);
      }
    };

    completeInstallation();
  }, []);

  const restart = () => {
    localStorage.removeItem(GITHUB_INSTALL_RESULT_KEY);
    localStorage.removeItem("github_install_expires_at");
    localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "opening");

    // Clear old callback outcomes before starting a fresh installation.
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith("github_callback_outcome:"))
      .forEach((key) => sessionStorage.removeItem(key));

    router.push("/organization/sources/github/opening");
  };

  const showFullCard =
    connection !== null ||
    errorStatus === "expired" ||
    errorStatus === "admin-required" ||
    errorStatus === "unavailable";

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-2xl">
            {loading ? (
              <Card className="overflow-hidden bg-card p-0">
                <CardHeader className="flex flex-col gap-4 border-b border-border/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground">
                      <GitHubIcon className="size-5" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <CardTitle className="text-base font-semibold tracking-tight">
                        GitHub
                      </CardTitle>
                      <p className="text-xs leading-5 text-muted-foreground">
                        GitHub App installation · organization-wide
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant="secondary"
                    className="w-fit shrink-0 gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-500"
                  >
                    <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Verifying installation
                  </Badge>
                </CardHeader>

                <CardContent className="space-y-5 px-5 py-6 text-center sm:px-7 sm:py-7">
                  <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                    <GitBranch className="size-5" />
                  </div>

                  <div className="space-y-2">
                    <h1 className="text-base font-semibold tracking-tight">
                      Verifying your GitHub installation
                    </h1>
                    <p className="text-sm leading-6 text-muted-foreground">
                      Please wait while Nixora verifies your GitHub
                      installation.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : connection ? (
              <Card className="overflow-hidden bg-card p-0">
                <GitHubHeader status="connected" />

                <CardContent className="space-y-6 px-5 py-5 sm:px-7 sm:py-7">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl text-[#45D483]">
                      <CheckCircle2 className="size-5" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h3 className="text-base font-semibold tracking-tight">
                        GitHub connected
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Your GitHub account is ready to use.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-border">
                    {[
                      ["GitHub account", `@${connection.account_login}`],
                      ["Status", connection.status],
                    ].map(([label, value], index) => (
                      <div
                        key={label}
                        className={`grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-2 sm:items-center sm:gap-4 ${
                          index !== 1 ? "border-b border-border" : ""
                        }`}
                      >
                        <span className="text-xs text-muted-foreground">
                          {label}
                        </span>
                        <span className="wrap-break-word text-sm font-medium sm:text-right">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-6 sm:flex-row">
                    <Button
                      type="button"
                      className="h-10 w-full btn-primary sm:w-auto min-w-40 cursor-pointer"
                      onClick={() =>
                        router.push("/deployments/new/github-source")
                      }
                    >
                      Browse repositories
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      className="h-10 w-full btn-surface sm:w-auto min-w-40 cursor-pointer"
                      onClick={() => router.push("/deployments/new")}
                    >
                      Back to deployment
                    </Button>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() => setShowSupportDetails(!showSupportDetails)}
                      className="flex min-h-9 w-full items-center justify-between gap-3 rounded-md text-left text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-expanded={showSupportDetails}
                    >
                      Support details · connection ID
                      <ChevronDown
                        className={`size-4 shrink-0 transition-transform duration-200 ${
                          showSupportDetails ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {showSupportDetails && (
                      <div className="mt-3 rounded-xl border border-border bg-muted/30 p-4">
                        <p className="text-xs text-muted-foreground">
                          Connection ID
                        </p>
                        <p className="mt-1.5 break-all font-mono text-xs">
                          {connection.connection_id}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : errorStatus && showFullCard ? (
              <Card className="overflow-hidden bg-card p-0">
                <GitHubHeader status={errorStatus} />
                <CardContent className="space-y-4 px-5 py-5 sm:px-7 sm:py-7">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {getErrorContent(errorStatus).description}
                  </p>

                  {errorStatus === "expired" ||
                  errorStatus === "unavailable" ? (
                    <Button
                      type="button"
                      onClick={restart}
                      className="h-10 w-full btn-primary sm:w-auto cursor-pointer"
                    >
                      {errorStatus === "expired" ? (
                        "Restart connection"
                      ) : (
                        <>
                          <RefreshCw className="mr-2 size-4" />
                          Retry
                        </>
                      )}
                    </Button>
                  ) : (
                    <p className="text-sm leading-6 text-muted-foreground">
                      Ask an organization admin to connect GitHub, then choose
                      GitHub when you deploy.
                    </p>
                  )}
                </CardContent>
              </Card>
            ) : errorStatus ? (
              <StateNotice
                status={errorStatus}
                onRestart={restart}
                onSignIn={() => router.push("/sign-in")}
                onRefresh={() => router.push("/organization/settings")}
              />
            ) : null}
          </div>
        </main>
      </div>
    </AppLayout>
  );
}
