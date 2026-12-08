import type { BundleProduct } from "@features/bundle-builder/types/bundle";

export interface ProductCardProps {
  product: BundleProduct;
  activeVariantId: string;
  activeQuantity: number;
  totalProductQuantity: number;
  minQuantity: number;
  maxQuantity: number;
  isHubLockedBySensors: boolean;
  onSelectVariant: (productId: string, variantId: string) => void;
  onIncrement: (productId: string, variantId: string) => void;
  onDecrement: (productId: string, variantId: string) => void;
  onLearnMore: (product: BundleProduct, activeImageSrc: string) => void;
}
