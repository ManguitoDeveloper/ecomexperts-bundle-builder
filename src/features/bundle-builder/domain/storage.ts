import type { BundleCatalog, BundleState, StepId } from "@features/bundle-builder/types/bundle";
import { normalizeBundleState } from "./reducer";
import {
  BUNDLE_STORAGE_KEY,
  BUNDLE_STORAGE_VERSION,
  StoredBundleStateSchema,
} from "./storage.schemas";

export { BUNDLE_STORAGE_KEY, BUNDLE_STORAGE_VERSION };

export interface PersistedBundlePayload {
  version: typeof BUNDLE_STORAGE_VERSION;
  quantities: Record<string, number>;
  activeVariantByProduct: Record<string, string>;
  selectedPlanId: string;
  openStepId: StepId | null;
}

function getSafeStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function parseStoredBundleState(
  raw: string,
  catalog: BundleCatalog
): BundleState | null {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    return null;
  }

  const result = StoredBundleStateSchema.safeParse(parsedJson);
  if (!result.success) {
    return null;
  }

  return normalizeBundleState(catalog, {
    quantities: result.data.quantities,
    activeVariantByProduct: result.data.activeVariantByProduct,
    selectedPlanId: result.data.selectedPlanId ?? catalog.initialPlanId,
    openStepId:
      result.data.openStepId === undefined
        ? catalog.initialOpenStepId
        : result.data.openStepId,
  });
}

export function loadBundleState(catalog: BundleCatalog): BundleState | null {
  const storage = getSafeStorage();
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(BUNDLE_STORAGE_KEY);
    if (raw === null) {
      return null;
    }
    return parseStoredBundleState(raw, catalog);
  } catch {
    return null;
  }
}

export function saveBundleState(
  state: BundleState,
  catalog?: BundleCatalog
): boolean {
  const storage = getSafeStorage();
  if (!storage) {
    return false;
  }
  const cleanState = catalog ? normalizeBundleState(catalog, state) : state;
  const payload: PersistedBundlePayload = {
    version: BUNDLE_STORAGE_VERSION,
    quantities: cleanState.quantities,
    activeVariantByProduct: cleanState.activeVariantByProduct,
    selectedPlanId: cleanState.selectedPlanId,
    openStepId: cleanState.openStepId,
  };
  try {
    storage.setItem(BUNDLE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearBundleState(): boolean {
  const storage = getSafeStorage();
  if (!storage) {
    return false;
  }
  try {
    storage.removeItem(BUNDLE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
