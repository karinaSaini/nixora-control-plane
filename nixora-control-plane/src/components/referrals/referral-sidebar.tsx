"use client";

import { useState } from "react";
import { Copy, Gift, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const referralCode = "ALEX-7K2Q";

const referralSteps = [
  "Share your code, or send an invitation from this page.",
  "They choose Use referral when they create an account. An invitation link fills in your code for them.",
  "Using a code is optional. They can remove it before signing up.",
];

export function ReferralSidebar() {
  const [copied, setCopied] = useState(false);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex min-w-0 w-full flex-col gap-4">
      {/* Referral Code */}
      <Card className="min-w-0 gap-0 bg-card">
        <CardHeader className="px-4 pt-5 pb-3 sm:px-5">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Gift size={17} className="shrink-0 text-foreground" />
            Your referral code
          </CardTitle>
        </CardHeader>

        <CardContent className="px-4 pb-5 sm:px-5">
          {/* Referral Code Box */}
          <div className="flex min-h-13 min-w-0 items-center justify-between gap-2 rounded-md border border-border bg-white dark:bg-[#0A0A0A] px-3 py-2">
            <span className="min-w-0 truncate font-mono text-lg tracking-wider text-foreground sm:text-xl">
              {referralCode}
            </span>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopyCode}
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

          {/* Copy Feedback */}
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

      {/* How Referrals Work */}
      <Card className="min-w-0 gap-0 bg-card">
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
