export type TourPlacement = "top" | "right" | "bottom" | "left" | "auto";

export type OnboardingStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "skipped";

export interface TourStep {
  id: string;
  target?: string;
  stage?: string;
  title: string;
  description: string;
  placement?: TourPlacement;
}

export interface TourDefinition {
  id: string;
  route: string;
  title: string;
  description: string;
  steps: TourStep[];
}

export interface PageHelpSection {
  title: string;
  description: string;
}

export interface PageHelpContent {
  title: string;
  description: string;
  sections: PageHelpSection[];
  tourId?: string;
}

export interface OnboardingPageConfig {
  route: string;
  label: string;
  tour?: TourDefinition;
  help: PageHelpContent;
}

export interface OnboardingProgress {
  status: OnboardingStatus;
  currentStep: number;
  completedTours: string[];
  skippedTours: string[];
}
