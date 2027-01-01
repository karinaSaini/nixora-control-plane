"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";

import { apiRequest, ApiError } from "@/lib/api";
import { useTheme } from "@/components/providers/theme-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginResponse {
  data: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: { id: string; email: string };
  };
}

interface CurrentUserResponse {
  data: {
    user: { id: string; email: string; name: string | null };
    active_organization: {
      id: string;
      name: string;
      role: string;
    } | null;
  };
}

interface WorkOSCompletionResponse {
  data: { redirect_uri: string };
}

async function completeWorkOSHandoff(
  externalAuthId: string,
  accessToken: string,
): Promise<string> {
  const response = await apiRequest<WorkOSCompletionResponse>(
    "/v1/auth/workos/complete",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ external_auth_id: externalAuthId }),
    },
  );

  const redirectUri = response?.data?.redirect_uri;
  if (typeof redirectUri !== "string") {
    throw new Error("WorkOS returned an invalid sign-in continuation.");
  }

  let parsedRedirect: URL;
  try {
    parsedRedirect = new URL(redirectUri);
  } catch {
    throw new Error("WorkOS returned an invalid sign-in continuation.");
  }
  if (parsedRedirect.protocol !== "https:") {
    throw new Error("WorkOS returned an insecure sign-in continuation.");
  }

  return parsedRedirect.toString();
}

interface McpSignInFormProps {
  externalAuthId: string | null;
}

export function McpSignInForm({ externalAuthId }: McpSignInFormProps) {
  const { setAccountName } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [handoffFailed, setHandoffFailed] = useState(false);
  const handoffStarted = useRef(false);

  const continueWorkOSHandoff = useCallback(async (accessToken: string) => {
    if (!externalAuthId || handoffStarted.current) return;
    handoffStarted.current = true;
    setIsSubmitting(true);
    setError("");

    try {
      const redirectUri = await completeWorkOSHandoff(
        externalAuthId,
        accessToken,
      );
      window.location.assign(redirectUri);
    } catch {
      // WorkOS handoff IDs are single-use. Never retry this ID after a failure.
      setHandoffFailed(true);
      setError(
        "Could not complete this MCP sign-in request. Start a new connection from your MCP client and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [externalAuthId]);

  useEffect(() => {
    if (!externalAuthId) return;

    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.delete("external_auth_id");
    window.history.replaceState(
      window.history.state,
      "",
      `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
    );

    const accessToken = sessionStorage.getItem("access_token");
    if (!accessToken) return;

    const handoffTimer = window.setTimeout(() => {
      void continueWorkOSHandoff(accessToken);
    }, 0);
    return () => window.clearTimeout(handoffTimer);
  }, [continueWorkOSHandoff, externalAuthId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || handoffFailed || !externalAuthId) return;

    setError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const response = await apiRequest<LoginResponse>("/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, client_type: "web" }),
      });

      if (
        !response?.data?.access_token ||
        !response.data.refresh_token ||
        !response.data.user?.id
      ) {
        throw new Error("Unexpected login response. Please try again.");
      }

      sessionStorage.setItem("access_token", response.data.access_token);
      sessionStorage.setItem("refresh_token", response.data.refresh_token);
      sessionStorage.setItem("user_id", response.data.user.id);
      sessionStorage.setItem(
        "session_expires_at",
        String(Date.now() + response.data.expires_in * 1000),
      );

      const userResponse = await apiRequest<CurrentUserResponse>(
        `/v1/auth/me?user_id=${encodeURIComponent(response.data.user.id)}`,
      );
      const userName =
        userResponse.data.user.name?.trim() ||
        userResponse.data.user.email.split("@")[0] ||
        "Account";
      setAccountName(userName);

      const activeOrganization = userResponse.data.active_organization;
      sessionStorage.removeItem("active_organization_id");
      sessionStorage.removeItem("active_organization_name");
      sessionStorage.removeItem("active_organization_role");
      if (activeOrganization) {
        sessionStorage.setItem("active_organization_id", activeOrganization.id);
        sessionStorage.setItem("active_organization_name", activeOrganization.name);
        sessionStorage.setItem("active_organization_role", activeOrganization.role);
      }

      window.dispatchEvent(new Event("session-updated"));
      await continueWorkOSHandoff(response.data.access_token);
    } catch (err) {
      if (err instanceof ApiError && err.code === "EMAIL_VERIFICATION_REQUIRED") {
        setError(
          "Verify your Nixora email, then start a new connection from your MCP client.",
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Could not sign in. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "h-11 rounded-md border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground shadow-none transition-colors duration-150 hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/20";
  const formDisabled = !externalAuthId || isSubmitting || handoffFailed;

  return (
    <Card className="w-full overflow-hidden border border-border bg-card shadow-none">
      <CardContent className="p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7D57EF] dark:text-[#B4A0FF]">
            MCP connection
          </p>
          <h2 className="mt-3 text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-card-foreground sm:text-[36px]">
            Sign in to Nixora
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Sign in to continue authorizing your MCP connection.
          </p>
        </div>

        {!externalAuthId && (
          <Alert className="mt-6 border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300">
            <AlertCircle className="size-4" />
            <AlertDescription className="text-xs leading-5">
              This link is missing its WorkOS handoff ID. Start a new connection
              from your MCP client.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert className="mt-6 border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400">
            <AlertCircle className="size-4" />
            <AlertDescription className="text-xs leading-5">
              {error}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="mcp-email" className="text-xs font-medium text-foreground">
              Email address
            </Label>
            <Input
              id="mcp-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="username"
              maxLength={320}
              required
              disabled={formDisabled}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mcp-password" className="text-xs font-medium text-foreground">
              Password
            </Label>
            <div className="relative">
              <Input
                id="mcp-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                maxLength={128}
                required
                disabled={formDisabled}
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                disabled={formDisabled}
                className="absolute inset-y-0 right-3 flex items-center text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={formDisabled}
            className="btn-primary h-11 w-full cursor-pointer text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Continue"}
          </Button>
        </form>

        <p className="mt-6 text-center text-[11px] text-muted-foreground">
          You&apos;ll return to your MCP client after authorization.
        </p>
      </CardContent>
    </Card>
  );
}
