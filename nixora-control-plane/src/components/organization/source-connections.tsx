import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const steps = [
  "An owner or admin installs the Nixora GitHub App and chooses repository access on GitHub.",
  "When deploying, pick a repository, a branch and a commit.",
  "Nixora pins the exact commit SHA to the workload. Branch changes never alter it.",
  "Uploaded bundles stay available as the other source type.",
];

export function SourceConnections() {
  return (
    <Card
      data-onboarding="github-source-flow"
      className="h-fit min-w-0 overflow-hidden rounded-xl border-border bg-card shadow-none"
    >
      <CardHeader className="px-5 pt-5 pb-0 sm:px-6 sm:pt-5">
        <CardTitle className="text-base font-semibold tracking-tight text-card-foreground">
          How GitHub sources work
        </CardTitle>
      </CardHeader>

      <CardContent className="px-5 pt-4 pb-5 sm:px-6 sm:pb-5">
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div key={step} className="flex min-w-0 items-start gap-3">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40 text-xs font-medium tabular-nums text-muted-foreground">
                {index + 1}
              </div>

              <p className="min-w-0 pt-0.5 text-sm leading-5 text-muted-foreground">
                {step}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
