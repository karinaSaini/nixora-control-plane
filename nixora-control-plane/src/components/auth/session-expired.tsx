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
    <main className="flex min-h-dvh items-center justify-center bg-[#0A0A0D] px-4 py-8 text-[#F4F4F5] sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto w-full max-w-125">
        <Card className="w-full overflow-hidden  shadow-none">
          <CardContent className="p-5 sm:p-7 md:p-8 lg:p-9">
            {/* Icon */}
            <div className="mx-auto mb-5 flex size-11 items-center justify-center rounded-xl bg-[#141218] text-[#B4A0FF] sm:mb-6 sm:size-12">
              <Clock3 className="size-5.5 sm:size-6" strokeWidth={1.7} />
            </div>

            {/* Heading */}
            <div className="text-center">
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.035em] text-[#EDEDED] min-[400px]:text-[27px] sm:text-[30px] md:text-[32px]">
                Your session ended
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                Sign in again to continue reviewing your deployment. Your
                intended destination has been kept.
              </p>
            </div>

            {/* Deployment details */}

            {/* Deployment details */}
            <div className="mt-6 rounded-lg border border-[#29292F] bg-[#101012] p-3.5 text-center sm:mt-8 sm:p-4">
              <p className="text-xs text-[#85858F] sm:text-[13px]">
                Deployment
              </p>

              <p className="mt-1 break-all text-sm font-medium text-[#E4E4E7] sm:text-[15px]">
                {deploymentId}
              </p>
            </div>

            {/* CTA */}
            <Link
              href={signInUrl}
              className="btn-primary mt-5 flex min-h-11 w-full items-center justify-center rounded-md px-4 py-2.5 text-center text-[13px] font-semibold text-black transition-colors sm:mt-6 sm:min-h-12 sm:text-sm"
            >
              Sign in to continue
            </Link>

            {/* Security note */}
            <p className="mx-auto mt-5 max-w-97.5 text-center text-[11px] leading-[1.7] text-[#85858F] sm:mt-6 sm:text-xs sm:leading-5">
              Refresh is attempted once before this view. No refresh token is
              exposed.
            </p>

            {/* Footer */}
            <div className="mt-6 border-t border-[#29292F] pt-4 sm:mt-8 sm:pt-5">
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
