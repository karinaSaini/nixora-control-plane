"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { apiRequest, ApiError } from "@/lib/api";

type VerificationState =
  | "sent"
  | "resent"
  | "verified"
  | "expired"
  | "delayed"
  | "required";

interface EmailVerificationProps {
  initialState?: VerificationState;
  verificationToken?: string;
}

interface VerificationResponse {
  data: {
    verified: boolean;
    user?: {
      id: string;
      email: string;
      email_verified: boolean;
    };
  };
}

export function EmailVerification({
  initialState = "sent",
  verificationToken,
}: EmailVerificationProps) {
  const searchParams = useSearchParams();
  const flow = searchParams.get("flow");

  const verificationStarted = useRef(false);

  const [state, setState] = useState<VerificationState>(initialState);

  const [email, setEmail] = useState(searchParams.get("email") ?? "");

  const [seconds, setSeconds] = useState(
    initialState === "resent" || initialState === "delayed" ? 30 : 0,
  );

  const [showResendForm, setShowResendForm] = useState(
    initialState === "expired",
  );

  const [isResending, setIsResending] = useState(false);
  const [emailError, setEmailError] = useState("");

  // Email verification
  useEffect(() => {
    // Invitation token is not an email verification token.
    if (
      !verificationToken ||
      flow === "invitation" ||
      verificationStarted.current
    ) {
      return;
    }

    verificationStarted.current = true;

    async function verifyEmail() {
      try {
        const response = await apiRequest<VerificationResponse>(
          "/v1/auth/email/verify",
          {
            method: "POST",
            body: JSON.stringify({
              verification_token: verificationToken,
            }),
          },
        );

        if (response.data?.verified) {
          setState("verified");
        } else {
          setState("delayed");
        }
      } catch (error) {
        if (error instanceof ApiError) {
          if (error.status === 400 || error.status === 410) {
            setState("expired");
            return;
          }
        }

        setState("delayed");
      }
    }

    void verifyEmail();
  }, [verificationToken, flow]);

  // Countdown timer
  useEffect(() => {
    if (seconds <= 0) return;

    const timer = window.setInterval(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [seconds]);

  function maskEmail(value: string) {
    const [name, domain] = value.split("@");

    if (!name || !domain) return value;

    return `${name.charAt(0)}•••@${domain}`;
  }

  async function handleResend() {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setShowResendForm(true);
      setEmailError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setShowResendForm(true);
      setEmailError("Please enter a valid email address.");
      return;
    }

    setIsResending(true);
    setEmailError("");

    try {
      await apiRequest<unknown>("/v1/auth/email/resend", {
        method: "POST",
        body: JSON.stringify({
          email: trimmedEmail,
        }),
      });

      setState("resent");
      setSeconds(30);
      setShowResendForm(false);
    } catch {
      setState("delayed");
      setSeconds(30);
    } finally {
      setIsResending(false);
    }
  }

  function handleRetry() {
    void handleResend();
  }

  const headingClass =
    "text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[36px]";

  const descriptionClass =
    "mx-auto mt-2 max-w-97.5 text-sm leading-6 text-muted-foreground";

  const iconClass =
    "mx-auto mb-7 flex size-11 items-center justify-center rounded-xl bg-background";

  const outlineButtonClass =
    "h-11 w-full border-border bg-transparent text-sm text-foreground hover:bg-accent hover:text-foreground sm:h-12";

  const resendEmailField = (
    <div className="space-y-2">
      <Label
        htmlFor="resendEmail"
        className="text-xs font-medium text-foreground"
      >
        Email address
      </Label>

      <Input
        id="resendEmail"
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setEmailError("");
        }}
        autoComplete="email"
        placeholder="you@example.com"
        className="h-11 rounded-md border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground shadow-none transition-colors duration-150 hover:border-ring focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 sm:h-12"
      />

      {emailError && <p className="text-xs text-destructive">{emailError}</p>}
    </div>
  );

  return (
    <Card className="w-full rounded-xl border border-border bg-card py-0 shadow-none">
      <CardContent className="p-6 sm:p-8">
        <Link
          href="/sign-in"
          className="mb-9 inline-flex w-fit items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5 shrink-0" />
          Back to sign in
        </Link>

        {/* Check your email */}
        {state === "sent" && (
          <>
            <div
              className={`${iconClass} rounded-xl border border-[#7D57EF]/15 bg-[#7D57EF]/6 text-[#7D57EF] transition-colors duration-200 dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF]`}
            >
              <Mail className="size-4.5" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Check your email</h1>

              <p className={descriptionClass}>
                We sent a verification link to{" "}
                {email ? maskEmail(email) : "the email address you provided"}.
                The link expires in 24 hours.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              {showResendForm && resendEmailField}

              <Button
                type="button"
                onClick={() => void handleResend()}
                disabled={isResending}
                className="btn-primary h-11 w-full cursor-pointer sm:h-12"
              >
                {isResending ? "Sending..." : "Resend verification email"}
              </Button>

              <p className="text-center text-[11px] leading-5 text-muted-foreground sm:text-xs">
                After verifying your address, return here to sign in.
              </p>
            </div>
          </>
        )}

        {/* Resent */}
        {state === "resent" && (
          <>
            <div className={`${iconClass} text-[#7D57EF] dark:text-[#B4A0FF]`}>
              <CheckCircle2 className="size-5" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Check your inbox</h1>

              <p className={descriptionClass}>
                If this email can receive a verification message, we&apos;ll
                send one shortly.
              </p>
            </div>

            <div className="mt-8 rounded-lg border border-border bg-background p-4">
              <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                Use the most recent link. It expires 24 hours after it was
                created.
              </p>
            </div>

            {showResendForm && <div className="mt-5">{resendEmailField}</div>}

            <Button
              type="button"
              variant="outline"
              disabled={seconds > 0 || isResending}
              onClick={() => void handleResend()}
              className={`${outlineButtonClass} mt-5`}
            >
              {isResending
                ? "Sending..."
                : seconds > 0
                  ? `Resend available in ${seconds}s`
                  : "Resend verification email"}
            </Button>

            <p className="mt-4 text-center text-[10px] leading-5 text-muted-foreground sm:text-[11px]">
              The same response is shown for new and existing pending accounts.
            </p>
          </>
        )}

        {/* Verified */}
        {state === "verified" && (
          <>
            <div
              className={`${iconClass} text-emerald-600 dark:text-emerald-400`}
            >
              <CheckCircle2 className="size-5" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Email verified</h1>

              <p className={descriptionClass}>
                Your email is verified. Sign in to continue setting up your
                workload.
              </p>
            </div>

            <Link
              href="/sign-in"
              className="btn-primary mt-8 flex h-11 w-full items-center justify-center rounded-md text-sm sm:h-12"
            >
              Continue to sign in
            </Link>
          </>
        )}

        {/* Expired */}
        {state === "expired" && (
          <>
            <div className={`${iconClass} text-amber-600 dark:text-[#F5A524]`}>
              <AlertCircle className="size-5" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Link expired</h1>

              <p className={descriptionClass}>
                This verification link has expired or is invalid. Request a new
                email to verify your address. Links expire after 24 hours.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              {resendEmailField}

              <Button
                type="button"
                onClick={() => void handleResend()}
                disabled={isResending}
                className="btn-primary h-11 w-full cursor-pointer sm:h-12"
              >
                {isResending ? "Sending..." : "Resend verification email"}
              </Button>
            </div>

            <p className="mt-4 text-center text-[10px] leading-5 text-muted-foreground sm:text-[11px]">
              Invalid or already-used links use the same safe recovery path.
            </p>
          </>
        )}

        {/* Delivery delayed */}
        {state === "delayed" && (
          <>
            <div className={`${iconClass} text-amber-600 dark:text-[#F5A524]`}>
              <AlertCircle className="size-5" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Email delivery delayed</h1>

              <p className={descriptionClass}>
                Your submitted information is kept. Please wait before trying
                again.
              </p>
            </div>

            {showResendForm && <div className="mt-8">{resendEmailField}</div>}

            <Button
              type="button"
              variant="outline"
              disabled={seconds > 0 || isResending}
              onClick={handleRetry}
              className={`${outlineButtonClass} mt-8`}
            >
              {isResending
                ? "Sending..."
                : seconds > 0
                  ? `Try again in ${seconds}s`
                  : "Try again"}
            </Button>

            <p className="mt-4 text-center text-[10px] leading-5 text-muted-foreground sm:text-[11px]">
              Wait before requesting another verification email.
            </p>
          </>
        )}

        {/* Verification required */}
        {state === "required" && (
          <>
            <div className={`${iconClass} text-amber-600 dark:text-[#F5A524]`}>
              <AlertCircle className="size-5" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Verify your email</h1>

              <p className={descriptionClass}>
                You need a verified email address before continuing. Request a
                new verification email to proceed.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              {resendEmailField}

              <Button
                type="button"
                onClick={() => void handleResend()}
                disabled={isResending}
                className="btn-primary h-11 w-full cursor-pointer sm:h-12"
              >
                {isResending ? "Sending..." : "Resend verification email"}
              </Button>
            </div>
          </>
        )}

        <div className="mt-7 border-t border-border pt-5">
          <p className="text-center text-[11px] text-muted-foreground">
            © 2026 Nixora · Privacy · Terms
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
