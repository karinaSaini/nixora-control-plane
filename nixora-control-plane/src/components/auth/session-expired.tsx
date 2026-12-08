import Link from "next/link";
import { Clock3 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface SessionExpiredProps {
  deploymentId?: string;
  returnTo?: string;
}

export function SessionExpired({
  deploymentId = "dpl_0187",
  returnTo = `/deployments/${deploymentId}`,
}: SessionExpiredProps) {
  const signInUrl = `/sign-in?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#F7F6FA] px-5 py-20 text-foreground sm:px-8 lg:px-10 dark:bg-[#08070C]">
      {/* Subtle background depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.035),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.045),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-125">
        <Card className="w-full overflow-hidden rounded-xl border border-border bg-card py-0 shadow-none">
          <CardContent className="p-6 sm:p-8">
            {/* Icon */}
            <div className="mx-auto mb-6 flex size-11 items-center justify-center rounded-xl border border-[#7D57EF]/10 bg-[#7D57EF]/4.5 text-[#7D57EF] dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF] sm:mb-7 sm:size-12">
              <Clock3 className="size-5 sm:size-6" strokeWidth={1.8} />
            </div>

            {/* Heading */}
            <div className="text-center">
              <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[32px]">
                Your session ended
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-sm leading-6 text-muted-foreground">
                Sign in again to continue reviewing your deployment. Your
                intended destination has been kept.
              </p>
            </div>

            {/* Deployment Details */}
            <div className="mt-8 rounded-lg border border-border bg-background p-4 text-center">
              <p className="text-xs text-muted-foreground sm:text-[13px]">
                Deployment
              </p>

              <p className="mt-1 break-all text-sm font-medium text-foreground sm:text-[15px]">
                {deploymentId}
              </p>
            </div>

            {/* CTA */}
            <Link
              href={signInUrl}
              className="btn-primary mt-6 flex min-h-11 w-full items-center justify-center rounded-md px-4 py-2.5 text-center text-sm font-semibold sm:min-h-12"
            >
              Sign in to continue
            </Link>

            {/* Security Note */}
            <p className="mx-auto mt-6 max-w-97.5 text-center text-xs leading-5 text-muted-foreground">
              Refresh is attempted once before this view. No refresh token is
              exposed.
            </p>

            {/* Footer */}
            <div className="mt-8 border-t border-border pt-5">
              <p className="text-center text-[11px] leading-5 text-muted-foreground">
                © 2026 Nixora · Privacy · Terms
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
