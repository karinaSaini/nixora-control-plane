"use client";

import { useState } from "react";
import { AlertTriangle, Info, Mail, Undo2, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ReferralSignupProps {
  initialReferralCode?: string;
  isReferralLinkInvalid?: boolean;
}

export function ReferralSignup({
  initialReferralCode = "",
  isReferralLinkInvalid = false,
}: ReferralSignupProps) {
  const [referralCode, setReferralCode] = useState(initialReferralCode);
  const [removedCode, setRemovedCode] = useState("");
  const [showRemovedMessage, setShowRemovedMessage] = useState(false);

  const hasReferralCode = referralCode.trim().length > 0;

  function handleRemoveCode() {
    if (!hasReferralCode) return;

    setRemovedCode(referralCode);
    setReferralCode("");
    setShowRemovedMessage(true);
  }

  function handleUndo() {
    setReferralCode(removedCode);
    setRemovedCode("");
    setShowRemovedMessage(false);
  }

  return (
    <div className="mt-6 space-y-2">
      {/* Expired or used referral link */}
      {isReferralLinkInvalid && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-[#D99A32] bg-[#D99A32]/10 px-4 py-3.5"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#D99A32]" />

            <div>
              <p className="text-sm font-medium text-[#D99A32]">
                This referral link can&apos;t be used
              </p>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                It has expired or was already used. You can still create an
                account, and add a referral code if you have one.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Referral code label */}
      <div className="flex items-center gap-2">
        <Label
          htmlFor="referralCode"
          className="text-xs font-medium text-foreground"
        >
          Referral code
        </Label>

        <span className="text-xs text-muted-foreground">Optional</span>
      </div>

      {/* Referral code input */}
      <div className="relative">
        <Input
          id="referralCode"
          name="referralCode"
          type="text"
          value={referralCode}
          onChange={(event) => {
            setReferralCode(event.target.value);
            setShowRemovedMessage(false);
          }}
          placeholder="Enter a referral code"
          className={`h-11 rounded-md border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground placeholder:font-mono shadow-none transition-colors duration-150 hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 ${
            hasReferralCode && initialReferralCode ? "pr-32" : ""
          }`}
        />

        {hasReferralCode && initialReferralCode && (
          <span className="absolute inset-y-0 right-3 my-auto inline-flex h-7 items-center gap-1.5 rounded-full bg-[#EAF3FF] px-2.5 text-[11px] font-medium text-[#0062D1] dark:bg-[#0A1A2F] dark:text-[#52A8FF]">
            <Mail className="size-3.5" />
            From invitation
          </span>
        )}
      </div>

      {/* Helper text */}
      {!hasReferralCode && !showRemovedMessage && (
        <p className="text-xs leading-5 text-muted-foreground">
          Optional. Ask the person who referred you for their code.
        </p>
      )}

      {hasReferralCode && initialReferralCode && (
        <p className="text-xs leading-5 text-muted-foreground">
          Added from your invitation link. Using a code is optional.
        </p>
      )}

      {/* Remove code */}
      {hasReferralCode && (
        <button
          type="button"
          onClick={handleRemoveCode}
          className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-3.5" />
          Remove code
        </button>
      )}

      {/* Removed code message */}
      {showRemovedMessage && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="size-3.5 shrink-0" />
            Referral code removed. You can sign up without one.
          </p>

          <button
            type="button"
            onClick={handleUndo}
            className="shrink-0 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
