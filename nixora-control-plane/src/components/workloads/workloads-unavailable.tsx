"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ChevronDown, CloudOff, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function WorkloadsErrorState() {
  const [isRetrying, setIsRetrying] = useState(false);

  function handleRetry() {
    if (isRetrying) return;

    setIsRetrying(true);

    // Temporary frontend interaction until backend integration.
    setTimeout(() => {
      setIsRetrying(false);
    }, 1000);
  }

  return (
    <section className="w-full space-y-5">
      {/* Temporary service warning */}
      <div className="flex items-start gap-3 rounded-lg border border-amber-500/15 bg-amber-500/[0.07] px-4 py-4 sm:px-5">
        <AlertCircle
          className="mt-0.5 size-4.5 shrink-0 text-[#F5A524]"
          strokeWidth={1.8}
        />

        <div className="min-w-0">
          <p className="text-sm font-medium text-[#F5A524]">
            Some operations are temporarily unavailable
          </p>

          <p className="mt-1 text-sm leading-5 text-[#F5A524]">
            Your session is still active. Try again in a moment.
          </p>
        </div>
      </div>

      {/* Error State Card */}
      <Card className="flex min-h-122.5 w-full min-w-0 flex-col overflow-hidden rounded-xl  p-0 shadow-none">
        <CardContent className="flex flex-1 flex-col p-0">
          {/* Main Content */}
          <div className="flex flex-1 flex-col items-center justify-center px-5 py-16 text-center sm:px-10">
            {/* Icon */}
            <div className="mb-7 flex size-17 items-center justify-center rounded-2xl border border-[#A78BFA]/15 bg-[#A78BFA]/8">
              <CloudOff className="size-8 text-[#B4A0FF]" strokeWidth={1.6} />
            </div>

            {/* Message */}
            <div className="max-w-xl">
              <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5] sm:text-2xl">
                We couldn&apos;t load your workloads
              </h2>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#92929B]">
                No changes were made. Your filters and any unsaved work are
                kept. Retry to reload this view.
              </p>
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-col items-center gap-3">
              <Button
                type="button"
                onClick={handleRetry}
                disabled={isRetrying}
                className="btn-primary h-11 min-w-28 cursor-pointer gap-2 px-5"
              >
                <RefreshCw
                  className={`size-4 ${isRetrying ? "animate-spin" : ""}`}
                />
                {isRetrying ? "Retrying..." : "Retry"}
              </Button>

              <Link
                href="/"
                className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-white/4.5 hover:text-white"
              >
                Back to overview
              </Link>
            </div>
          </div>

          {/* Support Details */}
          <div className="border-t border-[#29292F] px-5 py-4 sm:px-6">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm text-[#92929B] transition-colors hover:text-[#E4E4E7] [&::-webkit-details-marker]:hidden">
                <span>Support details</span>

                <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>

              <div className="mt-4 rounded-lg border border-white/6 bg-white/2 p-4">
                <p className="text-sm leading-6 text-[#A1A1AA]">
                  We couldn&apos;t retrieve your workloads at this time. If this
                  issue continues, contact your support team.
                </p>
              </div>
            </details>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
