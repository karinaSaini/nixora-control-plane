"use client";

import { useEffect, useRef, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { apiRequest } from "@/lib/api";

type GitHubConnection = {
  connection_id: string;
  account_login: string;
  status: string;
};

type CallbackResponse = GitHubConnection | { data: GitHubConnection };

export default function GitHubCallbackPage() {
  const requestStarted = useRef(false);

  const [loading, setLoading] = useState(true);
  const [connection, setConnection] = useState<GitHubConnection | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (requestStarted.current) return;
    requestStarted.current = true;

    const completeInstallation = async () => {
      const params = new URLSearchParams(window.location.search);

      const state = params.get("state");
      const installationId = params.get("installation_id");

      if (!state || !installationId) {
        setError("GitHub installation details are missing.");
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

        setConnection(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to complete GitHub connection.",
        );
      } finally {
        setLoading(false);
      }
    };

    completeInstallation();
  }, []);

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 sm:p-8">
            {loading ? (
              <div className="space-y-3 text-center">
                <div className="mx-auto size-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
                <h1 className="text-lg font-semibold">Connecting GitHub...</h1>
                <p className="text-sm text-muted-foreground">
                  Verifying your GitHub installation with Nixora.
                </p>
              </div>
            ) : connection ? (
              <div className="space-y-5 text-center">
                <h1 className="text-xl font-semibold">GitHub connected</h1>

                <p className="text-sm text-muted-foreground">
                  Your GitHub installation was successfully connected.
                </p>

                <div className="space-y-3 rounded-xl border border-border p-4 text-left">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      GitHub account
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      @{connection.account_login}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="mt-1 text-sm font-medium">
                      {connection.status}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Connection ID
                    </p>
                    <p className="mt-1 break-all font-mono text-xs">
                      {connection.connection_id}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <h1 className="text-xl font-semibold">
                  GitHub connection failed
                </h1>

                <p className="text-sm text-muted-foreground">{error}</p>

                <p className="text-xs text-muted-foreground">
                  Please return to Nixora and start a new connection.
                </p>
              </div>
            )}
          </div>
        </main>

        
      </div>
    </AppLayout>
  );
}
