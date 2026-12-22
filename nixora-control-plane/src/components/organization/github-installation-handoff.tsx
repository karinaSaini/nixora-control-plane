"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  CircleDashed,
  Clock3,
  ExternalLink,
  RefreshCw,
  UserRound,
  ChevronDown,
  LockKeyhole,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type HandoffStatus =
  | "opening"
  | "waiting"
  | "connected"
  | "cancelled"
  | "expired"
  | "already-connected"
  | "unauthorized"
  | "admin-required"
  | "unavailable"
  | "session-ended"
  | "rate-limited";

type GitHubConnection = {
  connection_id: string;
  account_login: string;
  status: string;
};

const GITHUB_INSTALL_EXPIRES_AT_KEY = "github_install_expires_at";
const GITHUB_INSTALL_STATUS_KEY = "github_install_status";
const GITHUB_INSTALL_RESULT_KEY = "github_install_result";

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

function GitHubHeader({ status }: { status: HandoffStatus }) {
  const badgeStyles: Record<HandoffStatus, string> = {
    opening: "border-blue-500/20 bg-blue-500/10 text-blue-500",
    waiting: "border-blue-500/20 bg-blue-500/10 text-blue-500",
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

  const labels: Record<HandoffStatus, string> = {
    opening: "Opening GitHub",
    waiting: "Waiting for callback",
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

  const isLoading = status === "opening" || status === "waiting";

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
        {isLoading ? (
          <CircleDashed className="size-3.5 animate-spin" />
        ) : status === "connected" ? (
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

function InfoNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/4 p-4 sm:p-5">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
        <ExternalLink className="size-4" />
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function StateNotice({
  icon,
  title,
  description,
  tone = "neutral",
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  tone?: "danger" | "warning" | "info" | "neutral";
  action: React.ReactNode;
}) {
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

  return (
    <div
      className={`flex flex-col gap-4 rounded-xl border p-4 sm:p-5 ${tones[tone]}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconTones[tone]}`}
        >
          {icon}
        </div>

        <div className="min-w-0 space-y-1">
          <p className={`text-sm font-semibold ${titleTones[tone]}`}>{title}</p>
          <p className="text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <div className="shrink-0 self-start">{action}</div>
    </div>
  );
}

export function GitHubInstallationHandoff() {
  const router = useRouter();

  const [status, setStatus] = useState<HandoffStatus>("opening");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [connection, setConnection] = useState<GitHubConnection | null>(null);
  const [showSupportDetails, setShowSupportDetails] = useState(false);

  // Read the shared installation state and successful callback result.
  useEffect(() => {
    const readConnectionResult = () => {
      const rawResult = localStorage.getItem(GITHUB_INSTALL_RESULT_KEY);

      if (!rawResult) return false;

      try {
        const result = JSON.parse(rawResult) as GitHubConnection;

        if (!result.connection_id || !result.account_login || !result.status) {
          return false;
        }

        setConnection(result);
        setStatus("connected");
        return true;
      } catch {
        return false;
      }
    };

    const readInstallationState = () => {
      // A successful callback always takes priority.
      if (readConnectionResult()) return;

      const sharedStatus = localStorage.getItem(GITHUB_INSTALL_STATUS_KEY);
      const storedExpiry = Number(
        localStorage.getItem(GITHUB_INSTALL_EXPIRES_AT_KEY),
      );

      if (sharedStatus === "cancelled") {
        setStatus("cancelled");
        return;
      }

      if (sharedStatus === "unavailable") {
        setStatus("unavailable");
        return;
      }

      if (
        sharedStatus === "waiting" &&
        Number.isFinite(storedExpiry) &&
        storedExpiry > 0
      ) {
        setExpiresAt(storedExpiry);

        if (storedExpiry <= Date.now()) {
          setStatus("expired");
          localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "expired");
          return;
        }

        setStatus("waiting");
        return;
      }

      if (sharedStatus === "expired") {
        setStatus("expired");
        return;
      }

      setStatus("opening");
    };

    readInstallationState();

    const handleStorageChange = (event: StorageEvent) => {
      if (
        event.key === GITHUB_INSTALL_RESULT_KEY ||
        event.key === GITHUB_INSTALL_STATUS_KEY ||
        event.key === GITHUB_INSTALL_EXPIRES_AT_KEY
      ) {
        readInstallationState();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Countdown is derived from the backend-provided expiry timestamp.
  useEffect(() => {
    if (status !== "waiting" || !expiresAt) return;

    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        setStatus("expired");
        localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "expired");
      }
    };

    updateCountdown();

    const timer = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(timer);
  }, [status, expiresAt]);

  const restart = () => {
    localStorage.removeItem(GITHUB_INSTALL_EXPIRES_AT_KEY);
    localStorage.removeItem(GITHUB_INSTALL_RESULT_KEY);
    localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "opening");

    setConnection(null);
    setExpiresAt(null);
    setRemainingSeconds(0);
    setStatus("opening");

    router.push("/organization/sources/github/opening");
  };

  const cancel = () => {
    localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "cancelled");
    setStatus("cancelled");
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  };

  const showGitHubCard = [
    "opening",
    "waiting",
    "connected",
    "expired",
    "admin-required",
    "unavailable",
  ].includes(status);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 sm:space-y-6">
      {showGitHubCard && (
        <Card className="overflow-hidden bg-card p-0">
          <GitHubHeader status={status} />

          <CardContent className="space-y-6 px-5 py-5 sm:px-7 sm:py-7">
            {status === "opening" && (
              <div className="space-y-5">
                <p className="text-sm leading-6 text-muted-foreground">
                  Continue on github.com to choose an account and repository
                  access.
                </p>

                <Button
                  type="button"
                  disabled
                  className="h-10 gap-2 px-4 btn-primary"
                >
                  <CircleDashed className="size-4 animate-spin" />
                  Opening GitHub...
                </Button>
              </div>
            )}

            {status === "waiting" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-base font-semibold tracking-tight">
                    Complete installation on GitHub
                  </h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Finish installing the app on GitHub, then return here. This
                    link expires in 10 minutes.
                  </p>
                </div>

                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-full gap-2 btn-surface sm:w-auto cursor-pointer"
                    onClick={() =>
                      window.open(
                        "/organization/sources/github/opening",
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    Open GitHub again
                    <ExternalLink className="size-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    className="h-10 w-full rounded-md text-muted-foreground sm:w-auto cursor-pointer"
                    onClick={cancel}
                  >
                    Cancel
                  </Button>
                </div>

                <InfoNotice>
                  <p className="text-sm font-medium text-blue-500">
                    You&apos;re continuing on github.com
                  </p>

                  <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-5 text-muted-foreground">
                      Choose the account and repositories there. When GitHub
                      finishes, come back to this tab.
                    </p>

                    <span className="w-fit shrink-0 rounded-md border border-blue-500/15 bg-blue-500/5 px-2.5 py-1.5 font-mono text-xs text-blue-500">
                      Expires in {formatTime(remainingSeconds)}
                    </span>
                  </div>
                </InfoNotice>
              </div>
            )}

            {status === "connected" && connection && (
              <div className="space-y-6">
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
                      router.push("/deployments/new/source/github")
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
              </div>
            )}

            {status === "expired" && (
              <div className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">
                  The installation link expired after 10 minutes. Start again to
                  connect.
                </p>

                <Button
                  type="button"
                  onClick={restart}
                  className="h-10 w-full btn-primary sm:w-auto cursor-pointer"
                >
                  Restart connection
                </Button>
              </div>
            )}

            {status === "admin-required" && (
              <p className="text-sm leading-6 text-muted-foreground">
                Only organization owners and admins can connect GitHub. Ask an
                admin to connect it, then choose GitHub when you deploy.
              </p>
            )}

            {status === "unavailable" && (
              <div className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">
                  GitHub is temporarily unavailable. Try again in a moment, you
                  may need to start a fresh connection.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  className="h-10 w-full gap-2 btn-surface sm:w-auto cursor-pointer min-w-25"
                  onClick={restart}
                >
                  <RefreshCw className="size-4" />
                  Retry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {status === "cancelled" && (
        <StateNotice
          tone="danger"
          icon={<XCircle className="size-4" />}
          title="Connection couldn't be completed"
          description="The installation was cancelled or the link was invalid. Start the connection again."
          action={
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full btn-surface cursor-pointer sm:w-auto min-w-40"
              onClick={restart}
            >
              Restart connection
            </Button>
          }
        />
      )}

      {status === "already-connected" && (
        <StateNotice
          tone="info"
          icon={<GitHubIcon className="size-4" />}
          title="GitHub is already connected"
          description="Refresh to load the current connection. A second installation isn't needed."
          action={
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full gap-2 btn-surface cursor-pointer sm:w-auto min-w-25"
              onClick={() => router.push("/organization/settings")}
            >
              <RefreshCw className="size-4" />
              Refresh
            </Button>
          }
        />
      )}

      {status === "unauthorized" && (
        <StateNotice
          tone="warning"
          icon={<Clock3 className="size-4" />}
          title="This GitHub account can't use that installation"
          description="Sign in to GitHub with the account that installed Nixora, or choose the correct account, then try again."
          action={
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full btn-surface cursor-pointer sm:w-auto min-w-40"
              onClick={restart}
            >
              Restart connection
            </Button>
          }
        />
      )}

      {status === "session-ended" && (
        <StateNotice
          tone="neutral"
          icon={<UserRound className="size-4" />}
          title="Your session ended"
          description="Sign in again. Your place in the connection flow is kept."
          action={
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full btn-surface cursor-pointer sm:w-auto min-w-22"
              onClick={() => router.push("/sign-in")}
            >
              Sign in
            </Button>
          }
        />
      )}

      {status === "rate-limited" && (
        <StateNotice
          tone="warning"
          icon={<Clock3 className="size-4" />}
          title="Too many attempts"
          description="Try connecting again in 30 seconds."
          action={
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full min-w-45 gap-2 btn-surface cursor-pointer sm:w-auto"
              onClick={restart}
            >
              <GitHubIcon className="size-4" />
              Connect GitHub
            </Button>
          }
        />
      )}
    </div>
  );
}
