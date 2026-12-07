import type { ProductVariant } from "@features/bundle-builder/types/bundle";

export interface ColorVariantSelectorProps {
  productName: string;
  variants: ProductVariant[];
  activeVariantId: string;
  onSelectVariant: (variantId: string) => void;
}
