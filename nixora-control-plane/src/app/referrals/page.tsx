"use client";

import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import {
  InviteSection,
  type TestResponse,
} from "@/components/referrals/invite-section";
import SentInvitations from "@/components/referrals/sent-invitations";
import { ReferralSidebar } from "@/components/referrals/referral-sidebar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ReferralsPage() {
  const [testResponse, setTestResponse] = useState<TestResponse>("success");

  return (
    <AppLayout>
      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* Page Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="app-page-heading text-2xl font-semibold tracking-tight">
              Referrals
            </h1>

            <p className="app-page-description mt-2 text-sm leading-6">
              Share your referral code, or invite someone by email.
            </p>
          </div>

          {/* Temporary State Testing */}
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-52.5">
            <label className="text-xs font-medium text-muted-foreground">
              Temporary state testing
            </label>

            <Select
              value={testResponse}
              onValueChange={(value) => setTestResponse(value as TestResponse)}
            >
              <SelectTrigger className="h-9 w-full bg-card text-xs sm:w-55">
                <SelectValue placeholder="Select a response" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="rate-limit">Rate limited (429)</SelectItem>
                <SelectItem value="email-error">
                  Email service unavailable
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Referral Content */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(320px,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <InviteSection testResponse={testResponse} />
            <SentInvitations />
          </div>

          <ReferralSidebar />
        </div>
      </section>
    </AppLayout>
  );
}
