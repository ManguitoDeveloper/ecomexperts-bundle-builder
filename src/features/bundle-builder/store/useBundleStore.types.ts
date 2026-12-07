import type { StoreApi } from "zustand";
import type {
  BundleAction,
  BundleCatalog,
  BundleState,
} from "@features/bundle-builder/types/bundle";

export interface BundleStoreState {
  catalog: BundleCatalog;
  bundle: BundleState;
  hasSavedState: boolean;
}

export interface BundleStoreActions {
  initialize: (catalog: BundleCatalog) => void;
  syncCatalog: (catalog: BundleCatalog) => void;
  dispatch: (action: BundleAction) => void;
  restoreSaved: (state: BundleState) => void;
  markSaved: () => void;
  resetToDefault: () => void;
}

export type BundleStore = BundleStoreState & BundleStoreActions;

export type BundleStoreApi = StoreApi<BundleStore>;
