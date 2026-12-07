import rawCatalog from "@features/bundle-builder/data/bundle-catalog.json";
import type {
  BundleCatalog,
  BundlePlan,
  BundleProduct,
  BundleStep,
  HardwareCategory,
  StepId,
} from "@features/bundle-builder/types/bundle";
import { BundleCatalogSchema } from "./catalog.schemas";

export const DEFAULT_VARIANT_ID = "default";

export function parseBundleCatalog(raw: unknown): BundleCatalog | null {
  const result = BundleCatalogSchema.safeParse(raw);
  return result.success ? result.data : null;
}

const parsedCatalog = parseBundleCatalog(rawCatalog);
if (!parsedCatalog) {
  throw new Error("Invalid bundle-catalog.json configuration");
}

const BUNDLE_CATALOG: BundleCatalog = parsedCatalog;

export function getBundleCatalog(): BundleCatalog {
  return structuredClone(BUNDLE_CATALOG);
}

export function getItemKey(productId: string, variantId?: string): string {
  return `${productId}:${variantId ?? DEFAULT_VARIANT_ID}`;
}

export function getDefaultVariantId(product: BundleProduct): string {
  return product.variants[0]?.id ?? DEFAULT_VARIANT_ID;
}

export function isValidVariantForProduct(
  product: BundleProduct,
  variantId: string
): boolean {
  if (product.variants.length === 0) {
    return variantId === DEFAULT_VARIANT_ID;
  }
  return product.variants.some((variant) => variant.id === variantId);
}

export function findProductById(
  catalog: BundleCatalog,
  productId: string
): BundleProduct | undefined {
  return catalog.products.find((product) => product.id === productId);
}

export function findPlanById(
  catalog: BundleCatalog,
  planId: string
): BundlePlan | undefined {
  return catalog.plans.find((plan) => plan.id === planId);
}

export function findStepById(
  catalog: BundleCatalog,
  stepId: StepId
): BundleStep | undefined {
  return catalog.steps.find((step) => step.id === stepId);
}

export function getProductsForStep(
  catalog: BundleCatalog,
  stepId: HardwareCategory
): BundleProduct[] {
  return catalog.products.filter((product) => product.stepId === stepId);
}
