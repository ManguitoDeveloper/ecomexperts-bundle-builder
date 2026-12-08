import type { BundlePlan } from "@features/bundle-builder/types/bundle";

export interface PlanCardProps {
  plan: BundlePlan;
  isSelected: boolean;
  onSelect: (planId: string) => void;
  onLearnMore: (plan: BundlePlan) => void;
}
