"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ReferralBanner } from "@/components/referrals/referral-banner";

const referralCode = "ALEX-7K2Q";

export type TestResponse = "success" | "rate-limit" | "email-error";

type InviteSectionProps = {
  testResponse: TestResponse;
};

export function InviteSection({ testResponse }: InviteSectionProps) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [acceptedEmail, setAcceptedEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [response, setResponse] = useState<TestResponse | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setEmailError("Enter a valid email address, like name@company.com.");
      setResponse(null);
      setAcceptedEmail("");
      return;
    }

    setEmailError("");
    setAcceptedEmail("");
    setResponse(null);
    setIsSending(true);

    // Temporary frontend simulation until API integration.
    await new Promise((resolve) => setTimeout(resolve, 1500));

    if (testResponse === "success") {
      setAcceptedEmail(trimmedEmail);
      setEmail("");
    } else {
      setResponse(testResponse);
    }

    setIsSending(false);
  }

  return (
    <Card className="min-w-0 gap-0 bg-card">
      <CardHeader className="gap-1.5 px-4 pt-5 sm:px-5">
        <CardTitle className="text-sm font-semibold">Invite by email</CardTitle>

        <CardDescription className="max-w-2xl text-xs leading-5 sm:text-sm">
          We’ll email an invitation that includes your referral code. Your code
          is added automatically.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-4 pb-5 sm:px-5">
        {/* Response Banners */}
        {acceptedEmail && (
          <ReferralBanner
            variant="success"
            title="Invitation request accepted"
            description={
              <>
                We accepted your request to invite {acceptedEmail}. Email
                delivery isn’t guaranteed — they can also sign up with your code{" "}
                {referralCode}.
              </>
            }
          />
        )}

        {response === "rate-limit" && (
          <ReferralBanner
            variant="warning"
            title="Too many invitations for now"
            description="You’ve sent several invitations in a short time, so this one wasn’t sent. Try again later — your code still works."
          />
        )}

        {response === "email-error" && (
          <ReferralBanner
            variant="error"
            title="We couldn’t send this invitation"
            description="The email service is temporarily unavailable. Nothing was sent. Your entry is kept — send again in a moment."
          />
        )}

        {/* Invitation Form */}
        <form onSubmit={handleSubmit} className="mt-5">
          <div className="w-full">
            <label
              htmlFor="referral-email"
              className="mb-2 block text-xs font-medium text-foreground"
            >
              Email address
            </label>

            <Input
              id="referral-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              disabled={isSending}
              aria-invalid={!!emailError}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailError) setEmailError("");
                if (response) setResponse(null);
              }}
              placeholder="name@company.com"
              className={`h-12 w-full bg-background text-sm placeholder:text-muted-foreground ${
                emailError
                  ? "border-[#FF6166]/70 focus-visible:border-[#FF6166]/70 focus-visible:ring-1 focus-visible:ring-[#FF6166]/15 focus-visible:ring-offset-0"
                  : "focus-visible:border-[#50A5ED] focus-visible:ring-0"
              }`}
            />

            {emailError ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
                <AlertTriangle size={14} className="shrink-0" />
                <span>{emailError}</span>
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">
                One address per invitation.
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSending}
            className="mt-4 h-10 w-full gap-2 sm:w-auto btn-primary cursor-pointer"
          >
            {isSending ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                Sending...
              </>
            ) : (
              <>
                <Send size={15} />
                Send referral
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
