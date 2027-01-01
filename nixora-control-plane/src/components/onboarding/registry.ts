import type { OnboardingPageConfig } from "./types";

export const onboardingRegistry: OnboardingPageConfig[] = [
  {
    route: "/",
    label: "Overview",

    tour: {
      id: "overview-tour",
      route: "/",
      title: "Your Nixora overview",
      description:
        "See your workloads, recent deployments and the actions you can start from this page.",
      steps: [
        {
          id: "overview-stats",
          target: '[data-onboarding="overview-stats"]',
          title: "Platform totals",
          description:
            "See your total workloads, latest deployment, deployments in progress and most recent successful deployment.",
          placement: "bottom",
        },
        {
          id: "needs-attention",
          target: '[data-onboarding="needs-attention"]',
          title: "Needs attention",
          description:
            "Find deployments awaiting approval or deployments that have failed. Open an item to review its details.",
          placement: "right",
        },
        {
          id: "recent-deployments",
          target: '[data-onboarding="recent-deployments"]',
          title: "Recent deployments",
          description:
            "Review recent deployment records, including their workload, provider, runtime, status and creation time.",
          placement: "top",
        },
        {
          id: "quick-actions",
          target: '[data-onboarding="quick-actions"]',
          title: "Quick actions",
          description:
            "Create a workload, start a deployment, attach a source or invite members.",
          placement: "left",
        },
        {
          id: "overview-workloads",
          target: '[data-onboarding="overview-workloads"]',
          title: "Your workloads",
          description:
            "See your latest workloads with their type, provider, runtime, environment and current status.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Overview",
      description:
        "See workloads and deployment activity across your organization.",
      tourId: "overview-tour",
      sections: [
        {
          title: "Platform statistics",
          description:
            "Monitor workload totals, deployment activity and your last successful deployment.",
        },
        {
          title: "Deployment attention",
          description:
            "Find deployments that are waiting for approval or have failed.",
        },
        {
          title: "Quick actions and workloads",
          description:
            "Start a common action or open one of your workloads.",
        },
      ],
    },
  },

  {
    route: "/workloads",
    label: "Workloads",

    tour: {
      id: "workloads-tour",
      route: "/workloads",
      title: "Manage your workloads",
      description:
        "Learn how to create, find and manage your application workloads in Nixora.",
      steps: [
        {
          id: "workloads-create",
          target: '[data-onboarding="workloads-create"]',
          title: "Create a workload",
          description:
            "Create a workload for each application you want to manage in Nixora.",
          placement: "bottom",
        },
        {
          id: "workloads-toolbar",
          target: '[data-onboarding="workloads-toolbar"]',
          title: "Find the right workload",
          description:
            "Search by workload name, filter by environment, type or status, and sort by the last updated date. Clear filters to reset your view.",
          placement: "bottom",
        },
        {
          id: "workloads-list",
          target: '[data-onboarding="workloads-list"]',
          title: "Your workloads",
          description:
            "Review each workload's type, environment, provider, active deployment, last updated date and status. Open a workload to see its details, or use its actions to view deployment history, edit configuration, archive or unarchive it.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Workloads",
      description:
        "Manage and monitor the applications configured in your Nixora organization.",
      tourId: "workloads-tour",
      sections: [
        {
          title: "Create workloads",
          description:
            "Create a workload to start managing an application through Nixora.",
        },
        {
          title: "Search and organize",
          description:
            "Find workloads using name search, environment, type and status filters. Sort the list by its last updated date.",
        },
        {
          title: "Workload management",
          description:
            "Open workload details, review deployment history, edit active workload configuration, or archive and unarchive workloads.",
        },
      ],
    },
  },

  {
    route: "/workloads/create",
    label: "Create workload",

    tour: {
      id: "create-workload-tour",
      route: "/workloads/create",
      title: "Create your workload",
      description:
        "Learn how to configure and create a frontend workload in Nixora.",
      steps: [
        {
          id: "create-workload-heading",
          target: '[data-onboarding="create-workload-heading"]',
          title: "Create workload",
          description:
            "Set up a frontend application workload. Frontend apps currently deploy to Cloudflare from a verified source bundle.",
          placement: "bottom",
        },
        {
          id: "create-workload-name",
          target: '[data-onboarding="create-workload-name"]',
          title: "Workload name",
          description:
            "Enter a unique name for your workload. Nixora generates its slug from the name and shows Production as the scope.",
          placement: "bottom",
        },
        {
          id: "create-workload-environment",
          target: '[data-onboarding="create-workload-environment"]',
          title: "Environment",
          description:
            "Choose the environment this workload belongs to: preview, dev, staging, qa, prod or uat.",
          placement: "bottom",
        },
        {
          id: "create-workload-provider",
          target: '[data-onboarding="create-workload-provider"]',
          title: "Deployment provider",
          description:
            "Cloudflare is the currently supported provider for frontend app workloads.",
          placement: "bottom",
        },
        {
          id: "create-workload-runtime",
          target: '[data-onboarding="create-workload-runtime"]',
          title: "Runtime target",
          description:
            "Choose Static site for Cloudflare Pages or SSR application for a Cloudflare Worker. SSR requires a wrangler configuration file with a main entry.",
          placement: "bottom",
        },
        {
          id: "create-workload-metadata",
          target: '[data-onboarding="create-workload-metadata"]',
          title: "Optional metadata",
          description:
            "Expand this section to add custom JSON metadata for your workload. The JSON is validated before creation.",
          placement: "bottom",
        },
        {
          id: "create-workload-actions",
          target: '[data-onboarding="create-workload-actions"]',
          title: "Create your workload",
          description:
            "Create workload submits your configuration. Cancel takes you back to the Workloads page.",
          placement: "top",
        },
        {
          id: "create-workload-next-steps",
          target: '[data-onboarding="create-workload-next-steps"]',
          title: "What happens next",
          description:
            "After creation, upload a source bundle, wait for verification, create a deployment and follow its build and release.",
          placement: "left",
        },
      ],
    },

    help: {
      title: "Create workload",
      description:
        "Configure a frontend application workload before managing its source bundles and deployments.",
      tourId: "create-workload-tour",
      sections: [
        {
          title: "Workload details",
          description:
            "Enter a unique workload name and choose an environment: preview, dev, staging, qa, prod or uat. The workload type is currently fixed to frontend_app.",
        },
        {
          title: "Provider and runtime",
          description:
            "Frontend workloads currently use Cloudflare. Choose Static site for Cloudflare Pages or SSR application for a Cloudflare Worker.",
        },
        {
          title: "Metadata",
          description:
            "Optionally attach custom JSON metadata to your workload. Invalid JSON must be corrected before creation.",
        },
        {
          title: "After creation",
          description:
            "Upload a source bundle, wait for verification, create a deployment and follow its build and release.",
        },
      ],
    },
  },

  {
    route: "/workloads/[workloadId]",
    label: "Workload details",

    tour: {
      id: "workload-details-tour",
      route: "/workloads/[workloadId]",
      title: "Explore your workload",
      description:
        "See your workload's deployments, configuration and source bundles.",
      steps: [
        {
          id: "workload-header",
          target: '[data-onboarding="workload-header"]',
          title: "Your workload",
          description:
            "See your workload name, current status, type, provider, environment and runtime target.",
          placement: "bottom",
        },
        {
          id: "workload-actions",
          target: '[data-onboarding="workload-actions"]',
          title: "Workload actions",
          description:
            "Upload a source bundle or start a new deployment for this workload.",
          placement: "bottom",
        },
        {
          id: "workload-active-deployment",
          target: '[data-onboarding="workload-active-deployment"]',
          title: "Active deployment",
          description:
            "Review the latest active deployment, its status, source, configuration revision and live site URL. You can also open or copy the site URL.",
          placement: "top",
        },
        {
          id: "workload-recent-deployments",
          target: '[data-onboarding="workload-recent-deployments"]',
          title: "Recent deployments",
          description:
            "Track the latest three deployments, check their status and creation time, or open the full deployment list.",
          placement: "top",
        },
        {
          id: "workload-configuration",
          target: '[data-onboarding="workload-configuration"]',
          title: "Workload configuration",
          description:
            "Review the workload type, provider, runtime target, environment, configuration revision and workload ID. Use Edit configuration to update its settings.",
          placement: "top",
        },
        {
          id: "workload-source-bundles",
          target: '[data-onboarding="workload-source-bundles"]',
          title: "Source bundles",
          description:
            "Review uploaded source bundles, their verification status and filenames. Open a bundle to inspect its details, or use View all to see the complete list.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Workload details",
      description:
        "View and manage an individual frontend workload, its deployments, configuration and source bundles.",
      tourId: "workload-details-tour",
      sections: [
        {
          title: "Overview",
          description:
            "Review workload details, active deployment information, recent deployment activity, configuration and uploaded source bundles.",
        },
        {
          title: "Sources",
          description:
            "View uploaded source bundles, check their verification status, open bundle details and upload new bundles.",
        },
        {
          title: "Configuration",
          description:
            "Review workload settings and use Edit configuration to update them.",
        },
        {
          title: "Delete workload",
          description:
            "Use the destructive actions section to permanently delete a workload. You cannot undo this.",
        },
      ],
    },
  },

  {
    route: "/workloads/[workloadId]/configuration/edit",
    label: "Edit configuration",

    tour: {
      id: "edit-configuration-tour",
      route: "/workloads/[workloadId]/configuration/edit",
      title: "Edit workload configuration",
      description:
        "Learn how to update workload settings and save your changes.",
      steps: [
        {
          id: "edit-config-identity",
          target: '[data-onboarding="edit-config-identity"]',
          title: "Workload configuration",
          description:
            "Update the workload name, workload type and environment.",
          placement: "bottom",
        },
        {
          id: "edit-config-infrastructure",
          target: '[data-onboarding="edit-config-infrastructure"]',
          title: "Infrastructure and runtime",
          description:
            "Choose the cloud provider and runtime target that define where and how your workload runs.",
          placement: "bottom",
        },
        {
          id: "edit-config-metadata",
          target: '[data-onboarding="edit-config-metadata"]',
          title: "Optional metadata",
          description:
            "Add or update custom JSON metadata. Nixora validates the JSON object before saving your configuration.",
          placement: "top",
        },
        {
          id: "edit-config-actions",
          target: '[data-onboarding="edit-config-actions"]',
          title: "Save configuration",
          description:
            "Save configuration applies your changes. Cancel returns to workload details without saving your draft.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Edit configuration",
      description:
        "Update your workload settings and manage configuration revisions.",
      tourId: "edit-configuration-tour",
      sections: [
        {
          title: "Editing workload settings",
          description:
            "Update the workload name, type and environment. Only changed fields are included in the update request.",
        },
        {
          title: "Provider and runtime",
          description:
            "Configure the cloud provider and runtime target for your workload.",
        },
        {
          title: "Metadata",
          description:
            "Optionally add custom JSON metadata. It must be a valid JSON object before saving.",
        },
        {
          title: "Configuration revisions",
          description:
            "Nixora checks the configuration revision on each save so you don't overwrite newer changes. If someone saved another update first, you can reload and compare revisions. Your local draft is kept.",
        },
        {
          title: "Saving changes",
          description:
            "Save configuration submits your changes. Archived workloads cannot be edited. Cancel returns to workload details.",
        },
      ],
    },
  },

  {
    route: "/workloads/[workloadId]/sources/upload",
    label: "Upload source bundle",

    tour: {
      id: "upload-source-bundle-tour",
      route: "/workloads/[workloadId]/sources/upload",
      title: "Upload a source bundle",
      description:
        "Learn how to prepare and upload your application source archive.",
      steps: [
        {
          id: "source-upload-archive",
          target: '[data-onboarding="source-upload-archive"]',
          title: "Choose your source archive",
          description:
            "Select your application source as a ZIP, TAR or GZIP archive. Files up to 100 MB are supported. Nixora calculates the archive's SHA-256 checksum.",
          placement: "bottom",
        },
        {
          id: "source-upload-project-root",
          target: '[data-onboarding="source-upload-project-root"]',
          title: "Specify the project root",
          description:
            "Use the default root (.) if your application is at the archive's top level. For monorepos, enter the application subfolder, such as apps/storefront.",
          placement: "bottom",
        },
        {
          id: "source-upload-submit",
          target: '[data-onboarding="source-upload-submit"]',
          title: "Upload your bundle",
          description:
            "Once an archive is selected and its checksum is ready, start the upload. Nixora will then verify the source bundle before making it available for deployment.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Upload source bundle",
      description:
        "Upload an application source archive and have Nixora verify it before deployment.",
      tourId: "upload-source-bundle-tour",
      sections: [
        {
          title: "Supported archives",
          description:
            "Upload ZIP, TAR or GZIP archives. The maximum supported file size is 100 MB.",
        },
        {
          title: "SHA-256 checksum",
          description:
            "Nixora calculates the SHA-256 checksum of your selected archive.",
        },
        {
          title: "Project root",
          description:
            "Specify the application directory inside your archive. Use . for the archive root or a subfolder for monorepos.",
        },
        {
          title: "Upload and verification",
          description:
            "After uploading, Nixora verifies the archive's integrity, source structure and checksum before making it available for deployment.",
        },
      ],
    },
  },

  {
    route: "/workloads/[workloadId]/sources/[sourceBundleId]",
    label: "Source bundle details",

    tour: {
      id: "source-bundle-detail-tour",
      route: "/workloads/[workloadId]/sources/[sourceBundleId]",
      title: "Your verified source bundle",
      description:
        "Review the verified source bundle and learn how to deploy it.",
      steps: [
        {
          id: "source-bundle-header",
          target: '[data-onboarding="source-bundle-header"]',
          title: "Source bundle status",
          description:
            "See whether your source bundle is verified.",
          placement: "bottom",
        },
        {
          id: "source-bundle-verification",
          target: '[data-onboarding="source-bundle-verification"]',
          title: "Verification progress",
          description:
            "Review the completed steps that prepared and verified this source bundle.",
          placement: "bottom",
        },
        {
          id: "source-bundle-details",
          target: '[data-onboarding="source-bundle-details"]',
          title: "Bundle details",
          description:
            "Review the bundle identifiers, archive information, checksum and project root.",
          placement: "top",
        },
        {
          id: "source-bundle-immutable",
          target: '[data-onboarding="source-bundle-immutable"]',
          title: "Immutable source",
          description:
            "This verified bundle cannot change. Uploading another archive creates a separate bundle.",
          placement: "top",
        },
        {
          id: "source-bundle-deploy",
          target: '[data-onboarding="source-bundle-deploy"]',
          title: "Deploy this bundle",
          description:
            "Continue to deployment setup using this verified source bundle.",
          placement: "bottom",
        },
      ],
    },

    help: {
      title: "Source bundle details",
      description:
        "Review your verified source bundle before starting a deployment.",
      tourId: "source-bundle-detail-tour",
      sections: [
        {
          title: "Verification",
          description:
            "The verification progress shows the completed source bundle preparation steps.",
        },
        {
          title: "Bundle details",
          description:
            "Review the bundle ID, workload ID, archive, size, SHA-256 checksum and project root.",
        },
        {
          title: "Immutable source",
          description:
            "A verified source bundle cannot change. Uploading a new archive creates a separate bundle.",
        },
        {
          title: "Deployment",
          description:
            "Select Deploy this bundle to continue to the deployment setup.",
        },
      ],
    },
  },

  {
    route: "/deployments/new",
    label: "New deployment",

    tour: {
      id: "new-deployment-tour",
      route: "/deployments/new",
      title: "Prepare a new deployment",
      description:
        "Learn how to select a workload, configure its source and prepare a deployment.",
      steps: [
        {
          id: "new-deployment-header",
          target: '[data-onboarding="new-deployment-header"]',
          title: "New deployment",
          description:
            "Start by choosing the workload you want to deploy. You can prepare a deployment for any active workload in your organization.",
          placement: "bottom",
        },
        {
          id: "new-deployment-workload-selector",
          target: '[data-onboarding="workload-selector-heading"]',
          title: "Choose a workload",
          description:
            "Select an active workload for your deployment. Review its details before continuing.",
          placement: "bottom",
        },
        {
          id: "new-deployment-search",
          target: '[data-onboarding="workload-selector-search"]',
          title: "Search workloads",
          description:
            "Search for a workload by name or slug. The list updates as you type.",
          placement: "bottom",
        },
        {
          id: "new-deployment-list",
          target: '[data-onboarding="workload-selector-list"]',
          title: "Review and select",
          description:
            "Review each workload's environment, type, provider, runtime and configuration revision. Select a card to choose your workload. Use pagination to browse more results.",
          placement: "bottom",
        },
        {
          id: "new-deployment-continue",
          target: '[data-onboarding="workload-selector-continue"]',
          title: "Continue",
          description:
            "Once you select a workload, click Continue to move to its deployment configuration.",
          placement: "top",
        },
        {
          id: "new-deployment-workload",
          target: '[data-onboarding="new-deployment-workload"]',
          title: "Workload details",
          description:
            "Review the selected workload's environment, provider, runtime and configuration revision before deployment.",
          placement: "bottom",
        },
        {
          id: "new-deployment-source",
          target: '[data-onboarding="new-deployment-source"]',
          title: "Choose your source type",
          description:
            "Select a verified source bundle or use a GitHub source. GitHub lets you deploy a pinned commit.",
          placement: "bottom",
        },
        {
          id: "new-deployment-options",
          target: '[data-onboarding="new-deployment-options"]',
          title: "Deployment options",
          description:
            "Configure the deployment target, framework and output directory for your application.",
          placement: "bottom",
        },
        {
          id: "new-deployment-actions",
          target: '[data-onboarding="new-deployment-actions"]',
          title: "Run pre-flight checks",
          description:
            "Once your source is ready, continue to pre-flight checks before starting the deployment process.",
          placement: "top",
        },
        {
          id: "new-deployment-summary",
          target: '[data-onboarding="new-deployment-summary"]',
          title: "Deployment request",
          description:
            "Review the workload ID and selected source reference that will be used for pre-flight checks.",
          placement: "left",
        },
      ],
    },

    help: {
      title: "New deployment",
      description:
        "Prepare a deployment by selecting a workload, choosing its source and configuring deployment options.",
      tourId: "new-deployment-tour",
      sections: [
        {
          title: "Workload selection",
          description:
            "Choose an active workload. Its environment, provider, runtime and configuration revision are displayed for review.",
        },
        {
          title: "Deployment source",
          description:
            "Choose a verified source bundle or select a pinned GitHub commit. Only verified source bundles can be deployed.",
        },
        {
          title: "Deployment options",
          description:
            "Configure the target, framework and output directory for your application.",
        },
        {
          title: "Production approval",
          description:
            "Production deployments require approval from an eligible administrator other than the person who created the deployment.",
        },
        {
          title: "Pre-flight checks",
          description:
            "Run pre-flight checks to validate the selected workload and source before proceeding with deployment.",
        },
        {
          title: "Deployment request",
          description:
            "Review the workload ID and selected source reference associated with the deployment request.",
        },
      ],
    },
  },

  {
    route: "/deployments",
    label: "Deployments",

    tour: {
      id: "deployments-tour",
      route: "/deployments",
      title: "Track your deployments",
      description:
        "See your deployments and the status of each one.",
      steps: [
        {
          id: "deployments-header",
          target: '[data-onboarding="deployments-header"]',
          title: "Deployments",
          description:
            "View deployment activity across your workloads. Use New deployment to start one.",
          placement: "bottom",
        },
        {
          id: "deployments-summary",
          target: '[data-onboarding="deployments-summary"]',
          title: "Recent deployments",
          description:
            "See the total number of deployment records currently available in this list.",
          placement: "bottom",
        },
        {
          id: "deployments-list",
          target: '[data-onboarding="deployments-list"]',
          title: "Deployment records",
          description:
            "Review each deployment's workload, target, environment, source, creation time, status and deployment URL. Open a workload name to inspect deployment details. You can also copy deployment and source bundle IDs.",
          placement: "top",
        },
        {
          id: "deployments-pagination",
          target: '[data-onboarding="deployments-pagination"]',
          title: "Browse deployment history",
          description:
            "See how many records are displayed and move between pages using Previous and Next. Each page displays up to five deployments.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Deployments",
      description:
        "Track deployments and their status across your workloads.",
      tourId: "deployments-tour",
      sections: [
        {
          title: "Start a deployment",
          description: "Use New deployment to start a deployment.",
        },
        {
          title: "Deployment records",
          description:
            "Review workload, target, environment, source fingerprint, creation time, status and deployment URL.",
        },
        {
          title: "Deployment identifiers",
          description:
            "Open a deployment to inspect its details. Copy deployment IDs and source bundle IDs when needed.",
        },
        {
          title: "Browse records",
          description:
            "Move through deployment history with Previous and Next. The list displays up to five records per page.",
        },
      ],
    },
  },

  {
    route: "/approvals",
    label: "Approvals",

    tour: {
      id: "approvals-tour",
      route: "/approvals",
      title: "Manage deployment approvals",
      description:
        "Learn how to track approval requests and review deployments that need your attention.",
      steps: [
        {
          id: "approvals-summary",
          target: '[data-onboarding="approvals-summary"]',
          title: "Approval overview",
          description:
            "See how many requests are pending, approved, rejected or expired.",
          placement: "bottom",
        },
        {
          id: "approvals-toolbar",
          target: '[data-onboarding="approvals-toolbar"]',
          title: "Find approval requests",
          description:
            "Search by approval ID, deployment ID, requester, workload name or environment. Use the status filter to narrow the results.",
          placement: "bottom",
        },
        {
          id: "approvals-records",
          target: '[data-onboarding="approvals-records"]',
          title: "Review approval activity",
          description:
            "Check each request's workload, deployment, environment, requested time, deadline and status. Select Review on a request to open its approval details.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Approvals",
      description:
        "Track organization-wide deployment approval requests and review their current status.",
      tourId: "approvals-tour",
      sections: [
        {
          title: "Approval summary",
          description:
            "Monitor pending, approved, rejected and expired approval requests.",
        },
        {
          title: "Search and filter",
          description:
            "Find requests using approval ID, deployment ID, requester, workload name or environment. Filter requests by status.",
        },
        {
          title: "Approval records",
          description:
            "Review workload details, deployment environment, deployment status, request time and approval deadline.",
        },
        {
          title: "Review a request",
          description:
            "Use Review to open a deployment's approval details and access its available review actions.",
        },
      ],
    },
  },

  {
    route: "/organization",
    label: "Organization members",

    tour: {
      id: "organization-members-tour",
      route: "/organization",
      title: "Manage your organization",
      description:
        "Review your organization, invite teammates and check membership.",
      steps: [
        {
          id: "organization-header",
          target: '[data-onboarding="organization-header"]',
          title: "Organization settings",
          description:
            "Use the Members tab to review organization membership and Source connections to manage connected source providers.",
          placement: "bottom",
        },
        {
          id: "organization-overview",
          target: '[data-onboarding="organization-overview"]',
          title: "Organization overview",
          description:
            "View your organization's name, slug, active status and your current role. You cannot switch organizations here yet.",
          placement: "bottom",
        },
        {
          id: "organization-invite",
          target: '[data-onboarding="organization-invite"]',
          title: "Invite a teammate",
          description:
            "Enter a teammate's email address and choose their role: Admin, Developer or Viewer. Submit the invitation to send it.",
          placement: "bottom",
        },
        {
          id: "organization-members",
          target: '[data-onboarding="organization-members"]',
          title: "Members and invitations",
          description:
            "Review organization members and pending invitations, including their email, assigned role and membership status.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Organization members",
      description:
        "View your organization's context, invite teammates and review membership.",
      tourId: "organization-members-tour",
      sections: [
        {
          title: "Organization context",
          description:
            "View your organization's name, slug, active status and your current role.",
        },
        {
          title: "Invite a teammate",
          description:
            "Send an invitation using an email address and assign an Admin, Developer or Viewer role.",
        },
        {
          title: "Members and invitations",
          description:
            "Review current members and pending invitations, including their assigned roles and membership statuses.",
        },
        {
          title: "Organization tabs",
          description:
            "Use Members to review membership and Source connections to access connected source-provider settings.",
        },
      ],
    },
  },

  {
    route: "/organization/sources",
    label: "Source connections",

    tour: {
      id: "organization-sources-tour",
      route: "/organization/sources",
      title: "Connect your source providers",
      description:
        "Learn how to connect GitHub and use repositories as deployment sources.",
      steps: [
        {
          id: "organization-sources-header",
          target: '[data-onboarding="organization-header"]',
          title: "Source connections",
          description:
            "Manage organization-wide source provider connections here. Use Members to return to your organization's membership page.",
          placement: "bottom",
        },
        {
          id: "github-connection",
          target: '[data-onboarding="github-connection"]',
          title: "GitHub connection",
          description:
            "Check whether GitHub is connected. If it isn't, an organization owner or admin can install the Nixora GitHub App and choose repository access. If connected, review the account and browse available repositories.",
          placement: "bottom",
        },
        {
          id: "github-source-flow",
          target: '[data-onboarding="github-source-flow"]',
          title: "How GitHub sources work",
          description:
            "After connecting GitHub, choose a repository, branch and commit when deploying. Nixora pins the exact commit SHA, so later branch changes won't alter that deployment source. Uploaded source bundles remain available as another source type.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "Source connections",
      description:
        "Connect GitHub for your organization and learn how deployments use GitHub repositories.",
      tourId: "organization-sources-tour",
      sections: [
        {
          title: "GitHub connection",
          description:
            "An organization owner or admin can install the Nixora GitHub App and choose which repositories Nixora can read.",
        },
        {
          title: "Repository access",
          description:
            "Repository permissions are managed through the GitHub App installation on GitHub.",
        },
        {
          title: "GitHub deployment sources",
          description:
            "Choose a repository, branch and commit when preparing a deployment. Nixora pins the exact commit SHA as the source reference.",
        },
        {
          title: "Source bundle alternative",
          description:
            "Uploaded and verified source bundles remain available as an alternative deployment source.",
        },
      ],
    },
  },

  {
    route: "/deployments/new/github-source",
    label: "Browse GitHub repositories",

    tour: {
      id: "github-repositories-browse-tour",
      route: "/deployments/new/github-source",
      title: "Browse GitHub repositories",
      description:
        "Learn how to find and review repositories available to your connected GitHub account.",
      steps: [
        {
          id: "github-repositories-header",
          target: '[data-onboarding="github-repositories-header"]',
          title: "Browse GitHub repositories",
          description:
            "Browse repositories available to your connected GitHub account. Use Back to source connections to return to your organization's source provider settings.",
          placement: "bottom",
        },
        {
          id: "github-repositories-search",
          target: '[data-onboarding="github-repositories-search"]',
          title: "Search repositories",
          description:
            "Find a repository by typing its name. The list updates to show matching repositories.",
          placement: "bottom",
        },
        {
          id: "github-repositories-list",
          target: '[data-onboarding="github-repositories-list"]',
          title: "Available repositories",
          description:
            "Review repositories accessible to this GitHub App installation. Each entry shows its owner, repository name and whether it is Private or Public. Repositories that are no longer accessible are disabled.",
          placement: "bottom",
        },
        {
          id: "github-repositories-back",
          target: '[data-onboarding="github-repositories-back"]',
          title: "Back to source connections",
          description:
            "Return to Source connections to review your GitHub connection and organization-level repository access.",
          placement: "bottom",
        },
      ],
    },

    help: {
      title: "Browse GitHub repositories",
      description:
        "Browse repositories that your organization's connected GitHub App installation can access.",
      tourId: "github-repositories-browse-tour",
      sections: [
        {
          title: "Search repositories",
          description:
            "Search by repository name to find a specific repository in the available list.",
        },
        {
          title: "Repository visibility",
          description:
            "Each repository is marked Private or Public. Repositories that are no longer accessible cannot be selected.",
        },
        {
          title: "Repository access",
          description:
            "The list reflects the repositories included in your GitHub App installation. Change repository access through GitHub.",
        },
        {
          title: "Return to source connections",
          description:
            "Use Back to source connections to return to the organization-wide GitHub connection settings.",
        },
      ],
    },
  },

  {
    route: "/deployments/new/github-source",
    label: "Select GitHub deployment source",

    tour: {
      id: "github-deployment-source-tour",
      route: "/deployments/new/github-source",
      title: "Select your GitHub deployment source",
      description:
        "Learn how to choose a repository, pin an exact commit and review the source before adding it to your deployment.",
      steps: [
        {
          id: "github-deployment-repositories",
          stage: "repository",
          target: '[data-onboarding="github-repositories-selection"]',
          title: "Find and select a repository",
          description:
            "Search for the GitHub repository you want to deploy and select it from the available repositories.",
          placement: "bottom",
        },
        {
          id: "github-deployment-summary-repository",
          stage: "repository",
          target: '[data-onboarding="github-deployment-summary"]',
          title: "Deployment summary",
          description:
            "Review the workload and deployment configuration associated with this deployment.",
          placement: "left",
        },
        {
          id: "github-source-summary-repository",
          stage: "repository",
          target: '[data-onboarding="github-deployment-source-summary"]',
          title: "GitHub source",
          description:
            "This section shows the GitHub source details associated with your deployment.",
          placement: "left",
        },
        {
          id: "github-repository-navigation",
          stage: "repository",
          target: '[data-onboarding="github-repository-navigation"]',
          title: "Continue to the next step",
          description:
            "Use Back to deployment to return to deployment configuration, or Continue to proceed to branch and commit selection.",
          placement: "top",
        },

        {
          id: "github-repository-navigation",
          stage: "repository",
          target: '[data-onboarding="github-repository-navigation"]',
          title: "Continue to the next step",
          description:
            "Use Back to deployment to return to deployment configuration, or Continue to proceed to branch and commit selection.",
          placement: "top",
        },

        {
          id: "github-selected-repository",
          stage: "commit",
          target: '[data-onboarding="github-selected-repository"]',
          title: "Selected repository",
          description:
            "Review the repository selected for this deployment. Use Change repository if you want to choose a different repository.",
          placement: "bottom",
        },
        {
          id: "github-deployment-branch",
          stage: "commit",
          target: '[data-onboarding="github-deployment-branch"]',
          title: "Choose a branch",
          description:
            "Select the branch containing the application version you want to deploy.",
          placement: "bottom",
        },
        {
          id: "github-deployment-commits",
          stage: "commit",
          target: '[data-onboarding="github-deployment-commits"]',
          title: "Select a commit",
          description:
            "Review the available commits, including their messages and SHA values. Select the exact commit you want to deploy.",
          placement: "bottom",
        },
        {
          id: "github-deployment-summary-commit",
          stage: "commit",
          target: '[data-onboarding="github-deployment-summary"]',
          title: "Deployment summary",
          description:
            "Review the workload and deployment configuration before proceeding.",
          placement: "left",
        },
        {
          id: "github-source-summary-commit",
          stage: "commit",
          target: '[data-onboarding="github-deployment-source-summary"]',
          title: "GitHub source details",
          description:
            "Verify the selected repository, branch and commit information in the source summary.",
          placement: "left",
        },
        {
          id: "github-branch-commit-navigation",
          stage: "commit",
          target: '[data-onboarding="github-branch-commit-navigation"]',
          title: "Continue to deployment review",
          description:
            "Use Back to change your repository selection or Continue to proceed to the deployment review. Finish completes this guide.",
          placement: "top",
        },
        {
          id: "github-deployment-review-details",
          stage: "review",
          target: '[data-onboarding="github-deployment-review"]',
          title: "Review GitHub source",
          description:
            "Verify the GitHub account, repository, selected commit, full SHA, branch and target workload before adding the source.",
          placement: "bottom",
        },
        {
          id: "github-deployment-summary-review",
          stage: "review",
          target: '[data-onboarding="github-deployment-summary"]',
          title: "Deployment summary",
          description:
            "Review the workload and deployment configuration associated with this source.",
          placement: "left",
        },
        {
          id: "github-source-summary-review",
          stage: "review",
          target: '[data-onboarding="github-deployment-source-summary"]',
          title: "GitHub source details",
          description:
            "Check the GitHub source information before adding the source reference.",
          placement: "left",
        },
        {
          id: "github-review-navigation",
          stage: "review",
          target: '[data-onboarding="github-review-navigation"]',
          title: "Review navigation",
          description:
            "Use Back to return to your commit selection if you need to make a change.",
          placement: "top",
        },
        {
          id: "github-review-add-source",
          stage: "review",
          target: '[data-onboarding="github-review-add-source"]',
          title: "Add GitHub source",
          description:
            "Select Add source to validate the selected commit and save this GitHub source reference. This completes the guide.",
          placement: "top",
        },
        {
          id: "github-source-added-success",
          stage: "success",
          target: '[data-onboarding="github-source-added-success"]',
          title: "Source added",
          description:
            "Nixora saved a source reference for the selected commit.",
          placement: "bottom",
        },
        {
          id: "github-source-added-details",
          stage: "success",
          target: '[data-onboarding="github-deployment-review"]',
          title: "Saved GitHub source details",
          description:
            "Review the saved GitHub account, repository, commit SHA, branch, workload and source reference.",
          placement: "bottom",
        },
        {
          id: "github-deployment-summary-success",
          stage: "success",
          target: '[data-onboarding="github-deployment-summary"]',
          title: "Deployment summary",
          description:
            "Review the workload and deployment configuration linked to this source.",
          placement: "left",
        },
        {
          id: "github-source-summary-success",
          stage: "success",
          target: '[data-onboarding="github-deployment-source-summary"]',
          title: "GitHub source summary",
          description:
            "Confirm the GitHub account, repository, branch and commit associated with this source.",
          placement: "left",
        },
        {
          id: "github-source-added-change-commit",
          stage: "success",
          target: '[data-onboarding="github-source-added-change-commit"]',
          title: "Choose another commit",
          description:
            "Choose another commit if you want to change the version pinned to this source.",
          placement: "top",
        },
        {
          id: "github-source-added-back-to-deployment",
          stage: "success",
          target: '[data-onboarding="github-source-added-back-to-deployment"]',
          title: "Back to deployment",
          description:
            "Return to deployment setup with this GitHub source reference attached.",
          placement: "top",
        },
      ],
    },

    help: {
      title: "GitHub deployment source",
      description:
        "Choose a GitHub repository and an exact commit to use as the source for your deployment.",
      tourId: "github-deployment-source-tour",
      sections: [
        {
          title: "Repository selection",
          description:
            "Choose a repository that your connected GitHub account can access.",
        },
        {
          title: "Branch selection",
          description:
            "Select a branch to find the commit you want to deploy. The deployment is pinned to the selected commit, not the branch.",
        },
        {
          title: "Commit selection",
          description:
            "Review commit messages, timestamps and SHA values before selecting a commit.",
        },
        {
          title: "Source review",
          description:
            "Verify the repository, exact commit SHA, branch and target workload before adding the source.",
        },
      ],
    },
  },

  {
    route: "/referrals",
    label: "Referrals",

    tour: {
      id: "referrals-tour",
      route: "/referrals",
      title: "Explore referrals",
      description:
        "Learn how to invite people, share your referral code and track invitations.",
      steps: [
        {
          id: "referral-invite",
          target: '[data-onboarding="referral-invite-card"]',
          title: "Invite by email",
          description:
            "Enter one email address and send a referral invitation. The invitation includes your referral code.",
          placement: "bottom",
        },
        {
          id: "referral-invitations",
          target: '[data-onboarding="referral-sent-invitations"]',
          title: "Sent invitations",
          description:
            "Track invitations and review their delivery or signup status, including Pending, Sent, Not sent, Signed up, Expired and Revoked. Use Load more to browse additional records when available.",
          placement: "top",
        },
        {
          id: "referral-code",
          target: '[data-onboarding="referral-code-card"]',
          title: "Your referral code",
          description:
            "Find your referral code here and use Copy code to copy it. You can share this code directly with others.",
          placement: "left",
        },
        {
          id: "referral-how-it-works",
          target: '[data-onboarding="referral-how-it-works"]',
          title: "How referrals work",
          description:
            "Share your code or send an invitation. The recipient can use the code while creating an account. Using a referral code is optional.",
          placement: "left",
        },
      ],
    },

    help: {
      title: "Referrals",
      description:
        "Share your referral code, invite people by email and track your sent invitations.",
      tourId: "referrals-tour",
      sections: [
        {
          title: "Your referral code",
          description:
            "Find your unique referral code and use Copy code to copy and share it.",
        },
        {
          title: "Invite by email",
          description:
            "Enter one email address per invitation. The email includes your referral code.",
        },
        {
          title: "Sent invitations",
          description:
            "Track invitation statuses such as Pending, Sent, Not sent, Signed up, Expired and Revoked. Use Load more to browse additional invitations.",
        },
        {
          title: "How referrals work",
          description:
            "Recipients can use your referral code when creating an account. Using a referral code is optional and they can remove it before signing up.",
        },
      ],
    },
  },

  {
    route: "/deployments/new/pre-flight",
    label: "Pre-flight report",

    tour: {
      id: "preflight-tour",
      route: "/deployments/new/pre-flight",
      title: "Read your pre-flight report",
      description:
        "Learn how Nixora checks your selected source and workload before deployment.",
      steps: [
        {
          id: "preflight-status",
          target: '[data-onboarding="preflight-status"]',
          title: "Pre-flight status",
          description:
            "See whether checks are running, ready, have warnings, are blocking deployment, or need to be refreshed. The banner explains the current result and available next actions.",
          placement: "bottom",
        },
        {
          id: "preflight-report",
          target: '[data-onboarding="preflight-report"]',
          title: "Pre-flight report",
          description:
            "Review the detected application configuration and check results. Passed checks, warnings and blocking issues show whether your source is ready. Expand individual checks to review their findings and recommended actions.",
          placement: "top",
        },
        {
          id: "preflight-details",
          target: '[data-onboarding="preflight-details"]',
          title: "Report details and actions",
          description:
            "Review the workload, environment, source and configuration revision. Expand Technical details for report identifiers and source information. Depending on the report status, you can create a deployment, refresh the report, change the source or cancel.",
          placement: "left",
        },
      ],
    },

    help: {
      title: "Pre-flight report",
      description:
        "Review workload and source validation results before creating a deployment.",
      tourId: "preflight-tour",
      sections: [
        {
          title: "Pre-flight status",
          description:
            "See whether checks are running, ready, showing warnings, blocking deployment, stale, expired or failed.",
        },
        {
          title: "Detected configuration",
          description:
            "Review the detected framework, package manager, deployment target, project root and output directory.",
        },
        {
          title: "Check results",
          description:
            "Review passed checks, warnings, blocking issues and skipped checks. Expand a check to understand what was found, why it matters and its recommended action.",
        },
        {
          title: "Report details",
          description:
            "Review workload and source information, configuration revision, report ID, ruleset and source fingerprint.",
        },
        {
          title: "Available actions",
          description:
            "Create a deployment when the report is ready or has warnings. Refresh stale or expired reports, change the source when needed, or cancel to return to Deployments.",
        },
      ],
    },
  },
];

export function getOnboardingPage(
  pathname: string,
  mode: string | null = null,
) {
  if (pathname === "/deployments/new/github-source") {
    return onboardingRegistry.find((page) => {
      if (page.route !== pathname) return false;

      return mode === "browse"
        ? page.tour?.id === "github-repositories-browse-tour"
        : page.tour?.id === "github-deployment-source-tour";
    });
  }

  return onboardingRegistry.find((page) => {
    if (page.route === pathname) {
      return true;
    }

    // Edit Configuration
    if (page.route === "/workloads/[workloadId]/configuration/edit") {
      return /^\/workloads\/(?!create\/?$)[^/]+\/configuration\/edit\/?$/.test(
        pathname,
      );
    }

    // Upload Source Bundle
    if (page.route === "/workloads/[workloadId]/sources/upload") {
      return /^\/workloads\/(?!create\/?$)[^/]+\/sources\/upload\/?$/.test(
        pathname,
      );
    }

    // Source Bundle Details
    if (page.route === "/workloads/[workloadId]/sources/[sourceBundleId]") {
      return /^\/workloads\/(?!create\/?$)[^/]+\/sources\/[^/]+\/?$/.test(
        pathname,
      );
    }

    // Workload Details
    if (page.route === "/workloads/[workloadId]") {
      return /^\/workloads\/(?!create\/?$)[^/]+\/?$/.test(pathname);
    }

    if (page.route === "/deployments") {
      return pathname === "/deployments";
    }

    return false;
  });
}

export function getOnboardingTour(
  pathname: string,
  workloadId: string | null,
  mode: string | null = null,
) {
  const page = getOnboardingPage(pathname, mode);
  const tour = page?.tour;

  if (pathname === "/deployments/new/github-source") {
    return tour;
  }

  if (pathname !== "/deployments/new" || !tour) {
    return tour;
  }

  const visibleStepIds = workloadId
    ? [
        "new-deployment-workload",
        "new-deployment-source",
        "new-deployment-options",
        "new-deployment-actions",
        "new-deployment-summary",
      ]
    : [
        "new-deployment-header",
        "new-deployment-workload-selector",
        "new-deployment-search",
        "new-deployment-list",
        "new-deployment-continue",
      ];

  return {
    ...tour,
    id: workloadId
      ? "new-deployment-selected-tour"
      : "new-deployment-selector-tour",
    steps: tour.steps.filter((step) => visibleStepIds.includes(step.id)),
  };
}
