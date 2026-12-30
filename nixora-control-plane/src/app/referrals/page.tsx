"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/app-layout";
import { InviteSection } from "@/components/referrals/invite-section";
import SentInvitations from "@/components/referrals/sent-invitations";
import { ReferralSidebar } from "@/components/referrals/referral-sidebar";
import { ReferralBanner } from "@/components/referrals/referral-banner";
import {
  getReferralInvitations,
  getReferralSummary,
  type ReferralSummary,
} from "@/lib/referrals";

const REFERRAL_LIMIT = 5;

export default function ReferralsPage() {
  const router = useRouter();

  const [summary, setSummary] = useState<ReferralSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [limitReached, setLimitReached] = useState(false);

  const loadSummary = useCallback(async () => {
    try {
      const data = await getReferralSummary();
      setSummary(data);
      setHasError(false);
    } catch (error) {
      console.error("Failed to load referral summary:", error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
    void loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    if (!sessionStorage.getItem("access_token")) {
      router.replace("/sign-in");
      return;
    }

    void loadSummary();
  }, [loadSummary, router]);

  useEffect(() => {
    if (!sessionStorage.getItem("access_token")) return;

    let cancelled = false;

    getReferralInvitations({ limit: REFERRAL_LIMIT })
      .then((result) => {
        if (!cancelled) {
          setLimitReached(result.items.length >= REFERRAL_LIMIT);
        }
      })
      .catch((error) => {
        console.error("Failed to load referral invitations:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <div className="mb-7">
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight">
            Referrals
          </h1>

          <p className="app-page-description mt-2 text-sm leading-6">
            Share your referral code, or invite someone by email.
          </p>

          {limitReached && (
            <p role="status" className="mt-2 text-xs text-amber-400">
              You have reached the limit of {REFERRAL_LIMIT} referrals. Copy
              code and Send referral are turned off.
            </p>
          )}
        </div>

        {hasError && (
          <ReferralBanner
            variant="load-error"
            title="We couldn’t load your referral details"
            description="Your referral information could not be loaded. Please try again."
            onRetry={handleRetry}
            className="mb-6 mt-0"
          />
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(320px,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <InviteSection
              limitReached={limitReached}
              onInvitationCreated={() => {
                setRefreshKey((current) => current + 1);
              }}
            />

            <SentInvitations refreshKey={refreshKey} />
          </div>

          <ReferralSidebar
            referralCode={summary?.referral_code ?? null}
            isLoading={isLoading}
            hasError={hasError}
            onRetry={handleRetry}
            limitReached={limitReached}
          />
        </div>
      </section>
    </AppLayout>
  );
}
