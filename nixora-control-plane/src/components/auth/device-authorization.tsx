"use client";

import { useState } from "react";
import { CheckCircle2, Clock3, Copy, Info } from "lucide-react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type AuthorizationStatus = "pending" | "approved" | "expired";

interface DeviceAuthorizationProps {
  initialStatus?: AuthorizationStatus;
}

const demoRegistrationSecret = "nxra_demo_secret_not_valid";

export function DeviceAuthorization({
  initialStatus = "pending",
}: DeviceAuthorizationProps) {
  const [status, setStatus] = useState<AuthorizationStatus>(initialStatus);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  function handleReveal() {
    if (isRevealed) return;
    setIsRevealed(true);
  }

  async function handleCopy() {
    if (!isRevealed || isCopied) return;

    try {
      await navigator.clipboard.writeText(demoRegistrationSecret);
      setIsCopied(true);
    } catch {
      // Clipboard access may be unavailable in some browser contexts.
    }
  }

  function handleAuthorize() {
    setStatus("approved");
    setIsRevealed(false);
    setIsCopied(false);
  }

  function handleRestart() {
    setStatus("pending");
    setIsRevealed(false);
    setIsCopied(false);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#0A0A0D] px-4 py-8 text-[#F4F4F5] sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto w-full max-w-140">
        <Card className="w-full overflow-hidden  shadow-none">
          <CardContent className="p-5 sm:p-7 md:p-8 lg:p-9">
            {/* Pending State */}
            {status === "pending" && (
              <>
                <div className="text-center">
                  <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.035em] text-[#EDEDED] min-[400px]:text-[27px] sm:text-[30px] md:text-[32px]">
                    Authorize your CLI device
                  </h1>

                  <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                    Confirm that this device matches the one requesting access
                    from your CLI.
                  </p>
                </div>

                {/* Device Details */}
                <div className="mt-6 rounded-lg border border-[#29292F] bg-[#101012] p-4 sm:mt-8 sm:p-5">
                  <p className="text-xs text-[#85858F] sm:text-[13px]">
                    Device
                  </p>

                  <p className="mt-1.5 wrap-break-word text-sm font-medium text-[#E4E4E7] sm:text-[15px]">
                    Alex’s development laptop
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <Clock3
                      className="size-3.5 text-[#F5A524]"
                      strokeWidth={1.8}
                    />
                    <span className="text-xs font-medium text-[#F5A524]">
                      Pending authorization
                    </span>
                  </div>
                </div>

                {/* Device Code */}
                <div className="mt-5 sm:mt-6">
                  <p className="text-xs font-medium text-[#D4D4D8] sm:text-sm">
                    Device code
                  </p>

                  <div className="mt-2 flex min-h-11 items-center justify-center rounded-md border border-[#29292F] bg-[#101012] px-3 py-2 text-sm font-semibold tracking-[0.12em] text-[#E4E4E7] sm:min-h-12 sm:text-base">
                    NXRA · Q7KT
                  </div>

                  <p className="mt-2 text-[11px] leading-5 text-[#85858F] sm:text-xs">
                    Make sure this code matches the one displayed in your CLI.
                  </p>
                </div>

                {/* Secret Information */}
                <div className="mt-5 rounded-lg border border-[#29292F] bg-[#1A1A1A] p-3.5 sm:mt-6 sm:p-4">
                  <div className="flex items-start gap-2.5">
                    <Info className="mt-0.5 size-4 shrink-0 text-[#B4A0FF]" />

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#B4A0FF] sm:text-sm">
                        One-time registration secret
                      </p>

                      <p className="mt-1.5 text-[12px] leading-[1.7] text-[#B4A0FF] sm:text-xs sm:leading-5 lg:text-1xl">
                        Protected until explicitly revealed. The real value
                        appears once and cannot be recovered. Do not share it or
                        include it in screenshots.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Registration Secret */}
                <div className="mt-5 sm:mt-6">
                  <label
                    htmlFor="registration-secret"
                    className="text-xs font-medium text-[#D4D4D8] sm:text-sm"
                  >
                    Registration secret
                  </label>

                  <div className="mt-2 flex min-w-0 flex-col gap-2 sm:flex-row">
                    <div
                      id="registration-secret"
                      className="flex min-h-11 min-w-0 flex-1 items-center overflow-hidden rounded-md border border-[#29292F] bg-[#101012] px-3 text-xs text-[#E4E4E7] sm:text-[13px]"
                    >
                      <span className="truncate">
                        {isRevealed
                          ? demoRegistrationSecret
                          : "•••• •••• •••• ••••"}
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReveal}
                      disabled={isRevealed}
                      className="h-10 w-full shrink-0 border-[#29292F] bg-transparent px-4 text-xs font-medium text-[#E4E4E7] hover:bg-white/5 hover:text-white disabled:opacity-50 sm:h-11 sm:w-auto cursor-pointer"
                    >
                      {isRevealed ? "Revealed" : "Reveal once"}
                    </Button>
                  </div>
                </div>

                {/* Copy Action */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopy}
                  disabled={!isRevealed || isCopied}
                  className="mt-3 h-10 w-full gap-2 border-[#29292F] bg-[#101012] px-3 text-xs font-medium text-[#D4D4D8] hover:bg-white/5 hover:text-white disabled:opacity-50 sm:w-auto sm:px-4 cursor-pointer"
                >
                  <Copy className="size-3.5" />
                  {isCopied ? "Copied" : "Copy once"}
                </Button>

                {/* Demo Note */}
                <p className="mt-4 text-[12px] leading-5 text-[#85858F] sm:text-[11px]">
                  Illustration only — no actual secret is stored in this design.
                  Poll at a restrained server-directed interval.
                </p>

                {/* Authorize */}
                <Button
                  type="button"
                  onClick={handleAuthorize}
                  className="btn-primary mt-5 h-11 w-full cursor-pointer rounded-md px-4 text-sm font-semibold text-black sm:mt-6 sm:h-12"
                >
                  Authorize device
                </Button>
              </>
            )}

            {/* Approved State */}
            {status === "approved" && (
              <>
                <div className="mx-auto mb-5 flex size-11 items-center justify-center rounded-xl bg-[#000000] text-[#45D483] sm:mb-6 sm:size-12">
                  <CheckCircle2
                    className="size-6 sm:size-7"
                    strokeWidth={1.7}
                  />
                </div>

                <div className="text-center">
                  <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.035em] text-[#EDEDED] min-[400px]:text-[27px] sm:text-[30px] md:text-[32px]">
                    Device authorized
                  </h1>

                  <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                    You can return to the CLI to continue. This authorization is
                    associated with Alex Lee.
                  </p>
                </div>

                <div className="mt-6 rounded-lg border border-[#29292F] bg-[#1A1A1A] p-4 sm:mt-8 sm:p-5">
                  <div className="flex items-start gap-2.5">
                    <Info className="mt-0.5 size-4 shrink-0 text-[#D4D4D4]" />

                    <div>
                      <p className="text-xs font-medium text-[#D4D4D8] sm:text-sm">
                        One-time secret is no longer available
                      </p>

                      <p className="mt-1.5 text-[11px] leading-[1.7] text-[#D4D4D4] sm:text-xs sm:leading-5">
                        Registration credentials are not retained in the
                        console.
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/workloads"
                  className="btn-primary mt-6 flex h-11 w-full items-center justify-center rounded-md text-sm font-semibold text-black sm:mt-7 sm:h-12"
                >
                  Go to workloads
                </Link>
              </>
            )}

            {/* Expired State */}
            {status === "expired" && (
              <>
                <div className="mx-auto mb-5 flex size-11 items-center justify-center rounded-xl bg-[#000000] text-[#F5A524] sm:mb-6 sm:size-12">
                  <Clock3 className="size-6 sm:size-7" strokeWidth={1.7} />
                </div>

                <div className="text-center">
                  <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.035em] text-[#EDEDED] min-[400px]:text-[27px] sm:text-[30px] md:text-[32px]">
                    Device authorization expired
                  </h1>

                  <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                    The code is no longer valid. Restart authorization in your
                    CLI to get a new code.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRestart}
                  className="mt-7 h-11 w-full rounded-md border-[#29292F] bg-transparent px-4 text-sm font-medium text-[#E4E4E7] hover:bg-white/5 hover:text-white sm:mt-9 sm:h-12"
                >
                  Restart instructions
                </Button>
              </>
            )}

            {/* Footer */}
            <div className="mt-7 border-t border-[#29292F] pt-4 sm:mt-8 sm:pt-5">
              <p className="text-center text-[10px] leading-5 text-[#85858F] sm:text-[11px]">
                © 2026 Nixora · Privacy · Terms
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
