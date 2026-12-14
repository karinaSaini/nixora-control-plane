import { ChevronDown, File, Info } from "lucide-react";

import { Card } from "@/components/ui/card";

type FileGroupProps = {
  title: string;
  count: number;
  paths: string[];
};

type SourceFilesSectionProps = {
  isPartialSourceManifest: boolean;
  isListsTruncated: boolean;
};

const fileGroups: FileGroupProps[] = [
  {
    title: "Added",
    count: 3,
    paths: [
      "src/pages/pricing.astro",
      "src/components/PlanCard.astro",
      "public/og/pricing.png",
    ],
  },
  {
    title: "Changed",
    count: 7,
    paths: [
      "src/pages/index.astro",
      "src/components/Hero.astro",
      "src/styles/global.css",
      "src/config/[sensitive]/site.json",
      "astro.config.mjs",
      "package.json",
      "pnpm-lock.yaml",
    ],
  },
  {
    title: "Removed",
    count: 1,
    paths: ["src/components/OldBanner.astro"],
  },
];

const truncatedPaths = [
  "src/content/docs/getting-started.md",
  "src/content/docs/install.md",
  "src/content/docs/[sensitive]/tokens.md",
  "src/content/docs/deploy.md",
];

function FileGroup({ title, count, paths }: FileGroupProps) {
  return (
    <details
      open
      className="group min-w-0 overflow-hidden rounded-lg border border-border bg-background"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />

          <span className="min-w-0 text-xs font-medium text-foreground">
            {title}
            <span className="ml-1.5 text-muted-foreground">· {count}</span>
          </span>
        </div>

        <span className="shrink-0 text-[11px] font-medium text-[#B4A0FF] transition-colors hover:text-[#C5B5FF]">
          <span className="hidden group-open:inline">Hide paths</span>
          <span className="group-open:hidden">Show paths</span>
        </span>
      </summary>

      <div className="space-y-2.5 border-t border-border px-3.5 py-3.5">
        {paths.map((path) => (
          <p
            key={path}
            className="break-all font-mono text-[11px] leading-relaxed text-muted-foreground"
          >
            {path}
          </p>
        ))}
      </div>
    </details>
  );
}

function ChangeCounts({
  added,
  changed,
  removed,
}: {
  added: number;
  changed: number;
  removed: number;
}) {
  const counts = [
    { label: "Added", count: added },
    { label: "Changed", count: changed },
    { label: "Removed", count: removed },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {counts.map((item) => (
        <div
          key={item.label}
          className="min-w-0 rounded-lg border border-border bg-background px-3 py-3 sm:px-4"
        >
          <p className="text-xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
            {item.count}
          </p>

          <p className="mt-1.5 text-[11px] font-medium text-muted-foreground sm:text-xs">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function SourceFilesSection({
  isPartialSourceManifest,
  isListsTruncated,
}: SourceFilesSectionProps) {
  return (
    <Card className="min-w-0 gap-0 rounded-xl border border-border bg-card p-4 shadow-none sm:p-5">
      <div className="mb-5 flex min-w-0 items-start gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
          <File className="size-4 text-muted-foreground" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold leading-5 text-foreground">
            Source files
          </h2>

          <p className="mt-1 wrap-break-word font-mono text-[11px] leading-relaxed text-muted-foreground">
            release-manifest-v1 · paths only
          </p>
        </div>
      </div>

      {isPartialSourceManifest ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 sm:p-5">
          <p className="text-xs font-medium text-foreground">
            Source files · not compared
          </p>

          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            The source manifest couldn’t be completed (a manifest limit or a
            file that couldn’t be read), so changed paths aren’t listed.
          </p>
        </div>
      ) : isListsTruncated ? (
        <div className="space-y-4">
          <ChangeCounts added={18} changed={212} removed={0} />

          <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-background">
            <details className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                <span className="text-xs font-medium text-foreground">
                  Added
                  <span className="ml-1.5 text-muted-foreground">· 18</span>
                </span>

                <span className="shrink-0 text-[11px] font-medium text-[#B4A0FF] transition-colors hover:text-[#C5B5FF]">
                  <span className="hidden group-open:inline">Hide paths</span>
                  <span className="group-open:hidden">Show paths</span>
                </span>
              </summary>
            </details>

            <details open className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                <span className="text-xs font-medium text-foreground">
                  Changed
                  <span className="ml-1.5 text-muted-foreground">· 212</span>
                </span>

                <span className="shrink-0 text-[11px] font-medium text-[#B4A0FF] transition-colors hover:text-[#C5B5FF]">
                  <span className="hidden group-open:inline">Hide paths</span>
                  <span className="group-open:hidden">Show paths</span>
                </span>
              </summary>

              <div className="space-y-2.5 border-t border-border px-3.5 py-3.5">
                {truncatedPaths.map((path) => (
                  <p
                    key={path}
                    className="break-all font-mono text-[11px] leading-relaxed text-muted-foreground"
                  >
                    {path}
                  </p>
                ))}

                <p className="pt-1 text-xs font-medium text-[#B4A0FF]">
                  Show 46 more
                </p>
              </div>

              <div className="flex items-start gap-2.5 border-t border-border bg-muted/40 px-3.5 py-3">
                <Info className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

                <p className="min-w-0 text-[11px] leading-relaxed text-muted-foreground">
                  The report lists 50 of 212 paths. The counts are complete; the
                  list isn’t.
                </p>
              </div>
            </details>

            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                <span className="text-xs font-medium text-foreground">
                  Removed
                  <span className="ml-1.5 text-muted-foreground">· 0</span>
                </span>

                <span className="shrink-0 text-[11px] font-medium text-[#B4A0FF] transition-colors hover:text-[#C5B5FF]">
                  <span className="hidden group-open:inline">Hide paths</span>
                  <span className="group-open:hidden">Show paths</span>
                </span>
              </summary>
            </details>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <ChangeCounts added={3} changed={7} removed={1} />

          <div className="space-y-2">
            {fileGroups.map((group) => (
              <FileGroup key={group.title} {...group} />
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
