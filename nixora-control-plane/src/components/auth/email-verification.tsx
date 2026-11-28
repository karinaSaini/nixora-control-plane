"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type VerificationState =
  | "sent"
  | "resent"
  | "verified"
  | "expired"
  | "delayed"
  | "required";

interface EmailVerificationProps {
  initialState?: VerificationState;
}

export function EmailVerification({
  initialState = "sent",
}: EmailVerificationProps) {
  const searchParams = useSearchParams();

  const flow = searchParams.get("flow");
  const invitationToken = searchParams.get("token");

  const isInvitationFlow = flow === "invitation" && Boolean(invitationToken);

  const [state, setState] = useState<VerificationState>(initialState);
  const [seconds, setSeconds] = useState(
    initialState === "resent" || initialState === "delayed" ? 30 : 0,
  );

  const invitationUrl = isInvitationFlow
    ? `/invitation/${encodeURIComponent(invitationToken!)}`
    : "/sign-in";

  useEffect(() => {
    if (seconds <= 0) return;

    const timer = window.setInterval(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [seconds]);

  function handleResend() {
    setState("resent");
    setSeconds(30);
  }

  function handleRetry() {
    setSeconds(30);
  }

  return (
    <Card className="w-full ">
      <CardContent className="p-5 sm:p-7 md:p-8 lg:p-9">
        <Link
          href="/sign-in"
          className="mb-7 inline-flex w-fit items-center gap-2 text-xs font-medium text-[#92929B] transition-colors hover:text-white sm:mb-9 sm:text-sm"
        >
          <ArrowLeft className="size-3.5 shrink-0" />
          Back to sign in
        </Link>

        {/* 01 — Check your email */}
        {state === "sent" && (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#141218] text-[#B4A0FF] sm:mb-7 sm:size-12">
              <Mail className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Check your email
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                We sent a verification link to a•••@meridian.dev. The link
                expires in 24 hours.
              </p>
            </div>

            <div className="mt-7 space-y-3 sm:mt-9">
              <Button
                type="button"
                onClick={handleResend}
                className="btn-primary h-11 w-full text-sm text-black sm:h-12 sm:text-[15px] cursor-pointer"
              >
                Resend verification email
              </Button>

              <p className="text-center text-[11px] leading-5 text-[#85858F] sm:text-xs">
                After verifying your address, return here to sign in.
              </p>
            </div>
          </>
        )}

        {/* 02 — Resent */}
        {state === "resent" && (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#141218] text-[#B4A0FF] sm:mb-7 sm:size-12">
              <CheckCircle2 className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Check your inbox
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                If this email can receive a verification message, we&apos;ll
                send one shortly.
              </p>
            </div>

            <div className="mt-6 rounded-lg border border-[#29292F] bg-[#101012] p-3.5 sm:mt-8 sm:p-4">
              <p className="text-xs leading-5 text-[#A1A1A1] sm:text-sm">
                Use the most recent link. It expires 24 hours after it was
                created.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={seconds > 0}
              onClick={handleResend}
              className="mt-5 h-11 w-full border-[#29292F] bg-transparent text-sm text-[#E4E4E7] hover:bg-[#191919] hover:text-white sm:h-12"
            >
              {seconds > 0
                ? `Resend available in ${seconds}s`
                : "Resend verification email"}
            </Button>

            <p className="mt-4 text-center text-[10px] leading-5 text-[#777780] sm:text-[11px]">
              The same response is shown for new and existing pending accounts.
            </p>
          </>
        )}

        {/* 03 — Verified */}
        {state === "verified" && (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#141218] text-emerald-400 sm:mb-7 sm:size-12">
              <CheckCircle2 className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Email verified
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                {isInvitationFlow
                  ? "Your email is verified. Continue to accept your invitation."
                  : "Your email is verified. Sign in to continue setting up your workload."}
              </p>
            </div>

            <Link
              href={invitationUrl}
              className="btn-primary mt-7 flex h-11 w-full items-center justify-center rounded-md text-sm text-black sm:mt-9 sm:h-12 sm:text-[15px]"
            >
              {isInvitationFlow
                ? "Continue to invitation"
                : "Continue to sign in"}
            </Link>
          </>
        )}

        {/* 04 — Expired */}
        {state === "expired" && (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#241A08] text-[#F5A524] sm:mb-7 sm:size-12">
              <AlertCircle className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Link expired
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                This verification link has expired. Request a new email to
                verify your address. Links expire after 24 hours.
              </p>
            </div>

            <div className="mt-7 space-y-2 sm:mt-9">
              <Label
                htmlFor="recoveryEmail"
                className="text-xs font-medium text-[#EDEDED] sm:text-sm"
              >
                Email address
              </Label>

              <Input
                id="recoveryEmail"
                type="email"
                defaultValue="alex@meridian.dev"
                autoComplete="email"
                className="h-11 rounded-md border-[#29292F] bg-[#101012] px-3.5 text-sm text-[#F4F4F5] focus-visible:border-[#A78BFA] focus-visible:ring-[#A78BFA]/20 sm:h-12"
              />
            </div>

            <Button
              type="button"
              onClick={handleResend}
              className="btn-primary mt-5 h-11 w-full text-sm text-black sm:h-12 sm:text-[15px] cursor-pointer"
            >
              Resend verification email
            </Button>

            <p className="mt-4 text-center text-[10px] leading-5 text-[#777780] sm:text-[11px]">
              Invalid or already-used links use the same safe recovery path.
            </p>
          </>
        )}

        {/* 05 — Delivery delayed */}
        {state === "delayed" && (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#241A08] text-[#F5A524] sm:mb-7 sm:size-12">
              <AlertCircle className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Email delivery delayed
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                Your submitted information is kept. Please wait before trying
                again.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={seconds > 0}
              onClick={handleRetry}
              className="mt-7 h-11 w-full border-[#29292F] bg-transparent text-sm text-[#E4E4E7] hover:bg-[#191919] hover:text-white sm:mt-9 sm:h-12"
            >
              {seconds > 0 ? `Try again in ${seconds}s` : "Try again"}
            </Button>

            <p className="mt-4 text-center text-[10px] leading-5 text-[#777780] sm:text-[11px]">
              Wait time follows the server&apos;s Retry-After response.
            </p>
          </>
        )}

        {/* 06 — Verification required */}
        {state === "required" && (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#241A08] text-[#F5A524] sm:mb-7 sm:size-12">
              <AlertCircle className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Verify your email
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                You need a verified email address before accepting this
                invitation. Your invitation context is kept.
              </p>
            </div>

            <Button
              type="button"
              onClick={handleResend}
              className="btn-primary mt-7 h-11 w-full text-sm text-black sm:mt-9 sm:h-12 sm:text-[15px] cursor-pointer"
            >
              Resend verification email
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => window.history.back()}
              className="mt-3 h-11 w-full border-[#29292F] bg-transparent text-sm text-[#E4E4E7] hover:bg-[#191919] hover:text-white sm:h-12 cursor-pointer"
            >
              Return to email
            </Button>
          </>
        )}

        {/* Footer */}
        <div className="mt-6 border-t border-[#29292F] pt-4 sm:mt-8 sm:pt-5">
          <p className="text-center text-[10px] leading-5 text-[#85858F] sm:text-[11px]">
            © 2026 Nixora · Privacy · Terms
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
