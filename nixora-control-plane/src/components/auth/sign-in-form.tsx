"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, AlertCircle, ArrowRight, Info } from "lucide-react";

import { apiRequest, ApiError } from "@/lib/api";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

import { useTheme } from "@/components/providers/theme-provider";

interface LoginResponse {
  data: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
    user: {
      id: string;
      email: string;
    };
  };
}

interface CurrentUserResponse {
  data: {
    user: {
      id: string;
      email: string;
      name: string | null;
      email_verified: boolean;
    };
    active_organization: {
      id: string;
      name: string;
      role: string;
    } | null;
    organizations: {
      id: string;
      name: string;
      role: string;
    }[];
  };
}

interface WorkOSCompletionResponse {
  data: {
    redirect_uri: string;
  };
}

const WORKOS_AUTH_ID_STORAGE_KEY = "nixora_workos_external_auth_id";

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

export function SignInForm() {
  const router = useRouter();
  const { setAccountName } = useTheme();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [workosAuthId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window.location.search);
    return (
      params.get("external_auth_id") ??
      params.get("internal_auth_id") ??
      sessionStorage.getItem(WORKOS_AUTH_ID_STORAGE_KEY)
    );
  });
  const [hasExistingSession, setHasExistingSession] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(sessionStorage.getItem("access_token")),
  );
  const handoffStarted = useRef(false);

  const continueWorkOSHandoff = useCallback(
    async (externalAuthId: string, accessToken: string) => {
      if (handoffStarted.current) return;
      handoffStarted.current = true;
      setIsSubmitting(true);
      setError("");

      try {
        const redirectUri = await completeWorkOSHandoff(
          externalAuthId,
          accessToken,
        );
        sessionStorage.removeItem(WORKOS_AUTH_ID_STORAGE_KEY);
        window.location.assign(redirectUri);
      } catch (err) {
        handoffStarted.current = false;
        setError(
          err instanceof Error
            ? err.message
            : "Could not continue WorkOS authorization. Please try again.",
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // WorkOS documents external_auth_id. Accept the observed internal_auth_id
    // alias too, but always send the value to the gateway as external_auth_id.
    const queryAuthId =
      params.get("external_auth_id") ?? params.get("internal_auth_id");

    if (queryAuthId) {
      sessionStorage.setItem(WORKOS_AUTH_ID_STORAGE_KEY, queryAuthId);
      params.delete("external_auth_id");
      params.delete("internal_auth_id");
      const remainingQuery = params.toString();
      const cleanUrl = `${window.location.pathname}${remainingQuery ? `?${remainingQuery}` : ""}`;
      window.history.replaceState(window.history.state, "", cleanUrl);
    }

    const pendingAuthId = queryAuthId ?? workosAuthId;
    if (!pendingAuthId) return;

    const existingAccessToken = sessionStorage.getItem("access_token");
    if (!existingAccessToken) return;

    const handoffTimer = window.setTimeout(() => {
      void continueWorkOSHandoff(pendingAuthId, existingAccessToken);
    }, 0);
    return () => window.clearTimeout(handoffTimer);
  }, [continueWorkOSHandoff, workosAuthId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const response = await apiRequest<LoginResponse>("/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          client_type: "web",
        }),
      });

      if (
        !response?.data?.access_token ||
        !response.data.refresh_token ||
        !response.data.user?.id
      ) {
        throw new Error("Unexpected login response. Please try again.");
      }

      // Temporary browser-session storage for local integration.
      sessionStorage.setItem("access_token", response.data.access_token);
      sessionStorage.setItem("refresh_token", response.data.refresh_token);
      sessionStorage.setItem("user_id", response.data.user.id);

      const expiresAt = Date.now() + response.data.expires_in * 1000;
      sessionStorage.setItem("session_expires_at", String(expiresAt));

      // Fetch the current user's active organization.
      const userResponse = await apiRequest<CurrentUserResponse>(
        `/v1/auth/me?user_id=${encodeURIComponent(response.data.user.id)}`,
      );

      const userName =
        userResponse.data.user.name?.trim() ||
        userResponse.data.user.email.split("@")[0] ||
        "Account";

      setAccountName(userName);

      const activeOrganization = userResponse.data?.active_organization;

      // Clear any previous organization context.
      sessionStorage.removeItem("active_organization_id");
      sessionStorage.removeItem("active_organization_name");
      sessionStorage.removeItem("active_organization_role");

      if (activeOrganization?.id) {
        sessionStorage.setItem("active_organization_id", activeOrganization.id);

        sessionStorage.setItem(
          "active_organization_name",
          activeOrganization.name,
        );

        sessionStorage.setItem(
          "active_organization_role",
          activeOrganization.role,
        );
      }

      window.dispatchEvent(new Event("session-updated"));

      if (workosAuthId) {
        setHasExistingSession(true);
        await continueWorkOSHandoff(workosAuthId, response.data.access_token);
        return;
      }

      router.push("/");
    } catch (err) {
      console.error("Login API error:", err);

      if (err instanceof ApiError) {
        if (err.status === 403 && err.code === "EMAIL_VERIFICATION_REQUIRED") {
          router.push(
            `/verify-email?state=required&email=${encodeURIComponent(email)}`,
          );
          return;
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function retryWorkOSHandoff() {
    const accessToken = sessionStorage.getItem("access_token");
    if (!workosAuthId || !accessToken) {
      setError("Please sign in again to continue this WorkOS request.");
      return;
    }
    await continueWorkOSHandoff(workosAuthId, accessToken);
  }

  const inputClass =
    "h-11 rounded-md border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground shadow-none transition-colors duration-150 hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/20";

  return (
    <Card className="w-full overflow-hidden border border-border bg-card shadow-none">
      <CardContent className="p-6 sm:p-8">
        {/* Heading */}
        <div>
          <h2 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-card-foreground sm:text-[36px]">
            Welcome back
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Sign in to your Nixora workspace.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {/* Email */}
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-xs font-medium text-foreground"
            >
              Email address
            </Label>

            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="username"
              maxLength={320}
              required
              className={inputClass}
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-foreground"
              >
                Password
              </Label>

              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#7D57EF] transition-colors hover:text-[#9B7AF5] dark:text-[#B4A0FF] dark:hover:text-white"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                maxLength={128}
                required
                className={`${inputClass} pr-11`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-3 flex items-center text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <Alert className="border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs leading-5">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {workosAuthId && hasExistingSession && error && (
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={retryWorkOSHandoff}
              className="h-11 w-full cursor-pointer text-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Continuing to WorkOS..." : "Continue to WorkOS"}
            </Button>
          )}

          {/* Submit */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary h-11 w-full cursor-pointer text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        {/* Verify Email */}
        <div className="mt-5 flex items-center justify-between gap-3 text-xs">
          <span className="text-muted-foreground">
            Need to verify your email?
          </span>

          <Link
            href="/verify-email"
            className="shrink-0 font-medium text-[#7D57EF] transition-colors hover:text-[#9B7AF5] dark:text-[#B4A0FF] dark:hover:text-white"
          >
            Verify email
          </Link>
        </div>

        {/* Create Account */}
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-xs text-muted-foreground">
            New to Nixora?{" "}
            <Link
              href="/create-account"
              className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:opacity-75"
            >
              Create an account
              <ArrowRight className="size-3.5" strokeWidth={1.8} />
            </Link>
          </p>
        </div>

        {/* CLI Information */}
        <div className="mt-7 rounded-lg border border-border bg-background p-4">
          <p className="flex items-center gap-2 text-xs font-medium text-foreground">
            <Info
              className="size-4 shrink-0 text-muted-foreground"
              strokeWidth={1.8}
            />
            Signing in from the CLI?
          </p>

          <p className="mt-2 pl-6 text-xs leading-5 text-muted-foreground">
            Device authorization is a separate flow. Open the link provided by
            your CLI to authorize a device.
          </p>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-[11px] text-muted-foreground">
          © 2026 Nixora · Privacy · Terms
        </p>
      </CardContent>
    </Card>
  );
}
