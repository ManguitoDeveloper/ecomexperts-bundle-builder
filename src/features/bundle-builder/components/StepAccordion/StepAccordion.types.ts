import type {
  BundleCatalog,
  BundlePlan,
  BundleProduct,
  BundleState,
  BundleSummary,
  StepId,
} from "@features/bundle-builder/types/bundle";

export interface StepAccordionProps {
  catalog: BundleCatalog;
  state: BundleState;
  summary: BundleSummary;
  onToggleStep: (stepId: StepId) => void;
  onSelectStep: (stepId: StepId) => void;
  onSelectVariant: (productId: string, variantId: string) => void;
  onIncrementItem: (productId: string, variantId?: string) => void;
  onDecrementItem: (productId: string, variantId?: string) => void;
  onSelectPlan: (planId: string) => void;
  onLearnMoreProduct: (product: BundleProduct, activeImageSrc: string) => void;
  onLearnMorePlan: (plan: BundlePlan) => void;
}
