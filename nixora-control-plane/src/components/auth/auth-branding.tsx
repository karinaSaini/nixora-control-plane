import { GitCommitHorizontal, ShieldCheck, CircleCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: GitCommitHorizontal,
    title: "Pin your source",
    description: "A commit or verified bundle.",
  },
  {
    icon: ShieldCheck,
    title: "Review with confidence",
    description: "Configuration and policy, together.",
  },
  {
    icon: CircleCheck,
    title: "Verify the outcome",
    description: "Follow events through reconciliation.",
  },
];

export function AuthBranding() {
  return (
    <aside className="relative hidden h-dvh min-h-0 flex-col overflow-hidden border-r border-white/8 bg-[#000000] px-5 py-10 sm:px-8 lg:flex lg:px-10 lg:py-10 xl:px-12 2xl:px-12">
      {" "}
      {/* Centered Content Wrapper */}
      <div className="relative z-10 mx-auto flex w-full max-w-140 flex-1 flex-col">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#8B5CF6] text-sm font-bold text-white">
            N
          </div>

          <span className="text-[18px] font-semibold tracking-tight text-[#EDEDED]">
            nixora
          </span>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 flex-col justify-center py-12">
          {/* Introduction */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B4A0FF]">
              The Nixora Control Plane
            </p>

            <h1 className="mt-5 text-[34px] font-semibold leading-[1.16] tracking-[-0.035em] text-[#EDEDED] xl:text-[42px] 2xl:text-[46px]">
              Every deployment.
              <br />A clear path forward.
            </h1>

            <p className="mt-5 max-w-97.5 text-[14px] leading-7 text-[#D4D4D4]">
              From immutable source to verified release, keep your team’s
              workloads under control.
            </p>
          </div>

          {/* Features Card */}
          <Card className="mt-11 w-full gap-0 rounded-xl border-0 bg-[#141218] py-0 shadow-none">
            <CardContent className="p-5 sm:p-6">
              <div className="space-y-0">
                {features.map(({ icon: Icon, title, description }, index) => (
                  <div
                    key={title}
                    className={`flex items-start gap-4 py-4 first:pt-0 last:pb-0 ${
                      index !== features.length - 1
                        ? "border-b border-white/[0.07]"
                        : ""
                    }`}
                  >
                    {/* Icon */}
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#141218] text-[#B4A0FF]">
                      <Icon
                        className={index === 0 ? "size-5" : "size-4.25"}
                        strokeWidth={1.8}
                      />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[13px] font-medium text-[#F4F4F5]">
                        {title}
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-[#92929B]">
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
        <div className="flex items-center border-t border-white/[0.07] pt-5">
          <p className="text-[11px] tracking-wide text-[#85858F]">
            Built for deliberate operations.
          </p>
        </div>
      </div>
    </aside>
  );
}
