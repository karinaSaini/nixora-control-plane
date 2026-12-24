import { AlertTriangle, Info } from "lucide-react";

type ComparisonNoticeProps = {
  isNoBaseline: boolean;
  isPartial: boolean;
};

export function ComparisonNotice({
  isNoBaseline,
  isPartial,
}: ComparisonNoticeProps) {
  const notice = isNoBaseline
    ? {
        title: "No baseline available",
        description:
          "No previous successful active deployment was available for comparison. Source files, dependencies, and build artifacts cannot be compared against a baseline. Publishing isn’t affected.",
        icon: Info,
        iconClassName: "text-muted-foreground",
        containerClassName: "border border-foreground/15 bg-muted",
        titleClassName: "text-foreground",
      }
    : isPartial
      ? {
          title: "Partial comparison",
          description:
            "Some comparisons couldn’t be completed. They’re marked as unavailable instead of guessed. Publishing isn’t affected.",
          icon: AlertTriangle,
          iconClassName: "text-amber-600 dark:text-amber-400",
          containerClassName: "border-amber-500/20 bg-amber-500/10",
          titleClassName: "text-amber-600 dark:text-amber-400",
        }
      : {
          title: "Read-only comparison",
          description:
            "What changed since the previous active deployment. Measured differences don’t show that a change caused a performance or security effect. It doesn’t block or change the deployment.",
          icon: Info,
          iconClassName: "text-muted-foreground",
          containerClassName: "border border-foreground/15 bg-muted",
          titleClassName: "text-foreground",
        };

  const Icon = notice.icon;

  return (
    <section
      role="status"
      className={`flex min-w-0 items-start gap-3 rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 ${notice.containerClassName}`}
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 size-4 shrink-0 ${notice.iconClassName}`}
      />

      <div className="min-w-0 flex-1 space-y-1">
        <h2
          className={`text-sm font-medium leading-5 ${notice.titleClassName}`}
        >
          {notice.title}
        </h2>

        <p className="wrap-break-word text-sm leading-relaxed text-muted-foreground">
          {notice.description}
        </p>
      </div>
    </section>
  );
}
