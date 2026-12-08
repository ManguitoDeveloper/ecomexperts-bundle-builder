"use client";

import { useCallback, useEffect, useRef } from "react";
import type { BundleStep, StepId } from "@features/bundle-builder/types/bundle";
import {
  COLLAPSIBLE_REGION_SELECTOR,
  REDUCED_MOTION_QUERY,
} from "./useStepScrollSnap.constants";
import type {
  PendingStepScroll,
  UseStepScrollSnapOptions,
  UseStepScrollSnapResult,
} from "./useStepScrollSnap.types";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getScrollMarginTop(element: HTMLElement): number {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return 0;
  }
  const parsed = Number.parseFloat(window.getComputedStyle(element).scrollMarginTop);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function useStepScrollSnap({
  steps,
  openStepId,
}: UseStepScrollSnapOptions): UseStepScrollSnapResult {
  const stepRefs = useRef<Map<StepId, HTMLElement>>(new Map());
  const stepRefCallbacks = useRef<Map<StepId, (element: HTMLElement | null) => void>>(
    new Map()
  );
  const stepsRef = useRef<readonly BundleStep[]>(steps);
  const openStepIdRef = useRef<StepId | null>(openStepId);
  const pendingScrollRef = useRef<PendingStepScroll | null>(null);

  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);

  useEffect(() => {
    openStepIdRef.current = openStepId;

    const pending = pendingScrollRef.current;
    pendingScrollRef.current = null;

    if (!pending || pending.stepId !== openStepId) {
      return;
    }

    if (typeof window === "undefined" || typeof window.scrollTo !== "function") {
      return;
    }

    window.scrollTo({
      top: pending.top,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [openStepId]);

  const getStepSectionRef = useCallback((stepId: StepId) => {
    const existing = stepRefCallbacks.current.get(stepId);
    if (existing) {
      return existing;
    }
    const callback = (element: HTMLElement | null) => {
      if (element) {
        stepRefs.current.set(stepId, element);
      } else {
        stepRefs.current.delete(stepId);
      }
    };
    stepRefCallbacks.current.set(stepId, callback);
    return callback;
  }, []);

  const requestScrollToStep = useCallback((targetStepId: StepId) => {
    if (typeof window === "undefined") {
      return;
    }
    if (openStepIdRef.current === targetStepId) {
      return;
    }

    const targetElement = stepRefs.current.get(targetStepId);
    if (!targetElement) {
      return;
    }

    const targetIndex = stepsRef.current.findIndex((step) => step.id === targetStepId);
    const currentOpenStepId = openStepIdRef.current;
    let collapsingHeight = 0;

    if (currentOpenStepId !== null && targetIndex !== -1) {
      const openIndex = stepsRef.current.findIndex((step) => step.id === currentOpenStepId);
      if (openIndex !== -1 && openIndex < targetIndex) {
        const openElement = stepRefs.current.get(currentOpenStepId);
        const openRegion = openElement?.querySelector(COLLAPSIBLE_REGION_SELECTOR);
        if (openRegion instanceof HTMLElement) {
          collapsingHeight = openRegion.getBoundingClientRect().height;
        }
      }
    }

    const targetRect = targetElement.getBoundingClientRect();
    const targetDocTop = targetRect.top + window.scrollY;
    const finalDocTop = targetDocTop - collapsingHeight;
    const topMargin = getScrollMarginTop(targetElement);

    const targetRegion = targetElement.querySelector(COLLAPSIBLE_REGION_SELECTOR);
    const targetInner = targetRegion?.firstElementChild;
    const unexpandedHeight =
      targetRegion instanceof HTMLElement && targetInner instanceof HTMLElement
        ? Math.max(0, targetInner.scrollHeight - targetRegion.getBoundingClientRect().height)
        : 0;

    const finalTopInViewport = finalDocTop - window.scrollY;
    const finalBottomInViewport = finalTopInViewport + targetRect.height + unexpandedHeight;

    if (finalTopInViewport >= topMargin && finalBottomInViewport <= window.innerHeight) {
      pendingScrollRef.current = null;
      return;
    }

    pendingScrollRef.current = {
      stepId: targetStepId,
      top: Math.max(0, finalDocTop - topMargin),
    };
  }, []);

  return {
    getStepSectionRef,
    requestScrollToStep,
  };
}
