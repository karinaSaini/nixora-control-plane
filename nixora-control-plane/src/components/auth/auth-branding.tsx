import Image from "next/image";
import { GitCommitHorizontal, ShieldCheck, CircleCheck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: GitCommitHorizontal,
    title: "Pin your source",
    description: "Deploy an exact commit or a verified bundle.",
  },
  {
    icon: ShieldCheck,
    title: "Review before release",
    description: "Check configuration and policy in one place.",
  },
  {
    icon: CircleCheck,
    title: "Verify the outcome",
    description: "Follow deployment events until the release is verified.",
  },
];

export function AuthBranding() {
  return (
    <aside className="relative hidden min-h-dvh flex-col overflow-hidden border-r border-[#F0F0F0] bg-[#FAFAFA] px-8 py-8 dark:border-[#181818] dark:bg-[#000000] lg:flex xl:px-10 xl:py-10 2xl:px-12">
      {/* Subtle ambient depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[38%] size-110 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7D57EF]/[0.035] blur-[110px] dark:bg-[#7D57EF]/5.5"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-140 flex-1 flex-col">
        {/* Brand */}
        <div className="flex items-center">
          <Image
            src="/nixora-logo-light.svg"
            alt="Nixora"
            width={140}
            height={56}
            priority
            className="h-8 w-auto object-contain dark:hidden"
          />

          <Image
            src="/nixora-logo.svg"
            alt="Nixora"
            width={140}
            height={56}
            priority
            className="hidden h-8 w-auto object-contain dark:block"
          />
        </div>

        {/* Main Content */}
        <div className="flex flex-1 flex-col justify-center py-10 xl:py-12">
          {/* Introduction */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7D57EF] dark:text-[#B4A0FF]">
              The Nixora Control Plane
            </p>

            <h1 className="mt-5 text-[34px] font-semibold leading-[1.16] tracking-[-0.04em] text-foreground xl:text-[42px] 2xl:text-[46px]">
              Every deployment.
              <br />A clear path forward.
            </h1>

            <p className="mt-5 max-w-97.5 text-[14px] leading-7 text-muted-foreground">
              Deploy your team&apos;s workloads from a fixed source and follow each
              release until it is verified.
            </p>
          </div>

          {/* Features Card */}
          <Card className="mt-9 w-full gap-0 rounded-2xl border border-[#EAE7F0] bg-white/80 py-0 shadow-[0_8px_32px_rgba(30,20,60,0.035)] xl:mt-11 dark:border-[#25212E] dark:bg-[#0A0A0C]/90 dark:shadow-[0_8px_32px_rgba(0,0,0,0.18)]">
            <CardContent className="p-5 sm:p-6">
              <div className="space-y-0">
                {features.map(({ icon: Icon, title, description }, index) => (
                  <div
                    key={title}
                    className={`flex items-start gap-4 py-4 first:pt-0 last:pb-0 ${
                      index !== features.length - 1
                        ? "border-b border-[#ECE9F1] dark:border-[#25212E]"
                        : ""
                    }`}
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#7D57EF]/15 bg-[#7D57EF]/6 text-[#7D57EF] dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF]">
                      <Icon className="size-4.5" strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0 pt-0.5">
                      <p className="text-[13px] font-medium tracking-[-0.01em] text-foreground">
                        {title}
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="flex items-center border-border pt-5">
          <p className="text-[11px] tracking-[0.04em] text-muted-foreground">
            Built for deliberate operations.
          </p>
        </div>
      </div>
    </aside>
  );
}
