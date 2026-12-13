"use client";

export type DeploymentTab = "overview" | "events" | "logs" | "steps";

type DeploymentDetailTabsProps = {
  activeTab: DeploymentTab;
  onTabChange: (tab: DeploymentTab) => void;
};

const tabs: { label: string; value: DeploymentTab }[] = [
  { label: "Overview", value: "overview" },
  { label: "Events", value: "events" },
  { label: "Logs", value: "logs" },
  { label: "Steps", value: "steps" },
];

export function DeploymentDetailTabs({
  activeTab,
  onTabChange,
}: DeploymentDetailTabsProps) {
  return (
    <nav
      aria-label="Deployment details"
      className="advanced-tabs w-full min-w-0 flex-nowrap gap-1 overflow-hidden p-1 sm:w-fit sm:gap-2 sm:p-2"
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.value;

        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onTabChange(tab.value)}
            aria-current={active ? "page" : undefined}
            className={`advanced-tab min-w-0 flex-1 whitespace-nowrap px-1 py-2 text-[11px] sm:min-w-24 sm:flex-none sm:px-4 sm:py-3 sm:text-[13px] ${
              active ? "advanced-tab-active" : "advanced-tab-inactive"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
