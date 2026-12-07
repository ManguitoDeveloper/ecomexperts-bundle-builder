import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import {
  bundleReducer,
  createInitialBundleState,
  normalizeBundleState,
} from "@features/bundle-builder/domain/reducer";
import type { BundleCatalog } from "@features/bundle-builder/types/bundle";
import type { BundleStore, BundleStoreApi } from "./useBundleStore.types";

export function createBundleStore(initialCatalog: BundleCatalog): BundleStoreApi {
  return createStore<BundleStore>()((set) => ({
    catalog: initialCatalog,
    bundle: createInitialBundleState(initialCatalog),
    hasSavedState: false,
    initialize: (catalog) =>
      set({
        catalog,
        bundle: createInitialBundleState(catalog),
        hasSavedState: false,
      }),
    syncCatalog: (catalog) =>
      set((current) => ({
        catalog,
        bundle: normalizeBundleState(catalog, current.bundle),
      })),
    dispatch: (action) =>
      set((current) => {
        const nextBundle = bundleReducer(current.catalog, current.bundle, action);
        if (action.type === "RESTORE_STATE") {
          return {
            bundle: nextBundle,
            hasSavedState: true,
          };
        }
        if (action.type === "RESET_TO_DEFAULT") {
          return {
            bundle: nextBundle,
            hasSavedState: false,
          };
        }
        if (nextBundle === current.bundle) {
          return current;
        }
        return {
          bundle: nextBundle,
        };
      }),
    restoreSaved: (state) =>
      set((current) => ({
        bundle: normalizeBundleState(current.catalog, state),
        hasSavedState: true,
      })),
    markSaved: () =>
      set((current) =>
        current.hasSavedState ? current : { hasSavedState: true }
      ),
    resetToDefault: () =>
      set((current) => ({
        bundle: createInitialBundleState(current.catalog),
        hasSavedState: false,
      })),
  }));
}

export function useBundleStore<T>(
  store: BundleStoreApi,
  selector: (state: BundleStore) => T
): T {
  return useStore(store, selector);
}
