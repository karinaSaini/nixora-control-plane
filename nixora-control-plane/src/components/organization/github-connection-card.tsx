"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import {
  ExternalLink,
  LockKeyhole,
  CircleDashed,
  ChevronDown,
  CircleCheck,
} from "lucide-react";

interface GitHubConnection {
  connection_id: string;
  account_login: string;
  status: string;
}

interface GitHubConnectionsResponse {
  data: {
    connections: GitHubConnection[];
  };
}

export function GitHubConnectionCard() {
  const [showSupportDetails, setShowSupportDetails] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [connection, setConnection] = useState<GitHubConnection | null>(null);

  const router = useRouter();

  const connected = connection?.status === "active";

  useEffect(() => {
    let cancelled = false;

    async function loadConnection() {
      const accessToken = sessionStorage.getItem("access_token");

      if (!accessToken) {
        router.replace("/sign-in");
        return;
      }

      try {
        const response = await apiRequest<GitHubConnectionsResponse>(
          "/v1/source-providers/github/connections",
          { method: "GET" },
        );

        if (cancelled) return;

        const activeConnection = response.data.connections.find(
          (item) => item.status === "active",
        );

        setConnection(activeConnection ?? null);
      } catch (error) {
        if (cancelled) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load GitHub connection.",
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadConnection();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleConnectClick = () => {
    if (isConnecting) return;

    setConnectionError("");

    const githubWindow = window.open(
      "/organization/sources/github/opening",
      "_blank",
    );

    if (!githubWindow) {
      setConnectionError(
        "Please allow pop-ups to continue with GitHub installation.",
      );
      return;
    }

    setIsConnecting(true);

    router.push("/organization/sources/github/install");
  };

  return (
    <Card
      data-onboarding="github-connection"
      className="h-full min-w-0 overflow-hidden rounded-xl border-border bg-card shadow-none"
    >
      <CardHeader className="flex flex-col gap-4 px-4 pt-5 pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6 sm:pt-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50 text-card-foreground sm:size-11">
            <svg
              viewBox="0 0 24 24"
              className="size-5 fill-current sm:size-6"
              aria-hidden="true"
            >
              <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.77 2.02 3.2 1.55.1-.72.4-1.2.72-1.48-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.41.36.77 1.04.77 2.1v3.1c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
            </svg>
          </div>

          <div className="min-w-0 space-y-1">
            <CardTitle className="text-base font-semibold tracking-tight text-card-foreground">
              GitHub
            </CardTitle>

            <p className="text-xs leading-5 text-muted-foreground">
              GitHub App installation · organization-wide
            </p>
          </div>
        </div>
        <Badge
          variant="secondary"
          className={
            connected && !isLoading
              ? "mt-0.5 shrink-0 gap-1.5 border-transparent bg-[#45D483]/10 text-[#45D483]"
              : "mt-0.5 shrink-0 gap-1.5 border-transparent bg-muted text-muted-foreground"
          }
        >
          {isLoading ? (
            <>
              <CircleDashed className="size-3.5 animate-spin" />
              Checking...
            </>
          ) : connected ? (
            <>
              <CircleCheck className="size-3.5" />
              Active
            </>
          ) : (
            <>
              <CircleDashed className="size-3.5" />
              Not connected
            </>
          )}
        </Badge>
      </CardHeader>

      <CardContent className="min-w-0 space-y-5 px-4 pt-5 pb-5 sm:space-y-5 sm:px-6 sm:pt-6 sm:pb-6">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">
            Checking GitHub connection...
          </p>
        ) : connected ? (
          <>
            {/* Connected account details */}
            <div className="grid min-w-0 grid-cols-1 gap-4 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5 sm:p-5">
              <div className="min-w-0 space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  GitHub account
                </p>

                <p className="break-all text-sm font-medium text-card-foreground">
                  @{connection?.account_login ?? "—"}
                </p>
              </div>

              <div className="min-w-0 space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Nixora organization
                </p>

                <p className="wrap-break-word text-sm font-medium text-card-foreground">
                  Current organization
                </p>
              </div>

              <div className="min-w-0 space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Status
                </p>

                <p className="text-sm font-medium text-card-foreground">
                  {connection?.status ?? "—"}
                </p>
              </div>
            </div>

            {/* Repository action */}
            <Button
              type="button"
              onClick={() =>
                router.push("/deployments/new/github-source?mode=browse")
              }
              className="btn-surface h-10 w-full cursor-pointer sm:w-auto"
            >
              Browse repositories
            </Button>

            {/* Support details */}
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setShowSupportDetails(!showSupportDetails)}
                className="flex w-full items-center justify-between gap-3 text-left"
                aria-expanded={showSupportDetails}
              >
                <span className="wrap-break-word text-xs leading-5 text-muted-foreground">
                  Support details · connection ID
                </span>

                <ChevronDown
                  className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                    showSupportDetails ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showSupportDetails && (
                <div className="mt-3 rounded-lg border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Connection ID</p>
                  <p className="mt-1 break-all text-xs font-medium text-card-foreground">
                    {connection?.connection_id ?? "—"}
                  </p>
                </div>
              )}
            </div>

            {/* Repository access information */}
            <div className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-muted/30 p-4">
              <svg
                viewBox="0 0 24 24"
                className="mt-0.5 size-4 shrink-0 fill-current text-muted-foreground"
                aria-hidden="true"
              >
                <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.77 2.02 3.2 1.55.1-.72.4-1.2.72-1.48-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.41.36.77 1.04.77 2.1v3.1c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
              </svg>
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-card-foreground">
                  Repository access is managed on GitHub
                </p>

                <p className="text-sm leading-6 text-muted-foreground">
                  To change which repositories Nixora can read, or to remove the
                  app, update the installation on GitHub.
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            {loadError && (
              <p className="text-sm leading-6 text-destructive" role="alert">
                {loadError}
              </p>
            )}
            {/* Connection description */}
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Install the Nixora GitHub App and choose which repositories Nixora
              can read. You&apos;ll pick repository access on github.com.
            </p>

            {/* Access information */}
            <div className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-muted/30 p-4">
              <LockKeyhole className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

              <p className="min-w-0 text-sm leading-6 text-muted-foreground">
                Only organization owners and admins can connect. Nixora never
                asks for a GitHub password or token.
              </p>
            </div>

            {/* Connection action */}
            <Button
              type="button"
              onClick={handleConnectClick}
              disabled={isConnecting}
              className="btn-primary h-10 w-full cursor-pointer gap-2 sm:w-auto"
            >
              {isConnecting ? (
                <>
                  <CircleDashed className="size-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Connect GitHub
                  <ExternalLink className="size-4" />
                </>
              )}
            </Button>

            {connectionError && (
              <p className="text-sm leading-6 text-destructive" role="alert">
                {connectionError}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
