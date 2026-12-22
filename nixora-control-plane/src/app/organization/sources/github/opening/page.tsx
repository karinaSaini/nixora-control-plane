"use client";

import { useEffect, useState } from "react";
import { CircleDashed, ExternalLink, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api";

type GitHubInstallResponse = {
  installation_url: string;
  expires_in: number;
};

const GITHUB_INSTALL_EXPIRES_AT_KEY = "github_install_expires_at";
const GITHUB_INSTALL_STATUS_KEY = "github_install_status";

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.77 2.02 3.2 1.55.1-.72.4-1.2.72-1.48-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.41.36.77 1.04.77 2.1v3.1c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
    </svg>
  );
}

export default function GitHubOpeningPage() {
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function startInstallation() {
      try {
        // Clear data from any previous installation attempt.
        localStorage.removeItem(GITHUB_INSTALL_EXPIRES_AT_KEY);
        localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "opening");

        const response = await apiRequest<
          GitHubInstallResponse | { data: GitHubInstallResponse }
        >("/v1/source-providers/github/connections/install", {
          method: "POST",
        });

        if (!active) return;

        const result = "data" in response ? response.data : response;

        if (
          !result?.installation_url ||
          !result?.expires_in ||
          result.expires_in <= 0 ||
          !result.installation_url.startsWith("https://")
        ) {
          throw new Error("A valid GitHub installation URL was not returned.");
        }

        // Store the backend-provided expiry timestamp.
        // localStorage is shared between tabs on the same origin.
        const expiresAt = Date.now() + result.expires_in * 1000;

        localStorage.setItem(GITHUB_INSTALL_EXPIRES_AT_KEY, String(expiresAt));

        localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "waiting");

        await new Promise((resolve) => setTimeout(resolve, 3000));

        if (!active) return;

        window.location.replace(result.installation_url);
      } catch (err) {
        if (!active) return;

        localStorage.setItem(GITHUB_INSTALL_STATUS_KEY, "unavailable");
        localStorage.removeItem(GITHUB_INSTALL_EXPIRES_AT_KEY);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to open GitHub. Please try again.",
        );
      }
    }

    startInstallation();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-[calc(100dvh-64px)] items-center justify-center px-4 py-8">
      <Card className="w-full max-w-2xl overflow-hidden bg-card p-0">
        <CardHeader className="flex flex-col gap-4 border-b border-border/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 text-foreground">
              <GitHubIcon />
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
            className={`w-fit shrink-0 gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              error
                ? "border-destructive/20 bg-destructive/10 text-destructive"
                : "border-blue-500/20 bg-blue-500/10 text-blue-500"
            }`}
          >
            {error ? (
              <AlertCircle className="size-3.5" />
            ) : (
              <CircleDashed className="size-3.5 animate-spin" />
            )}
            {error ? "Unavailable" : "Opening GitHub"}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-5 px-5 py-5 sm:px-7 sm:py-7">
          {error ? (
            <>
              <p className="text-sm leading-6 text-destructive">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="text-sm font-medium text-foreground underline underline-offset-4"
              >
                Try again
              </button>
            </>
          ) : (
            <>
              <p className="text-sm leading-6 text-muted-foreground">
                Continue on github.com to choose an account and repository
                access.
              </p>

              <button
                type="button"
                disabled
                className="inline-flex h-10 items-center gap-2 rounded-md btn-primary px-4 text-sm font-medium"
              >
                <CircleDashed className="size-4 animate-spin" />
                Opening GitHub...
              </button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
