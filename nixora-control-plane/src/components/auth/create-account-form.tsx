"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

import { apiRequest } from "@/lib/api";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { ReferralSignup } from "@/components/auth/referral/referral-signup";

type SignupPath = "organization" | "invitation" | "referral";

interface SignupResponse {
  data: {
    user: {
      id?: string;
      email: string;
      name?: string;
      email_verified: boolean;
    };
    organization: {
      id: string;
      name: string;
      role: string;
    } | null;
    verification_required: boolean;
    next_action?: {
      type: string;
      message: string;
    };
  };
  meta?: {
    request_id?: string;
    trace_id?: string;
    timestamp?: string;
  };
}

export function CreateAccountForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const invitationTokenFromUrl =
    searchParams.get("token") ?? searchParams.get("invitation_token") ?? "";

  const [referralCodeFromUrl] = useState(
    () => searchParams.get("referral_code") ?? "",
  );
  const [signupPath, setSignupPath] = useState<SignupPath>(
    searchParams.get("flow") === "invitation" || Boolean(invitationTokenFromUrl)
      ? "invitation"
      : referralCodeFromUrl
        ? "referral"
        : "organization",
  );

  const [invitationToken, setInvitationToken] = useState(
    invitationTokenFromUrl,
  );

  const [hasInvitationTokenFromUrl] = useState(Boolean(invitationTokenFromUrl));

  useEffect(() => {
    if (!invitationTokenFromUrl && !referralCodeFromUrl) return;

    window.history.replaceState(null, "", "/create-account");
  }, [invitationTokenFromUrl, referralCodeFromUrl]);

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");

    const formData = new FormData(event.currentTarget);

    // Referral API integration will be added separately.
    if (signupPath === "referral") {
      setError("Referral signup API integration is not connected yet.");
      return;
    }

    setIsSubmitting(true);

    const requestBody = {
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      name: String(formData.get("fullName") ?? "").trim(),
      client_type: "web",
      accept_terms: formData.get("terms") === "on",

      ...(signupPath === "organization"
        ? {
            organization: {
              name: String(formData.get("organizationName") ?? "").trim(),
              slug: String(formData.get("organizationSlug") ?? "").trim(),
            },
          }
        : {
            invitation_token: invitationToken.trim(),
          }),
    };

    try {
      const response = await apiRequest<SignupResponse>("/v1/auth/signup", {
        method: "POST",
        body: JSON.stringify(requestBody),
      });

      if (!response?.data) {
        throw new Error("Unexpected server response. Please try again.");
      }

      if (!response.data.verification_required) {
        throw new Error(
          "Email verification is not required in the server response. Please contact support.",
        );
      }

      const params = new URLSearchParams();

      params.set("state", "sent");
      params.set("email", requestBody.email);

      if (signupPath === "invitation") {
        params.set("flow", "invitation");
        params.set("token", invitationToken.trim());
      }

      router.push(`/verify-email?${params.toString()}`);
    } catch (err) {
      console.error("Signup API error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "h-11 rounded-md border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground shadow-none transition-colors duration-150 hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";

  const helperClass = "mt-1.5 text-xs leading-5 text-muted-foreground";

  return (
    <Card className="w-full border border-border bg-card shadow-none">
      <CardContent className="p-6 sm:p-8">
        {/* Heading */}
        <div>
          <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-card-foreground sm:text-[36px]">
            Your next release starts here
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Create your account and set up your organization.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8">
          {/* Common fields */}
          <div className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-xs font-medium text-foreground"
              >
                Full name
              </Label>

              <Input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Alex Lee"
                autoComplete="name"
                maxLength={160}
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-xs font-medium text-foreground"
              >
                {signupPath === "invitation"
                  ? "Invited email"
                  : "Email address"}
              </Label>

              <Input
                id="email"
                name="email"
                type="email"
                placeholder="alex@meridian.dev"
                autoComplete="email"
                maxLength={320}
                required
                className={inputClass}
              />

              {signupPath === "invitation" && (
                <p className={helperClass}>
                  Must match the address on the invitation.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-foreground"
              >
                Password
              </Label>

              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={12}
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

              <p className={helperClass}>
                {signupPath === "invitation"
                  ? "Minimum 12 characters"
                  : "Use at least 12 characters. Never reuse a password."}
              </p>
            </div>
          </div>

          {/* Signup path */}
          <div className="mt-8">
            <div className="grid grid-cols-3 rounded-lg border border-border bg-background p-1">
              <button
                type="button"
                onClick={() => {
                  setSignupPath("organization");
                  setError("");
                }}
                aria-pressed={signupPath === "organization"}
                className={`rounded-md px-1.5 py-2.5 text-xs font-medium transition-colors sm:px-2 sm:text-sm ${
                  signupPath === "organization"
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Create organization
              </button>

              <button
                type="button"
                onClick={() => {
                  setSignupPath("invitation");
                  setError("");
                }}
                aria-pressed={signupPath === "invitation"}
                className={`rounded-md px-1.5 py-2.5 text-xs font-medium transition-colors sm:px-2 sm:text-sm ${
                  signupPath === "invitation"
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Use invitation
              </button>

              <button
                type="button"
                onClick={() => {
                  setSignupPath("referral");
                  setError("");
                }}
                aria-pressed={signupPath === "referral"}
                className={`rounded-md px-1.5 py-2.5 text-xs font-medium transition-colors sm:px-2 sm:text-sm ${
                  signupPath === "referral"
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Use referral
              </button>
            </div>
          </div>

          {/* Organization fields */}
          {(signupPath === "organization" || signupPath === "referral") && (
            <div className="mt-6 space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="organizationName"
                  className="text-xs font-medium text-foreground"
                >
                  Organization name
                </Label>

                <Input
                  id="organizationName"
                  name="organizationName"
                  type="text"
                  placeholder="Meridian Engineering"
                  maxLength={160}
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="organizationSlug"
                  className="text-xs font-medium text-foreground"
                >
                  Organization slug
                </Label>

                <Input
                  id="organizationSlug"
                  name="organizationSlug"
                  type="text"
                  placeholder="meridian-engineering"
                  minLength={2}
                  maxLength={80}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  required
                  className={inputClass}
                />

                <p className={helperClass}>
                  Lowercase letters, numbers and hyphens. Must be available.
                </p>
              </div>
            </div>
          )}

          {/* Invitation field */}
          {signupPath === "invitation" && (
            <div className="mt-6 space-y-2">
              <Label
                htmlFor="invitationToken"
                className="text-xs font-medium text-foreground"
              >
                Invitation token
              </Label>

              <Input
                id="invitationToken"
                name="invitationToken"
                type="password"
                placeholder="Enter your invitation token"
                value={invitationToken}
                onChange={(event) => setInvitationToken(event.target.value)}
                readOnly={hasInvitationTokenFromUrl}
                required
                className={inputClass}
              />

              <p className={helperClass}>
                Provided by your inviter. Never included in support details.
              </p>
            </div>
          )}

          {/* Referral field */}
          {signupPath === "referral" && (
            <ReferralSignup
              initialReferralCode={referralCodeFromUrl}
              isReferralLinkInvalid={false}
            />
          )}

          {/* Terms */}
          <label className="mt-6 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-foreground">
            <input
              type="checkbox"
              name="terms"
              required
              className="mt-0.5 size-4 shrink-0 accent-[#A78BFA]"
            />

            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                className="text-[#7D57EF] transition-colors hover:opacity-75 dark:text-[#B4A0FF]"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-[#7D57EF] transition-colors hover:opacity-75 dark:text-[#B4A0FF]"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {/* API Error */}
          {error && (
            <div
              role="alert"
              className="mt-5 rounded-md border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary mt-6 h-11 w-full cursor-pointer text-sm text-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Creating account..."
              : signupPath === "organization"
                ? "Create account"
                : signupPath === "invitation"
                  ? "Create invited account"
                  : "Create account"}
          </Button>

          {signupPath === "invitation" && (
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Organization name and slug are not required on this path.
            </p>
          )}

          {/* Sign in link */}
          <div className="mt-6 border-t border-border pt-5">
            <p className="text-xs text-muted-foreground">
              Already registered?{" "}
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:opacity-75"
              >
                Sign in
                <ArrowRight className="size-3.5" strokeWidth={1.8} />
              </Link>
            </p>
          </div>

          {/* Footer */}
          <p className="mt-6 text-center text-[11px] text-muted-foreground">
            © 2026 Nixora · Privacy · Terms
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
