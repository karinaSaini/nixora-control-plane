"use client";

import { useState } from "react";
import { Copy, Gift, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const referralSteps = [
  "Share your code, or send an invitation from this page.",
  "They choose Use referral when they create an account. An invitation link fills in your code for them.",
  "Using a code is optional. They can remove it before signing up.",
];

type ReferralSidebarProps = {
  referralCode: string | null;
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
  limitReached?: boolean;
};

export function ReferralSidebar({
  referralCode,
  isLoading,
  hasError,
  limitReached = false,
}: ReferralSidebarProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyCode() {
    if (!referralCode || limitReached) return;

    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex min-w-0 w-full flex-col gap-4">
      <Card
        data-onboarding="referral-code-card"
        className="min-w-0 gap-0 bg-card"
      >
        <CardHeader className="px-4 pt-5 pb-3 sm:px-5">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Gift size={17} className="shrink-0 text-foreground" />
            Your referral code
          </CardTitle>
        </CardHeader>

        <CardContent className="px-4 pb-5 sm:px-5">
          <div className="flex min-h-13 min-w-0 items-center justify-between gap-2 rounded-md border border-border bg-white px-3 py-2 dark:bg-[#0A0A0A]">
            {isLoading ? (
              <Skeleton className="h-6 w-36" />
            ) : hasError || !referralCode ? (
              <span className="text-xs text-muted-foreground">
                Referral code unavailable
              </span>
            ) : (
              <span className="min-w-0 truncate font-mono text-lg tracking-wider text-foreground sm:text-xl">
                {referralCode}
              </span>
            )}

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopyCode}
              disabled={isLoading || hasError || !referralCode || limitReached}
              className="h-9 shrink-0 gap-1.5 px-2.5 text-xs btn-surface cursor-pointer"
            >
              {copied ? (
                <CircleCheck size={14} strokeWidth={2.8} />
              ) : (
                <Copy size={14} strokeWidth={2.5} />
              )}
              {copied ? "Copied" : "Copy code"}
            </Button>
          </div>

          {copied && (
            <p
              role="status"
              className="mt-2 flex items-center gap-1.5 text-xs text-green-500"
            >
              <CircleCheck size={14} strokeWidth={2.8} />
              Code copied to clipboard
            </p>
          )}

          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            This code is tied to your account. People can enter it on the Use
            referral tab when they sign up.
          </p>
        </CardContent>
      </Card>

      <Card
        data-onboarding="referral-how-it-works"
        className="min-w-0 gap-0 bg-card"
      >
        <CardHeader className="px-4 pt-5 pb-3 sm:px-5">
          <CardTitle className="text-sm font-semibold">
            How referrals work
          </CardTitle>
        </CardHeader>

        <CardContent className="px-4 pb-5 sm:px-5">
          <ol className="flex flex-col gap-4">
            {referralSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground">
                  {index + 1}
                </span>

                <p className="min-w-0 pt-0.5 text-xs leading-5 text-muted-foreground">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
