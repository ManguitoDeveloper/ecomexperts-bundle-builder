import type { BundleSummary } from "@features/bundle-builder/types/bundle";

export interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: BundleSummary;
}
