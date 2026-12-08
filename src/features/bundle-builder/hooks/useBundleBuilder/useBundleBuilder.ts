"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BUNDLE_CATALOG_QUERY_KEY,
  fetchBundleCatalog,
} from "@features/bundle-builder/api/bundleApi";
import { computeBundleSummary } from "@features/bundle-builder/domain/pricing";
import {
  clearBundleState,
  loadBundleState,
  saveBundleState,
} from "@features/bundle-builder/domain/storage";
import {
  createBundleStore,
  useBundleStore,
} from "@features/bundle-builder/store/useBundleStore";
import type {
  BundleCatalog,
  StepId,
} from "@features/bundle-builder/types/bundle";
import { useI18n } from "@lib/i18n/I18nProvider";
import { SAVE_FEEDBACK_DURATION_MS } from "./useBundleBuilder.constants";
import type { SaveStatusKind } from "./useBundleBuilder.types";
import { hasSelectionChanges } from "./useBundleBuilder.utils";

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useBundleBuilder(initialCatalog: BundleCatalog) {
  const { t } = useI18n();
  const [store] = useState(() => createBundleStore(initialCatalog));
  const catalog = useBundleStore(store, (state) => state.catalog);
  const bundle = useBundleStore(store, (state) => state.bundle);
  const hasSavedState = useBundleStore(store, (state) => state.hasSavedState);
  const [saveStatus, setSaveStatus] = useState<SaveStatusKind | null>(null);
  const hasHydratedRef = useRef(false);
  const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );

  const catalogQuery = useQuery({
    queryKey: BUNDLE_CATALOG_QUERY_KEY,
    queryFn: ({ signal }) => fetchBundleCatalog(signal),
    initialData: initialCatalog,
    initialDataUpdatedAt: 0,
    enabled: isClient,
    refetchOnMount: true,
  });

  const clearFeedbackTimeout = useCallback(() => {
    if (feedbackTimeoutRef.current !== null) {
      clearTimeout(feedbackTimeoutRef.current);
      feedbackTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) {
      hasHydratedRef.current = true;
      const saved = loadBundleState(initialCatalog);
      if (saved) {
        store.getState().restoreSaved(saved);
      }
    }

    return () => {
      clearFeedbackTimeout();
    };
  }, [initialCatalog, store, clearFeedbackTimeout]);

  useEffect(() => {
    if (catalogQuery.data && catalogQuery.data !== store.getState().catalog) {
      store.getState().syncCatalog(catalogQuery.data);
    }
  }, [catalogQuery.data, store]);

  const summary = useMemo(
    () => computeBundleSummary(catalog, bundle),
    [catalog, bundle]
  );

  const showResetAction = useMemo(
    () => hasSavedState || hasSelectionChanges(catalog, bundle),
    [hasSavedState, catalog, bundle]
  );

  const toggleStep = useCallback(
    (stepId: StepId) => {
      store.getState().dispatch({ type: "TOGGLE_STEP", stepId });
    },
    [store]
  );

  const selectStep = useCallback(
    (stepId: StepId) => {
      store.getState().dispatch({ type: "SET_OPEN_STEP", stepId });
    },
    [store]
  );

  const selectVariant = useCallback(
    (productId: string, variantId: string) => {
      store.getState().dispatch({ type: "SELECT_VARIANT", productId, variantId });
    },
    [store]
  );

  const incrementItem = useCallback(
    (productId: string, variantId?: string) => {
      store.getState().dispatch({ type: "INCREMENT_ITEM", productId, variantId });
    },
    [store]
  );

  const decrementItem = useCallback(
    (productId: string, variantId?: string) => {
      store.getState().dispatch({ type: "DECREMENT_ITEM", productId, variantId });
    },
    [store]
  );

  const selectPlan = useCallback(
    (planId: string) => {
      store.getState().dispatch({ type: "SELECT_PLAN", planId });
    },
    [store]
  );

  const saveSystem = useCallback(() => {
    const {
      bundle: currentBundle,
      catalog: currentCatalog,
      markSaved,
    } = store.getState();
    const saved = saveBundleState(currentBundle, currentCatalog);
    clearFeedbackTimeout();
    if (saved) {
      markSaved();
      setSaveStatus("success");
    } else {
      setSaveStatus("error");
    }
    feedbackTimeoutRef.current = setTimeout(() => {
      setSaveStatus(null);
      feedbackTimeoutRef.current = null;
    }, SAVE_FEEDBACK_DURATION_MS);
  }, [store, clearFeedbackTimeout]);

  const resetToDefault = useCallback(() => {
    clearFeedbackTimeout();
    clearBundleState();
    setSaveStatus(null);
    store.getState().resetToDefault();
  }, [store, clearFeedbackTimeout]);

  const saveStatusMessage = useMemo(() => {
    if (saveStatus === "success") {
      return t("bundleBuilder.save.success");
    }
    if (saveStatus === "error") {
      return t("bundleBuilder.save.error");
    }
    return null;
  }, [saveStatus, t]);

  return {
    catalog,
    state: bundle,
    summary,
    saveStatusMessage,
    showResetAction,
    toggleStep,
    selectStep,
    selectVariant,
    incrementItem,
    decrementItem,
    selectPlan,
    saveSystem,
    resetToDefault,
  };
}
