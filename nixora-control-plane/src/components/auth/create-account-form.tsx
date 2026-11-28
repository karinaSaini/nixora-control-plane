"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

import { apiRequest } from "@/lib/api";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type SignupPath = "organization" | "invitation";

interface SignupResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      email: string;
      name: string;
      email_verified: boolean;
    };
    organization: {
      id: string;
      name: string;
      role: string;
    };
    verification_required: boolean;
    next_action: {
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

  const invitationTokenFromUrl = searchParams.get("token") ?? "";

  const [signupPath, setSignupPath] = useState<SignupPath>(
    searchParams.get("flow") === "invitation" ? "invitation" : "organization",
  );

  const [invitationToken, setInvitationToken] = useState(
    invitationTokenFromUrl,
  );

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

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

      if (!response.success) {
        throw new Error("Signup was not successful. Please try again.");
      }

      console.log("Signup API response:", response);

      const params = new URLSearchParams();

      params.set("state", "sent");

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
    "h-11 rounded-md border-[#29292F] bg-[#101012] px-3.5 text-sm text-[#F4F4F5] placeholder:text-[#66666F] focus-visible:border-[#A78BFA] focus-visible:ring-[#A78BFA]/20";

  const helperClass = "mt-1.5 text-xs leading-5 text-[#92929B]";

  return (
    <Card className="w-full">
      <CardContent className="p-6 sm:p-8">
        {/* Heading */}
        <div>
          <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#EDEDED] sm:text-[36px]">
            Your next release starts here
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#A1A1A1]">
            Create your account and set up your organization.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8">
          {/* Common fields */}
          <div className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-xs font-medium text-[#EDEDED]"
              >
                Full name
              </Label>

              <Input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Alex Lee"
                autoComplete="name"
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-xs font-medium text-[#EDEDED]"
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
                className="text-xs font-medium text-[#EDEDED]"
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
                  required
                  className={`${inputClass} pr-11`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-3 flex items-center text-[#92929B] transition-colors hover:text-white"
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
            <div className="grid grid-cols-2 rounded-lg border border-[#29292F] bg-[#101012] p-1">
              <button
                type="button"
                onClick={() => {
                  setSignupPath("organization");
                  setError("");
                }}
                aria-pressed={signupPath === "organization"}
                className={`rounded-md px-2 py-2.5 text-xs font-medium transition-colors sm:text-sm ${
                  signupPath === "organization"
                    ? "bg-[#211B2D] text-[#B4A0FF]"
                    : "text-[#92929B] hover:text-[#E4E4E7]"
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
                className={`rounded-md px-2 py-2.5 text-xs font-medium transition-colors sm:text-sm ${
                  signupPath === "invitation"
                    ? "bg-[#211B2D] text-[#B4A0FF]"
                    : "text-[#92929B] hover:text-[#E4E4E7]"
                }`}
              >
                Use invitation
              </button>
            </div>
          </div>

          {/* Organization fields */}
          {signupPath === "organization" && (
            <div className="mt-6 space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="organizationName"
                  className="text-xs font-medium text-[#EDEDED]"
                >
                  Organization name
                </Label>

                <Input
                  id="organizationName"
                  name="organizationName"
                  type="text"
                  placeholder="Meridian Engineering"
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="organizationSlug"
                  className="text-xs font-medium text-[#EDEDED]"
                >
                  Organization slug
                </Label>

                <Input
                  id="organizationSlug"
                  name="organizationSlug"
                  type="text"
                  placeholder="meridian-engineering"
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
                className="text-xs font-medium text-[#EDEDED]"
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
                readOnly={Boolean(invitationTokenFromUrl)}
                required
                className={inputClass}
              />

              <p className={helperClass}>
                Provided by your inviter. Never included in support details.
              </p>
            </div>
          )}

          {/* Terms */}
          <label className="mt-6 flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-[#D4D4D8]">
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
                className="text-[#B4A0FF] transition-colors hover:text-white"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-[#B4A0FF] transition-colors hover:text-white"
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
              className="mt-5 rounded-md border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-400"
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
                : "Create invited account"}
          </Button>

          {signupPath === "invitation" && (
            <p className="mt-4 text-xs leading-5 text-[#92929B]">
              Organization name and slug are not required on this path.
            </p>
          )}

          {/* Sign in link */}
          <div className="mt-6 border-t border-[#29292F] pt-5">
            <p className="text-xs text-[#A1A1A1]">
              Already registered?{" "}
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-1 font-medium text-[#E4E4E7] transition-colors hover:text-white"
              >
                Sign in
                <ArrowRight className="size-3.5" strokeWidth={1.8} />
              </Link>
            </p>
          </div>

          {/* Footer */}
          <p className="mt-6 text-center text-[11px] text-[#85858F]">
            © 2026 Nixora · Privacy · Terms
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
