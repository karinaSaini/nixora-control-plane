"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { getOnboardingPage } from "./registry";
import { useOnboarding } from "./onboarding-provider";

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Position {
  top: number;
  left: number;
  placement: "top" | "bottom" | "left" | "right";
}

const ACCENT = "#B4A0FF";
const GAP = 16;
const PADDING = 5;
const VIEWPORT_MARGIN = 12;

export function TourOverlay() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");

  const page = getOnboardingPage(pathname, mode);

  const {
    isActive,
    currentStep,
    totalSteps,
    steps,
    nextStep,
    previousStep,
    skipTour,
  } = useOnboarding();

  const [mounted, setMounted] = useState(false);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  const panelRef = useRef<HTMLElement>(null);
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const step = steps[currentStep];

  const handleNext = useCallback(() => {
    if (isCompleting) return;

    if (currentStep === totalSteps - 1) {
      setIsCompleting(true);

      completionTimerRef.current = setTimeout(() => {
        completionTimerRef.current = null;
        nextStep();
        setIsCompleting(false);
      }, 1600);

      return;
    }

    nextStep();
  }, [currentStep, totalSteps, nextStep, isCompleting]);

  const handlePrevious = useCallback(() => {
    if (isCompleting) return;
    previousStep();
  }, [isCompleting, previousStep]);

  useEffect(() => {
    if (isActive) return;

    if (completionTimerRef.current) {
      clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }

    setIsCompleting(false);
  }, [isActive]);

  useEffect(() => {
    return () => {
      if (completionTimerRef.current) {
        clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  const updatePosition = useCallback(() => {
    if (!step?.target) return;

    const target = document.querySelector(step.target);

    if (!target) {
      setTargetRect(null);
      setPosition(null);
      return;
    }

    const rect = target.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    setTargetRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });

    const panel = panelRef.current;
    if (!panel) return;

    const panelRect = panel.getBoundingClientRect();
    const panelWidth = panelRect.width;
    const panelHeight = panelRect.height;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const centerLeft = rect.left + rect.width / 2 - panelWidth / 2;
    const centerTop = rect.top + rect.height / 2 - panelHeight / 2;

    const candidates: Record<"top" | "bottom" | "left" | "right", Position> = {
      bottom: {
        top: rect.bottom + GAP,
        left: centerLeft,
        placement: "bottom",
      },
      top: {
        top: rect.top - panelHeight - GAP,
        left: centerLeft,
        placement: "top",
      },
      right: {
        top: centerTop,
        left: rect.right + GAP,
        placement: "right",
      },
      left: {
        top: centerTop,
        left: rect.left - panelWidth - GAP,
        placement: "left",
      },
    };

    const available = (candidate: Position) =>
      candidate.top >= VIEWPORT_MARGIN &&
      candidate.left >= VIEWPORT_MARGIN &&
      candidate.top + panelHeight <= viewportHeight - VIEWPORT_MARGIN &&
      candidate.left + panelWidth <= viewportWidth - VIEWPORT_MARGIN;

    const preferred = step.placement ?? "auto";

    const order =
      preferred === "auto"
        ? ["bottom", "top", "right", "left"]
        : [
            preferred,
            ...(["bottom", "top", "right", "left"] as const).filter(
              (side) => side !== preferred,
            ),
          ];

    let selected: Position | undefined;

    if (step.id === "workloads-list") {
      selected = candidates.top;
    } else if (step.id === "deployments-list") {
      selected = candidates.bottom;
    } else {
      selected = order
        .map((side) => candidates[side as keyof typeof candidates])
        .find(available);

      if (!selected) {
        const mobile = viewportWidth < 640;

        selected = {
          top: mobile ? rect.bottom + GAP : centerTop,
          left: centerLeft,
          placement: "bottom",
        };
      }
    }

    selected = {
      ...selected,
      top: Math.max(
        VIEWPORT_MARGIN,
        Math.min(selected.top, viewportHeight - panelHeight - VIEWPORT_MARGIN),
      ),
      left: Math.max(
        VIEWPORT_MARGIN,
        Math.min(selected.left, viewportWidth - panelWidth - VIEWPORT_MARGIN),
      ),
    };

    setPosition(selected);
  }, [step]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !isActive || !step?.target) {
      setTargetRect(null);
      setPosition(null);
      return;
    }

    let frame = 0;
    let secondFrame = 0;
    let hasScrolled = false;

    const locateTarget = () => {
      const target = document.querySelector(step.target!);

      if (!target) return;

      if (!hasScrolled) {
        hasScrolled = true;

        target.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
          block:
            step.id === "workloads-list"
              ? "start"
              : step.id === "deployments-list"
                ? "end"
                : "center",
          inline: "nearest",
        });
      }

      cancelAnimationFrame(frame);
      cancelAnimationFrame(secondFrame);

      frame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(updatePosition);
      });
    };

    locateTarget();

    const observer = new MutationObserver(locateTarget);

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    const handleUpdate = () => updatePosition();

    window.addEventListener("resize", handleUpdate);
    window.addEventListener("scroll", handleUpdate, true);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(secondFrame);

      window.removeEventListener("resize", handleUpdate);
      window.removeEventListener("scroll", handleUpdate, true);
    };
  }, [mounted, isActive, step, updatePosition]);

  // Recalculate tooltip position when completion content appears.
  useEffect(() => {
    if (!isCompleting) return;

    const frame = requestAnimationFrame(updatePosition);

    return () => cancelAnimationFrame(frame);
  }, [isCompleting, updatePosition]);

  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        skipTour();
      }

      if (event.key === "ArrowRight") {
        handleNext();
      }

      if (event.key === "ArrowLeft") {
        handlePrevious();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isActive, skipTour, handleNext, handlePrevious]);

  if (!mounted || !isActive || !steps.length || !step) {
    return null;
  }

  const spotlight = targetRect
    ? {
        top: targetRect.top - PADDING,
        left: targetRect.left - PADDING,
        width: targetRect.width + PADDING * 2,
        height: targetRect.height + PADDING * 2,
      }
    : null;

  const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  const pointerClasses = {
    bottom:
      "absolute -top-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-l border-t border-border bg-card",
    top: "absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-r border-b border-border bg-card",
    left: "absolute -right-[7px] top-1/2 size-3 -translate-y-1/2 rotate-45 border-r border-t border-border bg-card",
    right:
      "absolute -left-[7px] top-1/2 size-3 -translate-y-1/2 rotate-45 border-b border-l border-border bg-card",
  };

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-100">
      {/* Subtle backdrop around the highlighted target */}
      {spotlight && (
        <>
          <div
            className="pointer-events-none absolute"
            style={{
              top: 0,
              left: 0,
              right: 0,
              height: `${Math.max(0, spotlight.top)}px`,
              backgroundColor: "rgba(0, 0, 0, 0.28)",
              backdropFilter: "blur(1.5px)",
              WebkitBackdropFilter: "blur(1.5px)",
            }}
          />

          <div
            className="pointer-events-none absolute"
            style={{
              top: spotlight.top + spotlight.height,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.28)",
              backdropFilter: "blur(1.5px)",
              WebkitBackdropFilter: "blur(1.5px)",
            }}
          />

          <div
            className="pointer-events-none absolute"
            style={{
              top: spotlight.top,
              left: 0,
              width: `${Math.max(0, spotlight.left)}px`,
              height: `${spotlight.height}px`,
              backgroundColor: "rgba(0, 0, 0, 0.28)",
              backdropFilter: "blur(1.5px)",
              WebkitBackdropFilter: "blur(1.5px)",
            }}
          />

          <div
            className="pointer-events-none absolute"
            style={{
              top: spotlight.top,
              left: spotlight.left + spotlight.width,
              right: 0,
              height: `${spotlight.height}px`,
              backgroundColor: "rgba(0, 0, 0, 0.28)",
              backdropFilter: "blur(1.5px)",
              WebkitBackdropFilter: "blur(1.5px)",
            }}
          />
        </>
      )}

      {/* Highlighted target */}
      {spotlight && (
        <div
          className="pointer-events-none absolute rounded-xl"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
            border: `1px solid ${ACCENT}`,
            boxShadow:
              "0 0 0 3px rgba(180,160,255,0.10), 0 0 18px rgba(180,160,255,0.12)",
            transition:
              "top 260ms ease, left 260ms ease, width 260ms ease, height 260ms ease",
          }}
        />
      )}

      {/* Contextual tooltip */}
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={isCompleting ? "completion-title" : "onboarding-title"}
        aria-describedby={
          isCompleting ? "completion-description" : "onboarding-description"
        }
        aria-live="polite"
        className="pointer-events-auto fixed w-[min(320px,calc(100vw-24px))] rounded-xl border border-border bg-card text-card-foreground shadow-xl"
        style={{
          top: position?.top ?? 0,
          left: position?.left ?? 0,
          visibility: position ? "visible" : "hidden",
          opacity: position ? 1 : 0,
          transform: position ? "translateY(0)" : "translateY(5px)",
          transition:
            "top 260ms cubic-bezier(0.22,1,0.36,1), left 260ms cubic-bezier(0.22,1,0.36,1), opacity 180ms ease, transform 180ms ease",
        }}
      >
        {position && !isCompleting && (
          <span
            aria-hidden="true"
            className={pointerClasses[position.placement]}
          />
        )}

        {isCompleting ? (
          /* Tour completion screen */
          <div className="flex flex-col items-center px-5 py-7 text-center">
            <div
              className="flex size-12 items-center justify-center rounded-full"
              style={{
                backgroundColor: "rgba(180,160,255,0.12)",
                color: ACCENT,
                animation: "completion-pop 350ms cubic-bezier(0.22,1,0.36,1)",
              }}
            >
              <Check size={25} strokeWidth={2.8} />
            </div>

            <h2
              id="completion-title"
              className="mt-4 text-base font-semibold tracking-tight"
            >
              You&apos;re all set!
            </h2>

            <p
              id="completion-description"
              className="mt-2 max-w-60 text-[12px] leading-[1.7] text-muted-foreground"
            >
              You&apos;ve completed the {page?.label ?? "product"} tour.
              You&apos;re ready to explore Nixora.
            </p>

            <div className="mt-5 h-0.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full w-full rounded-full"
                style={{ backgroundColor: ACCENT }}
              />
            </div>

            <span className="mt-2 text-[10px] font-medium text-muted-foreground">
              Tour completed
            </span>
          </div>
        ) : (
          <>
            <div className="px-4 pt-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium tracking-wide text-muted-foreground">
                  Nixora guide
                </span>

                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {currentStep + 1} of {totalSteps}
                </span>
              </div>

              <h2
                id="onboarding-title"
                className="mt-2 text-sm font-semibold tracking-tight"
              >
                {step.title}
              </h2>

              <p
                id="onboarding-description"
                className="mt-1.5 text-[12px] leading-[1.65] text-muted-foreground"
              >
                {step.description}
              </p>

              <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: ACCENT,
                    transition: "width 250ms ease",
                  }}
                />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border px-4 py-3">
              <button
                type="button"
                onClick={skipTour}
                className="cursor-pointer text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Skip tour
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentStep === 0 || isCompleting}
                  aria-label="Previous step"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-all hover:border-[#B4A0FF]/50 hover:bg-accent/30 hover:text-foreground active:scale-[0.98] disabled:pointer-events-none disabled:opacity-35"
                >
                  <ArrowLeft size={14} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isCompleting}
                  className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-[11px] font-semibold text-foreground transition-all hover:border-[#B4A0FF]/50 hover:bg-accent/30 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
                >
                  {currentStep === totalSteps - 1 ? (
                    <>
                      Finish
                      <Check size={14} strokeWidth={2.8} />
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight size={13} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <style jsx global>{`
        @keyframes completion-pop {
          from {
            opacity: 0;
            transform: scale(0.75);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          @keyframes completion-pop {
            from,
            to {
              opacity: 1;
              transform: none;
            }
          }
        }
      `}</style>
    </div>,
    document.body,
  );
}
