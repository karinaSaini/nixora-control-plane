"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { getOnboardingTour } from "./registry";
import type { TourStep } from "./types";

interface OnboardingContextValue {
  isActive: boolean;
  currentStep: number;
  totalSteps: number;
  steps: TourStep[];
  startTour: () => void;
  replayTour: () => void;
  nextStep: () => void;
  previousStep: () => void;
  skipTour: () => void;
  completeTour: () => void;
}

interface StoredProgress {
  completedTours: string[];
  skippedTours: string[];
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

function getStorageKey(userId: string, organizationId: string) {
  return `nixora:onboarding:${userId}:${organizationId}`;
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const workloadId = searchParams.get("workload_id");
  const mode = searchParams.get("mode");

  const tour = useMemo(
    () => getOnboardingTour(pathname, workloadId, mode),
    [pathname, workloadId, mode],
  );

  const [activeStage, setActiveStage] = useState<string | null>(null);
  const [sourceBundleStatus, setSourceBundleStatus] = useState<{
    pathname: string;
    status: string;
  } | null>(null);

  const isSourceBundleDetailRoute =
    /^\/workloads\/(?!create\/?$)[^/]+\/sources\/[^/]+\/?$/.test(pathname);

  const [identity, setIdentity] = useState<{
    userId: string;
    organizationId: string;
  } | null>(null);

  const [progress, setProgress] = useState<StoredProgress>({
    completedTours: [],
    skippedTours: [],
  });

  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Read the current stage from the GitHub source page.
  useEffect(() => {
    if (pathname !== "/deployments/new/github-source") {
      setActiveStage(null);
      return;
    }

    const updateStage = () => {
      const stage = document
        .querySelector("[data-onboarding-stage]")
        ?.getAttribute("data-onboarding-stage");

      setActiveStage(stage || null);
    };

    updateStage();

    const observer = new MutationObserver(updateStage);

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-onboarding-stage"],
    });

    return () => observer.disconnect();
  }, [pathname]);

  // Read source bundle status for verified-only onboarding.
  useEffect(() => {
    if (!isSourceBundleDetailRoute) {
      setSourceBundleStatus(null);
      return;
    }

    const updateStatus = () => {
      const status = document
        .querySelector("[data-onboarding-source-bundle-status]")
        ?.getAttribute("data-onboarding-source-bundle-status");

      setSourceBundleStatus(status ? { pathname, status } : null);
    };

    updateStatus();

    const observer = new MutationObserver(updateStatus);

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-onboarding-source-bundle-status"],
    });

    return () => observer.disconnect();
  }, [pathname, isSourceBundleDetailRoute]);

  // Keep only the steps belonging to the current stage.
  const steps = useMemo(() => {
    if (isSourceBundleDetailRoute) {
      const isVerified =
        sourceBundleStatus?.pathname === pathname &&
        sourceBundleStatus.status === "verified";

      if (!isVerified) {
        return [];
      }

      return tour?.steps ?? [];
    }

    if (
      pathname !== "/deployments/new/github-source" ||
      !activeStage ||
      !tour
    ) {
      return tour?.steps ?? [];
    }

    return tour.steps.filter((step) => step.stage === activeStage);
  }, [
    pathname,
    activeStage,
    tour,
    isSourceBundleDetailRoute,
    sourceBundleStatus,
  ]);

  const totalSteps = steps.length;

  // Repository keeps its existing progress key.
  // Other stages get independent progress.
  const progressTourId =
    pathname === "/deployments/new/github-source" &&
    activeStage &&
    activeStage !== "repository"
      ? `${tour?.id}:${activeStage}`
      : tour?.id;

  useEffect(() => {
    const userId = sessionStorage.getItem("user_id");
    const organizationId = sessionStorage.getItem("active_organization_id");

    if (!userId || !organizationId) {
      setIdentity(null);
      setHasLoaded(true);
      return;
    }

    setIdentity({ userId, organizationId });

    try {
      const stored = localStorage.getItem(
        getStorageKey(userId, organizationId),
      );

      if (stored) {
        const parsed = JSON.parse(stored) as StoredProgress;

        setProgress({
          completedTours: Array.isArray(parsed.completedTours)
            ? parsed.completedTours
            : [],
          skippedTours: Array.isArray(parsed.skippedTours)
            ? parsed.skippedTours
            : [],
        });
      } else {
        setProgress({
          completedTours: [],
          skippedTours: [],
        });
      }
    } catch {
      setProgress({
        completedTours: [],
        skippedTours: [],
      });
    }

    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!identity || !hasLoaded) return;

    localStorage.setItem(
      getStorageKey(identity.userId, identity.organizationId),
      JSON.stringify(progress),
    );
  }, [identity, hasLoaded, progress]);

  useEffect(() => {
    if (!hasLoaded || !identity || !tour || !steps.length) {
      setIsActive(false);
      setCurrentStep(0);
      return;
    }

    const alreadySeen =
      progress.completedTours.includes(progressTourId ?? tour.id) ||
      progress.skippedTours.includes(progressTourId ?? tour.id);

    setCurrentStep(0);
    setIsActive(!alreadySeen);
  }, [
    pathname,
    workloadId,
    mode,
    activeStage,
    hasLoaded,
    identity,
    tour,
    steps,
    progress,
    progressTourId,
  ]);

  const startTour = useCallback(() => {
    if (!steps.length) return;

    setCurrentStep(0);
    setIsActive(true);
  }, [steps]);

  const replayTour = useCallback(() => {
    if (!steps.length) return;

    setCurrentStep(0);
    setIsActive(true);
  }, [steps]);

  const nextStep = useCallback(() => {
    if (!tour || !steps.length) return;

    if (currentStep < steps.length - 1) {
      setCurrentStep((step) => step + 1);
    } else {
      const completedId = progressTourId ?? tour.id;

      setProgress((previous) => ({
        ...previous,
        completedTours: [...new Set([...previous.completedTours, completedId])],
        skippedTours: previous.skippedTours.filter((id) => id !== completedId),
      }));

      setIsActive(false);
      setCurrentStep(0);
    }
  }, [tour, steps, currentStep, progressTourId]);

  const previousStep = useCallback(() => {
    setCurrentStep((step) => Math.max(0, step - 1));
  }, []);

  const skipTour = useCallback(() => {
    if (!tour) return;

    const skippedId = progressTourId ?? tour.id;

    setProgress((previous) => ({
      ...previous,
      skippedTours: [...new Set([...previous.skippedTours, skippedId])],
    }));

    setIsActive(false);
    setCurrentStep(0);
  }, [tour, progressTourId]);

  const completeTour = useCallback(() => {
    if (!tour) return;

    const completedId = progressTourId ?? tour.id;

    setProgress((previous) => ({
      ...previous,
      completedTours: [...new Set([...previous.completedTours, completedId])],
      skippedTours: previous.skippedTours.filter((id) => id !== completedId),
    }));

    setIsActive(false);
    setCurrentStep(0);
  }, [tour, progressTourId]);

  const value = useMemo(
    () => ({
      isActive,
      currentStep,
      totalSteps,
      steps,
      startTour,
      replayTour,
      nextStep,
      previousStep,
      skipTour,
      completeTour,
    }),
    [
      isActive,
      currentStep,
      totalSteps,
      steps,
      startTour,
      replayTour,
      nextStep,
      previousStep,
      skipTour,
      completeTour,
    ],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);

  if (!context) {
    throw new Error("useOnboarding must be used inside OnboardingProvider");
  }

  return context;
}
