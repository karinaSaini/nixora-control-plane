import Link from "next/link";

type OrganizationHeaderProps = {
  activeTab?: "members" | "sources";
  title?: string;
  description?: string;
};

export function OrganizationHeader({
  activeTab = "members",
  title = "Organization context, members and invitations",
  description = "Current membership is context-only. Invitation management is limited to supported creation.",
}: OrganizationHeaderProps) {
  const tabs = [
    { label: "Members", href: "/organization", key: "members" },
    {
      label: "Source connections",
      href: "/organization/sources",
      key: "sources",
    },
  ] as const;

  return (
    <div className=" border-border">
      <div className="mb-6">
        <p className="mb-2 text-sm text-muted-foreground">
          Organization settings
        </p>

        <h1 className="app-page-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>

        <p className="app-page-description mt-2 max-w-2xl text-sm leading-6">
          {description}
        </p>
      </div>

      <nav className="advanced-tabs" aria-label="Organization settings">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;

          return (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`advanced-tab ${
                isActive ? "advanced-tab-active" : "advanced-tab-inactive"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
