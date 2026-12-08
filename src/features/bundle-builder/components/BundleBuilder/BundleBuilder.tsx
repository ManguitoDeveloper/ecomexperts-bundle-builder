"use client";

import { useBundleBuilder } from "@features/bundle-builder/hooks/useBundleBuilder/useBundleBuilder";
import type { BundleBuilderProps } from "./BundleBuilder.types";
import { BundleBuilderView } from "./BundleBuilderView";

export function BundleBuilder({ initialCatalog }: BundleBuilderProps) {
  const {
    catalog,
    state,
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
  } = useBundleBuilder(initialCatalog);

  return (
    <BundleBuilderView
      catalog={catalog}
      state={state}
      summary={summary}
      saveStatusMessage={saveStatusMessage}
      showResetAction={showResetAction}
      onToggleStep={toggleStep}
      onSelectStep={selectStep}
      onSelectVariant={selectVariant}
      onIncrementItem={incrementItem}
      onDecrementItem={decrementItem}
      onSelectPlan={selectPlan}
      onSaveForLater={saveSystem}
      onResetToDefault={resetToDefault}
      onRestoreStarterBundle={resetToDefault}
    />
  );
}
