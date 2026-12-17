import type { ReactNode } from "react";
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type BannerVariant = "success" | "warning" | "error" | "load-error";

type ReferralBannerProps = {
  variant: BannerVariant;
  title: string;
  description: ReactNode;
  onRetry?: () => void;
  className?: string;
};

const variantStyles = {
  success: {
    container:
      "border-[#45D483] bg-[#EAF7EF] dark:border-[#45D483] dark:bg-[#0A1F14]",
    icon: "text-[#16794A] dark:text-[#45D483]",
    title: "text-[#16794A] dark:text-[#45D483]",
    description: "text-[#16794A] dark:text-[#45D483]",
    Icon: CircleCheck,
  },
  warning: {
    container:
      "border-[#9A5B00] bg-[#FFF6E5] dark:border-[#F5A524] dark:bg-[#1F1607]",
    icon: "text-[#9A5B00] dark:text-[#F5A524]",
    title: "text-[#9A5B00] dark:text-[#F5A524]",
    description: "text-[#9A5B00] dark:text-[#F5A524]",
    Icon: Clock,
  },
  error: {
    container:
      "border-[#C0262D] bg-[#FFECEC] dark:border-[#FF6166] dark:bg-[#240D0E]",
    icon: "text-[#C0262D] dark:text-[#FF6166]",
    title: "text-[#C0262D] dark:text-[#FF6166]",
    description: "text-[#C0262D] dark:text-[#FF6166]",
    Icon: TriangleAlert,
  },
  "load-error": {
    container:
      "border-[#D9D9D9] bg-[#F2F2F2] dark:border-[#333333] dark:bg-[#1A1A1A]",
    icon: "text-[#525252] dark:text-[#A3A3A3]",
    title: "text-[#171717] dark:text-[#F2F2F2]",
    description: "text-[#525252] dark:text-[#A3A3A3]",
    Icon: TriangleAlert,
  },
};

export function ReferralBanner({
  variant,
  title,
  description,
  onRetry,
  className = "",
}: ReferralBannerProps) {
  const styles = variantStyles[variant];
  const Icon = styles.Icon;

  return (
    <div
      role={variant === "success" ? "status" : "alert"}
      className={`mt-4 flex min-w-0 items-start gap-3 rounded-lg border p-4 ${styles.container} ${className}`}
    >
      <Icon
        size={18}
        strokeWidth={2.5}
        className={`mt-0.5 shrink-0 ${styles.icon}`}
      />

      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${styles.title}`}>{title}</p>

        <p className={`mt-1 text-xs leading-5 ${styles.description}`}>
          {description}
        </p>
      </div>

      {variant === "load-error" && onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="h-10 shrink-0 border-[#C7C7C7] bg-white px-5 text-xs text-[#171717] hover:bg-[#E5E5E5] dark:border-[#444444] dark:bg-[#2A2A2A] dark:text-[#F2F2F2] dark:hover:bg-[#363636] cursor-pointer"
        >
          Retry
        </Button>
      )}
    </div>
  );
}
