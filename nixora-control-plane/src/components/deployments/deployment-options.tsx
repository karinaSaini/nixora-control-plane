"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type DeploymentOptionsProps = {
  target: string;
  onTargetChange: (value: string) => void;
  framework: string;
  onFrameworkChange: (value: string) => void;
  outputDirectory: string;
  onOutputDirectoryChange: (value: string) => void;
};

export function DeploymentOptions({
  target,
  onTargetChange,
  framework,
  onFrameworkChange,
  outputDirectory,
  onOutputDirectoryChange,
}: DeploymentOptionsProps) {
  const [isOpen, setIsOpen] = useState(true);

  const targetOptions = [
    { label: "Auto", value: "auto" },
    { label: "Static", value: "static" },
    { label: "SSR", value: "ssr" },
  ];

  const frameworkOptions = ["Vite", "Astro", "Next.js"];

  return (
    <Card className="rounded-xl border border-border bg-card text-card-foreground shadow-none">
      <CardContent className="p-4 sm:p-5">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="flex w-full items-center justify-between text-left"
        >
          <h2 className="text-[15px] font-semibold text-card-foreground">
            Advanced options
          </h2>

          <ChevronDown
            className={`size-4 text-muted-foreground transition-transform ${
              isOpen ? "rotate-0" : "-rotate-90"
            }`}
          />
        </button>

        {isOpen && (
          <div className="mt-5 space-y-5">
            {/* Target */}
            <div>
              <label className="mb-2 block text-[13px] font-medium text-card-foreground">
                Target
              </label>

              <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-muted p-1">
                {targetOptions.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => onTargetChange(item.value)}
                    aria-pressed={target === item.value}
                    className={`h-8 cursor-pointer rounded-md px-3 text-xs transition-colors sm:px-4 ${
                      target === item.value
                        ? "border border-border bg-card text-card-foreground"
                        : "text-muted-foreground hover:bg-background hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Auto uses source analysis. Must match the workload&apos;s
                runtime target. SSR needs wrangler.json or wrangler.toml with a
                main entry.
              </p>
            </div>

            {/* Framework */}
            <div>
              <label className="mb-2 block text-[13px] font-medium text-card-foreground">
                Framework{" "}
                <span className="ml-1 font-normal text-muted-foreground">
                  Optional
                </span>
              </label>

              <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-muted p-1">
                {frameworkOptions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onFrameworkChange(item)}
                    aria-pressed={framework === item}
                    className={`h-8 cursor-pointer rounded-md px-3 text-xs transition-colors sm:px-4 ${
                      framework === item
                        ? "border border-border bg-card text-card-foreground"
                        : "text-muted-foreground hover:bg-background hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Overrides detection. It must match your project, or analysis
                fails with FRONTEND_FRAMEWORK_OVERRIDE_INVALID.
              </p>
            </div>

            {/* Output directory */}
            <div>
              <label
                htmlFor="deployment-output-directory"
                className="mb-2 block text-[13px] font-medium text-card-foreground"
              >
                Output directory{" "}
                <span className="ml-1 font-normal text-muted-foreground">
                  Optional
                </span>
              </label>

              <input
                id="deployment-output-directory"
                type="text"
                value={outputDirectory}
                onChange={(event) =>
                  onOutputDirectoryChange(event.target.value)
                }
                placeholder="dist"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground hover:border-ring focus:border-ring"
              />

              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Defaults to dist for Vite and Astro, and out for Next.js.
                Relative to the project root. Package manager and build script
                are still detected from your lockfile and package.json.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
