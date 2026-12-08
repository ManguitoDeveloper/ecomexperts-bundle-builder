import type { BundleStep, StepId } from "@features/bundle-builder/types/bundle";

export interface UseStepScrollSnapOptions {
  steps: readonly BundleStep[];
  openStepId: StepId | null;
}

export interface PendingStepScroll {
  stepId: StepId;
  top: number;
}

export interface UseStepScrollSnapResult {
  getStepSectionRef: (stepId: StepId) => (element: HTMLElement | null) => void;
  requestScrollToStep: (stepId: StepId) => void;
}
