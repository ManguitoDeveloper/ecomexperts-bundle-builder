import { createInitialBundleState } from "@features/bundle-builder/domain/reducer";
import type { BundleCatalog, BundleState } from "@features/bundle-builder/types/bundle";

export function hasSelectionChanges(catalog: BundleCatalog, state: BundleState): boolean {
  const defaultState = createInitialBundleState(catalog);
  if (state.selectedPlanId !== defaultState.selectedPlanId) {
    return true;
  }
  const quantityKeys = new Set([
    ...Object.keys(defaultState.quantities),
    ...Object.keys(state.quantities),
  ]);
  for (const key of quantityKeys) {
    if ((state.quantities[key] ?? 0) !== (defaultState.quantities[key] ?? 0)) {
      return true;
    }
  }
  const variantKeys = new Set([
    ...Object.keys(defaultState.activeVariantByProduct),
    ...Object.keys(state.activeVariantByProduct),
  ]);
  for (const key of variantKeys) {
    if (state.activeVariantByProduct[key] !== defaultState.activeVariantByProduct[key]) {
      return true;
    }
  }
  return false;
}
