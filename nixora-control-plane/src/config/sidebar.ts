export const sidebarNavigation = [
  {
    title: "Overview",
    href: "/",
    icon: "layout-dashboard",
  },
  {
    title: "Workloads",
    href: "/workloads",
    icon: "layers",
  },
  {
    title: "Deployments",
    href: "/deployments",
    icon: "rocket",
  },
  {
    title: "Approvals",
    href: "/approvals",
    icon: "shield-check",
  },
  {
    title: "Organization settings",
    href: "/organization",
    icon: "settings",
  },
] as const;

export const sidebarWorkspace = {
  name: "Meridian Engineering",
  description: "Production control plane",
};

export const sidebarFooter = {
  documentation: {
    label: "Documentation",
    href: "https://nixora.co.in/docs/",
  },
  version: "Console / v1",
};
