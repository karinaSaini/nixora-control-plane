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

  const headingClass =
    "text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[32px]";

  const descriptionClass =
    "mx-auto mt-2 max-w-97.5 text-sm leading-6 text-muted-foreground";

  const detailBoxClass =
    "rounded-lg border border-border bg-background p-4 sm:p-5";

  const outlineButtonClass =
    "h-11 border-border bg-transparent text-foreground hover:bg-accent hover:text-foreground sm:h-12";

  const stateIconClass =
    "mx-auto mb-6 flex size-11 items-center justify-center rounded-xl border border-[#7D57EF]/10 bg-[#7D57EF]/[0.045] text-[#7D57EF] dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/[0.06] dark:text-[#B4A0FF] sm:mb-7 sm:size-12";

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#F7F6FA] px-5 py-20 text-foreground sm:px-8 lg:px-10 dark:bg-[#08070C]">
      {/* Subtle background depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.035),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.045),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-140">
        <Card className="w-full overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
          <CardContent className="p-6 sm:p-8">
            {/* Pending State */}
            {status === "pending" && (
              <>
                <div className="text-center">
                  <h1 className={headingClass}>Authorize your CLI device</h1>

                  <p className={descriptionClass}>
                    Confirm that this device matches the one requesting access
                    from your CLI.
                  </p>
                </div>

                {/* Device Details */}
                <div className={`${detailBoxClass} mt-8`}>
                  <p className="text-xs text-muted-foreground">Device</p>

                  <p className="mt-1.5 wrap-break-word text-sm font-medium text-foreground sm:text-[15px]">
                    Alex&apos;s development laptop
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <Clock3
                      className="size-3.5 text-[#7D57EF] dark:text-[#B4A0FF]"
                      strokeWidth={1.8}
                    />
                    <span className="text-xs font-medium text-[#7D57EF] dark:text-[#B4A0FF]">
                      Pending authorization
                    </span>
                  </div>
                </div>

                {/* Device Code */}
                <div className="mt-6">
                  <p className="text-xs font-medium text-foreground sm:text-sm">
                    Device code
                  </p>

                  <div className="mt-2 flex min-h-11 items-center justify-center rounded-md border border-border bg-background px-3 py-2 text-sm font-semibold tracking-[0.12em] text-foreground sm:min-h-12 sm:text-base">
                    NXRA · Q7KT
                  </div>

                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground sm:text-xs">
                    Make sure this code matches the one displayed in your CLI.
                  </p>
                </div>

                {/* Secret Information */}
                <div className="mt-6 rounded-lg border border-border bg-accent/40 p-4">
                  <div className="flex items-start gap-2.5">
                    <Info className="mt-0.5 size-4 shrink-0 text-[#7D57EF] dark:text-[#B4A0FF]" />

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground sm:text-sm">
                        One-time registration secret
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                        Protected until explicitly revealed. The real value
                        appears once and cannot be recovered. Do not share it or
                        include it in screenshots.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Registration Secret */}
                <div className="mt-6">
                  <label
                    htmlFor="registration-secret"
                    className="text-xs font-medium text-foreground sm:text-sm"
                  >
                    Registration secret
                  </label>

                  <div className="mt-2 flex min-w-0 flex-col gap-2 sm:flex-row">
                    <div
                      id="registration-secret"
                      className="flex min-h-11 min-w-0 flex-1 items-center overflow-hidden rounded-md border border-input bg-background px-3 text-xs text-foreground sm:text-[13px]"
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
                      className={`${outlineButtonClass} w-full shrink-0 px-4 text-xs font-medium sm:w-auto cursor-pointer`}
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
                  className={`${outlineButtonClass} mt-3 h-10 w-full gap-2 px-4 text-xs font-medium sm:w-auto cursor-pointer`}
                >
                  <Copy className="size-3.5" />
                  {isCopied ? "Copied" : "Copy once"}
                </Button>

                <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
                  Illustration only. No actual secret is stored in this design.
                  Poll at a restrained server-directed interval.
                </p>

                {/* Authorize */}
                <Button
                  type="button"
                  onClick={handleAuthorize}
                  className="btn-primary mt-6 h-11 w-full cursor-pointer rounded-md px-4 text-sm font-semibold sm:h-12"
                >
                  Authorize device
                </Button>
              </>
            )}

            {/* Approved State */}
            {status === "approved" && (
              <>
                <div className={stateIconClass}>
                  <CheckCircle2
                    className="size-5 sm:size-6"
                    strokeWidth={1.8}
                  />
                </div>

                <div className="text-center">
                  <h1 className={headingClass}>Device authorized</h1>

                  <p className={descriptionClass}>
                    You can return to the CLI to continue. This authorization is
                    associated with Alex Lee.
                  </p>
                </div>

                <div className={`${detailBoxClass} mt-8`}>
                  <div className="flex items-start gap-2.5">
                    <Info className="mt-0.5 size-4 shrink-0 text-[#7D57EF] dark:text-[#B4A0FF]" />

                    <div>
                      <p className="text-xs font-medium text-foreground sm:text-sm">
                        One-time secret is no longer available
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                        Registration credentials are not retained in the
                        console.
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/workloads"
                  className="btn-primary mt-7 flex h-11 w-full items-center justify-center rounded-md text-sm font-semibold sm:h-12"
                >
                  Go to workloads
                </Link>
              </>
            )}

            {/* Expired State */}
            {status === "expired" && (
              <>
                <div className={stateIconClass}>
                  <Clock3 className="size-5 sm:size-6" strokeWidth={1.8} />
                </div>

                <div className="text-center">
                  <h1 className={headingClass}>Device authorization expired</h1>

                  <p className={descriptionClass}>
                    The code is no longer valid. Restart authorization in your
                    CLI to get a new code.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRestart}
                  className={`${outlineButtonClass} mt-8 w-full rounded-md px-4 text-sm font-medium`}
                >
                  Restart instructions
                </Button>
              </>
            )}

            {/* Footer */}
            <div className="mt-8 border-t border-border pt-5">
              <p className="text-center text-[11px] text-muted-foreground">
                © 2026 Nixora · Privacy · Terms
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
