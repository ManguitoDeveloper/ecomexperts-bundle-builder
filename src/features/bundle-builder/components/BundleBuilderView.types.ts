import type {
  BundleCatalog,
  BundleState,
  BundleSummary,
  StepId,
} from "@features/bundle-builder/types/bundle";

export interface BundleBuilderViewProps {
  catalog: BundleCatalog;
  state: BundleState;
  summary: BundleSummary;
  saveStatusMessage: string | null;
  showResetAction: boolean;
  onToggleStep: (stepId: StepId) => void;
  onSelectStep: (stepId: StepId) => void;
  onSelectVariant: (productId: string, variantId: string) => void;
  onIncrementItem: (productId: string, variantId?: string) => void;
  onDecrementItem: (productId: string, variantId?: string) => void;
  onSelectPlan: (planId: string) => void;
  onSaveForLater: () => void;
  onResetToDefault: () => void;
  onRestoreStarterBundle: () => void;
}
