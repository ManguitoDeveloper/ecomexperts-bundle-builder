import type { ComponentType, SVGProps } from "react";
import { StepCameraIcon } from "@features/bundle-builder/components/icons/StepCameraIcon";
import { StepPlanIcon } from "@features/bundle-builder/components/icons/StepPlanIcon";
import { StepProtectionIcon } from "@features/bundle-builder/components/icons/StepProtectionIcon";
import { StepSensorIcon } from "@features/bundle-builder/components/icons/StepSensorIcon";
import type { StepId } from "@features/bundle-builder/types/bundle";
import type { TranslationKey } from "@lib/i18n/I18n.config";

export const STEP_ICON_MAP: Record<
  StepId,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  cameras: StepCameraIcon,
  plan: StepPlanIcon,
  sensors: StepSensorIcon,
  accessories: StepProtectionIcon,
};

export const STEP_COPY_KEYS: Record<
  StepId,
  {
    label: TranslationKey;
    title: TranslationKey;
    nextLabel: TranslationKey | null;
  }
> = {
  cameras: {
    label: "bundleBuilder.steps.cameras.label",
    title: "bundleBuilder.steps.cameras.title",
    nextLabel: "bundleBuilder.steps.cameras.nextLabel",
  },
  plan: {
    label: "bundleBuilder.steps.plan.label",
    title: "bundleBuilder.steps.plan.title",
    nextLabel: "bundleBuilder.steps.plan.nextLabel",
  },
  sensors: {
    label: "bundleBuilder.steps.sensors.label",
    title: "bundleBuilder.steps.sensors.title",
    nextLabel: "bundleBuilder.steps.sensors.nextLabel",
  },
  accessories: {
    label: "bundleBuilder.steps.accessories.label",
    title: "bundleBuilder.steps.accessories.title",
    nextLabel: null,
  },
};
