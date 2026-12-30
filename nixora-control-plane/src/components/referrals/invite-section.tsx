"use client";

import { useRef, useState, type FormEvent } from "react";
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
import { createReferralInvitation } from "@/lib/referrals";
import { ApiError } from "@/lib/api";

type InviteSectionProps = {
  onInvitationCreated: () => void;
  limitReached?: boolean;
};

type InviteResponse = {
  variant: "success" | "warning";
  title: string;
  description: string;
} | null;

export function InviteSection({
  onInvitationCreated,
  limitReached = false,
}: InviteSectionProps) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [response, setResponse] = useState<InviteResponse>(null);
  const [requestError, setRequestError] = useState("");

  const idempotencyRef = useRef<{
    email: string;
    key: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (limitReached) return;

    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setEmailError("Enter a valid email address, like name@company.com.");
      setResponse(null);
      setRequestError("");
      return;
    }

    setEmailError("");
    setResponse(null);
    setRequestError("");
    setIsSending(true);

    if (
      !idempotencyRef.current ||
      idempotencyRef.current.email !== trimmedEmail
    ) {
      idempotencyRef.current = {
        email: trimmedEmail,
        key: crypto.randomUUID(),
      };
    }

    try {
      const result = await createReferralInvitation(
        trimmedEmail,
        idempotencyRef.current.key,
      );

      idempotencyRef.current = null;
      setEmail("");

      if (result.invitation.status === "sent") {
        setResponse({
          variant: "success",
          title: "Invitation email sent",
          description: `An invitation was successfully sent to ${trimmedEmail}. They can use your referral code when signing up.`,
        });
      } else {
        setResponse({
          variant: "warning",
          title: "Invitation recorded, but email not delivered",
          description: `Your invitation request for ${trimmedEmail} was recorded, but the email could not be delivered. They can still sign up using your referral code.`,
        });
      }

      onInvitationCreated();
    } catch (error) {
      console.error("Failed to create referral invitation:", error);

      if (error instanceof ApiError) {
        if (error.code === "REFERRAL_SELF_INVITATION") {
          setRequestError("You cannot invite your own email address.");
        } else if (error.code === "IDEMPOTENCY_CONFLICT") {
          setRequestError(
            "This invitation request conflicts with an earlier request. Please try again.",
          );
          idempotencyRef.current = null;
        } else if (error.status === 429) {
          setRequestError(
            "You’ve sent too many invitations in a short time. Please try again later.",
          );
        } else if (error.code === "EMAIL_VERIFICATION_REQUIRED") {
          setRequestError(
            "Please verify your email address before sending referral invitations.",
          );
        } else {
          setRequestError(error.message);
        }
      } else {
        setRequestError(
          "We couldn’t confirm whether your invitation was created. Please retry using the same email address.",
        );
      }
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Card
      data-onboarding="referral-invite-card"
      className="min-w-0 gap-0 bg-card"
    >
      <CardHeader className="gap-1.5 px-4 pt-5 sm:px-5">
        <CardTitle className="text-sm font-semibold">Invite by email</CardTitle>

        <CardDescription className="max-w-2xl text-xs leading-5 sm:text-sm">
          We’ll email an invitation that includes your referral code. Your code
          is added automatically.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-4 pb-5 sm:px-5">
        {response && (
          <ReferralBanner
            variant={response.variant}
            title={response.title}
            description={response.description}
          />
        )}

        {requestError && (
          <ReferralBanner
            variant="error"
            title="We couldn’t complete this invitation"
            description={requestError}
          />
        )}

        <form onSubmit={handleSubmit} className="mt-5">
          <div data-onboarding="referral-email-input" className="w-full">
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
                if (requestError) setRequestError("");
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
            disabled={isSending || limitReached}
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
