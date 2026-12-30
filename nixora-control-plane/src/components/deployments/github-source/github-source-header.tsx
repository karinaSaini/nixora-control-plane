import Link from "next/link";

type GitHubSourceHeaderProps = {
  browseOnly?: boolean;
};

export function GitHubSourceHeader({
  browseOnly = false,
}: GitHubSourceHeaderProps) {
  return (
    <header
      data-onboarding="github-repositories-header"
      className="mb-6 w-full"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1">
          <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-[28px]">
            {browseOnly ? "Browse GitHub repositories" : "Choose GitHub source"}
          </h1>

          <p className="app-page-description mt-1.5 text-sm leading-relaxed">
            {browseOnly
              ? "Browse repositories available to your connected GitHub account."
              : "Pin one exact commit for this deployment."}
          </p>
        </div>

        <Link
          data-onboarding="github-repositories-back"
          href={browseOnly ? "/organization/sources" : "/deployments/new"}
          className="btn-surface inline-flex h-10 w-full shrink-0 items-center justify-center px-4 text-sm font-medium transition-colors sm:w-auto cursor-pointer"
        >
          {browseOnly ? "Back to source connections" : "Back to deployment"}
        </Link>
      </div>
    </header>
  );
}
