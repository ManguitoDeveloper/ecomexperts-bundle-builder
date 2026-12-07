import type { BundleSummary } from "@features/bundle-builder/types/bundle";

export interface ReviewPanelProps {
  summary: BundleSummary;
  onIncrementItem: (productId: string, variantId: string) => void;
  onDecrementItem: (productId: string, variantId: string) => void;
  onCheckout: () => void;
  onSaveForLater: () => void;
  onResetToDefault: () => void;
  onRestoreStarterBundle: () => void;
  saveStatusMessage: string | null;
  showResetAction: boolean;
}
