import type { BundlePlan, BundleProduct } from "@features/bundle-builder/types/bundle";

export type LearnMoreTarget =
  | { kind: "product"; product: BundleProduct; imageSrc: string }
  | { kind: "plan"; plan: BundlePlan };

export interface LearnMoreModalProps {
  target: LearnMoreTarget | null;
  onClose: () => void;
}
