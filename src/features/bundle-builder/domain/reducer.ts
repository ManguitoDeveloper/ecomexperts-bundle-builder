import type {
  BundleAction,
  BundleCatalog,
  BundleProduct,
  BundleState,
  StepId,
} from "@features/bundle-builder/types/bundle";
import {
  DEFAULT_VARIANT_ID,
  findPlanById,
  findProductById,
  findStepById,
  getDefaultVariantId,
  getItemKey,
  isValidVariantForProduct,
} from "./catalog";

function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  const floored = Math.floor(value);
  if (floored < min) {
    return min;
  }
  if (floored > max) {
    return max;
  }
  return floored;
}

export function getItemQuantity(
  state: BundleState,
  productId: string,
  variantId?: string
): number {
  const key = getItemKey(productId, variantId);
  const value = state.quantities[key];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function getProductTotalQuantity(
  state: BundleState,
  product: BundleProduct
): number {
  if (product.variants.length === 0) {
    return getItemQuantity(state, product.id, DEFAULT_VARIANT_ID);
  }
  let total = 0;
  for (const variant of product.variants) {
    total += getItemQuantity(state, product.id, variant.id);
  }
  return total;
}

export function getNonHubSensorTotal(
  catalog: BundleCatalog,
  quantities: Record<string, number>
): number {
  let total = 0;
  for (const product of catalog.products) {
    if (product.stepId !== "sensors" || product.isRequiredHub) {
      continue;
    }
    if (product.variants.length === 0) {
      total += quantities[getItemKey(product.id, DEFAULT_VARIANT_ID)] ?? 0;
      continue;
    }
    for (const variant of product.variants) {
      total += quantities[getItemKey(product.id, variant.id)] ?? 0;
    }
  }
  return total;
}

export function getItemQuantityBounds(
  catalog: BundleCatalog,
  quantities: Record<string, number>,
  product: BundleProduct
): { min: number; max: number } {
  const max = product.maxQuantity;
  if (product.isRequiredHub && getNonHubSensorTotal(catalog, quantities) > 0) {
    return { min: Math.min(1, max), max };
  }
  return { min: 0, max };
}

function enforceHubRule(
  catalog: BundleCatalog,
  quantities: Record<string, number>
): void {
  if (getNonHubSensorTotal(catalog, quantities) <= 0) {
    return;
  }
  for (const product of catalog.products) {
    if (!product.isRequiredHub) {
      continue;
    }
    const hubKey = getItemKey(product.id, getDefaultVariantId(product));
    const current = quantities[hubKey] ?? 0;
    if (current < 1) {
      quantities[hubKey] = Math.min(1, product.maxQuantity);
    }
  }
}

export function createInitialBundleState(catalog: BundleCatalog): BundleState {
  const quantities: Record<string, number> = {};
  const activeVariantByProduct: Record<string, string> = {};

  for (const product of catalog.products) {
    if (product.variants.length === 0) {
      quantities[getItemKey(product.id, DEFAULT_VARIANT_ID)] = clampInteger(
        product.initialQuantity,
        0,
        product.maxQuantity
      );
      continue;
    }
    activeVariantByProduct[product.id] = product.variants[0].id;
    for (const variant of product.variants) {
      quantities[getItemKey(product.id, variant.id)] = clampInteger(
        variant.initialQuantity,
        0,
        product.maxQuantity
      );
    }
  }

  enforceHubRule(catalog, quantities);

  return {
    quantities,
    activeVariantByProduct,
    selectedPlanId: catalog.initialPlanId,
    openStepId: catalog.initialOpenStepId,
  };
}

function readOwnNumber(
  source: Record<string, number>,
  key: string
): number | undefined {
  if (!Object.prototype.hasOwnProperty.call(source, key)) {
    return undefined;
  }
  const value = source[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function readOwnString(
  source: Record<string, string>,
  key: string
): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(source, key)) {
    return undefined;
  }
  const value = source[key];
  return typeof value === "string" ? value : undefined;
}

export function normalizeBundleState(
  catalog: BundleCatalog,
  candidate: BundleState
): BundleState {
  const quantities: Record<string, number> = {};
  const activeVariantByProduct: Record<string, string> = {};

  for (const product of catalog.products) {
    if (product.variants.length === 0) {
      const key = getItemKey(product.id, DEFAULT_VARIANT_ID);
      const rawQty = readOwnNumber(candidate.quantities, key) ?? 0;
      quantities[key] = clampInteger(rawQty, 0, product.maxQuantity);
      continue;
    }
    const candidateVariant = readOwnString(
      candidate.activeVariantByProduct,
      product.id
    );
    activeVariantByProduct[product.id] =
      candidateVariant && isValidVariantForProduct(product, candidateVariant)
        ? candidateVariant
        : product.variants[0].id;

    for (const variant of product.variants) {
      const key = getItemKey(product.id, variant.id);
      const rawQty = readOwnNumber(candidate.quantities, key) ?? 0;
      quantities[key] = clampInteger(rawQty, 0, product.maxQuantity);
    }
  }

  enforceHubRule(catalog, quantities);

  const selectedPlanId = findPlanById(catalog, candidate.selectedPlanId)
    ? candidate.selectedPlanId
    : catalog.initialPlanId;

  let openStepId: StepId | null = catalog.initialOpenStepId;
  if (candidate.openStepId === null) {
    openStepId = null;
  } else if (findStepById(catalog, candidate.openStepId)) {
    openStepId = candidate.openStepId;
  }

  return {
    quantities,
    activeVariantByProduct,
    selectedPlanId,
    openStepId,
  };
}

function resolveTargetVariant(
  state: BundleState,
  product: BundleProduct,
  requestedVariantId?: string
): string | null {
  if (product.variants.length === 0) {
    if (requestedVariantId !== undefined && requestedVariantId !== DEFAULT_VARIANT_ID) {
      return null;
    }
    return DEFAULT_VARIANT_ID;
  }
  const resolved =
    requestedVariantId ??
    state.activeVariantByProduct[product.id] ??
    getDefaultVariantId(product);
  return isValidVariantForProduct(product, resolved) ? resolved : null;
}

function applyQuantityChange(
  catalog: BundleCatalog,
  state: BundleState,
  productId: string,
  requestedVariantId: string | undefined,
  computeNextQuantity: (current: number) => number
): BundleState {
  const product = findProductById(catalog, productId);
  if (!product) {
    return state;
  }
  const variantId = resolveTargetVariant(state, product, requestedVariantId);
  if (!variantId) {
    return state;
  }
  const key = getItemKey(product.id, variantId);
  const current = state.quantities[key] ?? 0;
  const bounds = getItemQuantityBounds(catalog, state.quantities, product);
  const nextQuantity = clampInteger(
    computeNextQuantity(current),
    bounds.min,
    bounds.max
  );

  const nextQuantities: Record<string, number> = {
    ...state.quantities,
    [key]: nextQuantity,
  };
  enforceHubRule(catalog, nextQuantities);

  const changed = Object.keys(nextQuantities).some(
    (entryKey) => nextQuantities[entryKey] !== state.quantities[entryKey]
  );
  if (!changed) {
    return state;
  }

  return {
    ...state,
    quantities: nextQuantities,
  };
}

export function bundleReducer(
  catalog: BundleCatalog,
  state: BundleState,
  action: BundleAction
): BundleState {
  switch (action.type) {
    case "TOGGLE_STEP": {
      if (!findStepById(catalog, action.stepId)) {
        return state;
      }
      return {
        ...state,
        openStepId: state.openStepId === action.stepId ? null : action.stepId,
      };
    }
    case "SET_OPEN_STEP": {
      if (action.stepId !== null && !findStepById(catalog, action.stepId)) {
        return state;
      }
      if (state.openStepId === action.stepId) {
        return state;
      }
      return {
        ...state,
        openStepId: action.stepId,
      };
    }
    case "SELECT_VARIANT": {
      const product = findProductById(catalog, action.productId);
      if (!product || product.variants.length === 0) {
        return state;
      }
      if (!isValidVariantForProduct(product, action.variantId)) {
        return state;
      }
      if (state.activeVariantByProduct[product.id] === action.variantId) {
        return state;
      }
      return {
        ...state,
        activeVariantByProduct: {
          ...state.activeVariantByProduct,
          [product.id]: action.variantId,
        },
      };
    }
    case "SET_QUANTITY": {
      return applyQuantityChange(
        catalog,
        state,
        action.productId,
        action.variantId,
        (current) =>
          Number.isFinite(action.quantity) ? action.quantity : current
      );
    }
    case "INCREMENT_ITEM": {
      return applyQuantityChange(
        catalog,
        state,
        action.productId,
        action.variantId,
        (current) => current + 1
      );
    }
    case "DECREMENT_ITEM": {
      return applyQuantityChange(
        catalog,
        state,
        action.productId,
        action.variantId,
        (current) => current - 1
      );
    }
    case "SELECT_PLAN": {
      if (!findPlanById(catalog, action.planId)) {
        return state;
      }
      if (state.selectedPlanId === action.planId) {
        return state;
      }
      return {
        ...state,
        selectedPlanId: action.planId,
      };
    }
    case "RESET_TO_DEFAULT": {
      return createInitialBundleState(catalog);
    }
    case "RESTORE_STATE": {
      return normalizeBundleState(catalog, action.state);
    }
  }
}
