import type {
  BundleCatalog,
  BundleProduct,
  BundleState,
  BundleSummary,
  HardwareCategory,
  ReviewHardwareGroup,
  ReviewHardwareLineItem,
  ReviewPlanLineItem,
  StepId,
} from "@features/bundle-builder/types/bundle";
import { DEFAULT_VARIANT_ID, findPlanById, getItemKey } from "./catalog";
import {
  getItemQuantity,
  getItemQuantityBounds,
  getProductTotalQuantity,
} from "./reducer";

const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const REVIEW_HARDWARE_ORDER: ReadonlyArray<{
  category: HardwareCategory;
  label: string;
}> = [
  { category: "cameras", label: "CAMERAS" },
  { category: "sensors", label: "SENSORS" },
  { category: "accessories", label: "ACCESSORIES" },
];

export function toCents(dollars: number): number {
  if (!Number.isFinite(dollars)) {
    return 0;
  }
  const sign = dollars < 0 ? -1 : 1;
  return sign * Math.round((Math.abs(dollars) + Number.EPSILON) * 100);
}

export function formatCents(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  return USD_FORMATTER.format(safeCents / 100);
}

function buildHardwareLineItem(
  catalog: BundleCatalog,
  state: BundleState,
  product: BundleProduct,
  variantId: string,
  displayName: string,
  imageSrc: string,
  quantity: number
): ReviewHardwareLineItem {
  const bounds = getItemQuantityBounds(catalog, state.quantities, product);
  const unitActiveCents = toCents(product.unitPrice);
  const rawCompareCents = toCents(product.compareAtPrice ?? product.unitPrice);
  const unitCompareCents = Math.max(unitActiveCents, rawCompareCents);
  const hasCompareAt =
    product.compareAtPrice !== undefined && unitCompareCents > unitActiveCents;

  return {
    kind: "hardware",
    key: getItemKey(product.id, variantId),
    productId: product.id,
    variantId,
    stepId: product.stepId,
    displayName,
    imageSrc,
    quantity,
    minQuantity: bounds.min,
    maxQuantity: bounds.max,
    canDecrement: quantity > bounds.min,
    canIncrement: quantity < bounds.max,
    isFree: Boolean(product.isFree) || unitActiveCents === 0,
    isRequiredHub: Boolean(product.isRequiredHub),
    hasCompareAt,
    unitActiveCents,
    unitCompareCents,
    lineActiveCents: unitActiveCents * quantity,
    lineCompareCents: unitCompareCents * quantity,
  };
}

function collectCategoryItems(
  catalog: BundleCatalog,
  state: BundleState,
  category: HardwareCategory
): { items: ReviewHardwareLineItem[]; distinctSelectedCount: number } {
  const items: ReviewHardwareLineItem[] = [];
  let distinctSelectedCount = 0;

  for (const product of catalog.products) {
    if (product.stepId !== category) {
      continue;
    }
    if (getProductTotalQuantity(state, product) > 0) {
      distinctSelectedCount += 1;
    }

    if (product.variants.length === 0) {
      const quantity = getItemQuantity(state, product.id, DEFAULT_VARIANT_ID);
      if (quantity > 0) {
        items.push(
          buildHardwareLineItem(
            catalog,
            state,
            product,
            DEFAULT_VARIANT_ID,
            product.name,
            product.imageSrc,
            quantity
          )
        );
      }
      continue;
    }

    const activeVariants = product.variants.filter(
      (variant) => getItemQuantity(state, product.id, variant.id) > 0
    );
    if (activeVariants.length === 0) {
      continue;
    }

    const defaultVariantId = product.variants[0].id;
    const includeVariantLabel =
      activeVariants.length >= 2 || activeVariants[0].id !== defaultVariantId;

    for (const variant of activeVariants) {
      const quantity = getItemQuantity(state, product.id, variant.id);
      const displayName = includeVariantLabel
        ? `${product.name} (${variant.label})`
        : product.name;
      items.push(
        buildHardwareLineItem(
          catalog,
          state,
          product,
          variant.id,
          displayName,
          variant.imageSrc,
          quantity
        )
      );
    }
  }

  return { items, distinctSelectedCount };
}

export function computeBundleSummary(
  catalog: BundleCatalog,
  state: BundleState
): BundleSummary {
  const hardwareGroups: ReviewHardwareGroup[] = [];
  const stepSelectionCounts: Record<StepId, number> = {
    cameras: 0,
    plan: 0,
    sensors: 0,
    accessories: 0,
  };

  let hardwareItemCount = 0;
  let totalCompareCents = 0;
  let totalActiveCents = 0;

  for (const groupConfig of REVIEW_HARDWARE_ORDER) {
    const { items, distinctSelectedCount } = collectCategoryItems(
      catalog,
      state,
      groupConfig.category
    );
    stepSelectionCounts[groupConfig.category] = distinctSelectedCount;

    if (items.length === 0) {
      continue;
    }

    for (const item of items) {
      hardwareItemCount += item.quantity;
      totalCompareCents += item.lineCompareCents;
      totalActiveCents += item.lineActiveCents;
    }

    hardwareGroups.push({
      category: groupConfig.category,
      label: groupConfig.label,
      items,
    });
  }

  const selectedPlan = findPlanById(catalog, state.selectedPlanId);
  let planItem: ReviewPlanLineItem | null = null;
  if (selectedPlan && !selectedPlan.isNoPlan) {
    const unitActiveCents = toCents(selectedPlan.unitPrice);
    const rawCompareCents = toCents(
      selectedPlan.compareAtPrice ?? selectedPlan.unitPrice
    );
    const unitCompareCents = Math.max(unitActiveCents, rawCompareCents);
    const hasCompareAt =
      selectedPlan.compareAtPrice !== undefined &&
      unitCompareCents > unitActiveCents;

    planItem = {
      kind: "plan",
      planId: selectedPlan.id,
      displayName: selectedPlan.name,
      imageSrc: selectedPlan.imageSrc,
      billingPeriod: selectedPlan.billingPeriod,
      hasCompareAt,
      unitActiveCents,
      unitCompareCents,
    };

    stepSelectionCounts.plan = 1;
    totalCompareCents += unitCompareCents;
    totalActiveCents += unitActiveCents;
  }

  const savingsCents = Math.max(0, totalCompareCents - totalActiveCents);
  const financingMonthlyCents =
    totalActiveCents > 0
      ? Math.round(totalActiveCents / catalog.financingMonths)
      : null;

  return {
    hardwareGroups,
    planItem,
    shipping: {
      visible: hardwareItemCount > 0,
      label: catalog.shipping.label,
      compareCents: toCents(catalog.shipping.compareAtPrice),
      activeCents: toCents(catalog.shipping.activePrice),
      isFree: catalog.shipping.isFree,
    },
    stepSelectionCounts,
    hardwareItemCount,
    hasSelectedItems: hardwareItemCount > 0 || planItem !== null,
    totalCompareCents,
    totalActiveCents,
    savingsCents,
    hasSavings: savingsCents > 0,
    financingMonthlyCents,
  };
}
