"use client";

import { CircleCheck } from "lucide-react";

type GitHubSourceStepperProps = {
  currentStep: 1 | 2 | 3;
  sourceAdded: boolean;
};

const steps = [
  { id: 1, label: "Repository" },
  { id: 2, label: "Branch & commit" },
  { id: 3, label: "Review" },
] as const;

export function GitHubSourceStepper({
  currentStep,
  sourceAdded,
}: GitHubSourceStepperProps) {
  const activeStep = sourceAdded ? 3 : currentStep;

  return (
    <nav aria-label="GitHub source progress" className="mb-6 w-full">
      {/* Mobile step indicator */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Step {activeStep} of 3
          </span>

          {sourceAdded && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-(--status-success)">
              <CircleCheck className="size-3.5" />
              Completed
            </span>
          )}
        </div>

        <p className="mt-1.5 text-sm font-semibold text-foreground">
          {steps[activeStep - 1].label}
        </p>

        <div
          className="mt-3 flex h-1 w-full gap-1.5"
          role="progressbar"
          aria-label="GitHub source progress"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={activeStep}
        >
          {steps.map((step) => (
            <div
              key={step.id}
              className={`h-full flex-1 rounded-full transition-colors duration-300 ${
                step.id < activeStep || (sourceAdded && step.id === 3)
                  ? "bg-(--status-success)"
                  : step.id === activeStep
                    ? "bg-foreground"
                    : "bg-border"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Desktop and tablet stepper - existing design */}
      <div className="hidden w-full max-w-140 sm:block">
        <ol className="grid w-full grid-cols-[auto_minmax(32px,1fr)_auto_minmax(32px,1fr)_auto] items-center gap-x-3">
          {steps.map((step, index) => {
            const completed =
              step.id < currentStep || (step.id === 3 && sourceAdded);

            const active = step.id === currentStep && !sourceAdded;

            const stepPosition = ["col-start-1", "col-start-3", "col-start-5"][
              index
            ];

            return (
              <div key={step.id} className="contents">
                <li
                  aria-current={active ? "step" : undefined}
                  className={`flex min-w-0 items-center gap-2 ${stepPosition}`}
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                      completed
                        ? "border-(--status-success) bg-(--status-success) text-white"
                        : active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {completed ? (
                      <CircleCheck className="size-4" strokeWidth={2} />
                    ) : (
                      <span className="text-[11px] font-semibold">
                        {step.id}
                      </span>
                    )}
                  </span>

                  <span
                    className={`whitespace-nowrap text-xs transition-colors duration-300 ${
                      active
                        ? "font-semibold text-foreground"
                        : completed
                          ? "font-medium text-foreground"
                          : "font-medium text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </span>
                </li>

                {index < steps.length - 1 && (
                  <div
                    className={`relative h-px w-full overflow-hidden bg-border ${
                      index === 0 ? "col-start-2" : "col-start-4"
                    }`}
                  >
                    <div
                      className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                        completed
                          ? "w-full bg-(--status-success)"
                          : "w-0 bg-foreground"
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
