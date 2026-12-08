"use client";

import { useCallback, useState } from "react";
import type { BundlePlan, BundleProduct } from "@features/bundle-builder/types/bundle";
import { CheckoutModal } from "@features/bundle-builder/components/CheckoutModal/CheckoutModal";
import { LearnMoreModal } from "@features/bundle-builder/components/LearnMoreModal/LearnMoreModal";
import type { LearnMoreTarget } from "@features/bundle-builder/components/LearnMoreModal/LearnMoreModal.types";
import { ReviewPanel } from "@features/bundle-builder/components/ReviewPanel/ReviewPanel";
import { StepAccordion } from "@features/bundle-builder/components/StepAccordion/StepAccordion";
import { useI18n } from "@lib/i18n/I18nProvider";
import styles from "./BundleBuilder.module.css";
import type { BundleBuilderViewProps } from "./BundleBuilderView.types";

export function BundleBuilderView({
  catalog,
  state,
  summary,
  saveStatusMessage,
  showResetAction,
  onToggleStep,
  onSelectStep,
  onSelectVariant,
  onIncrementItem,
  onDecrementItem,
  onSelectPlan,
  onSaveForLater,
  onResetToDefault,
  onRestoreStarterBundle,
}: BundleBuilderViewProps) {
  const { t } = useI18n();
  const [learnMoreTarget, setLearnMoreTarget] =
    useState<LearnMoreTarget | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const handleLearnMoreProduct = useCallback(
    (product: BundleProduct, imageSrc: string) => {
      setLearnMoreTarget({ kind: "product", product, imageSrc });
    },
    []
  );

  const handleLearnMorePlan = useCallback((plan: BundlePlan) => {
    setLearnMoreTarget({ kind: "plan", plan });
  }, []);

  const handleCloseLearnMore = useCallback(() => {
    setLearnMoreTarget(null);
  }, []);

  const handleOpenCheckout = useCallback(() => {
    setIsCheckoutOpen(true);
  }, []);

  const handleCloseCheckout = useCallback(() => {
    setIsCheckoutOpen(false);
  }, []);

  return (
    <main className={styles.pageShell}>
      <h1 className={styles.mobileHeading}>{t("bundleBuilder.mobileHeading")}</h1>

      <div className={styles.layout}>
        <div className={styles.stepsColumn}>
          <StepAccordion
            catalog={catalog}
            state={state}
            summary={summary}
            onToggleStep={onToggleStep}
            onSelectStep={onSelectStep}
            onSelectVariant={onSelectVariant}
            onIncrementItem={onIncrementItem}
            onDecrementItem={onDecrementItem}
            onSelectPlan={onSelectPlan}
            onLearnMoreProduct={handleLearnMoreProduct}
            onLearnMorePlan={handleLearnMorePlan}
          />
        </div>

        <div className={styles.reviewColumn}>
          <ReviewPanel
            summary={summary}
            onIncrementItem={onIncrementItem}
            onDecrementItem={onDecrementItem}
            onCheckout={handleOpenCheckout}
            onSaveForLater={onSaveForLater}
            onResetToDefault={onResetToDefault}
            onRestoreStarterBundle={onRestoreStarterBundle}
            saveStatusMessage={saveStatusMessage}
            showResetAction={showResetAction}
          />
        </div>
      </div>

      <LearnMoreModal
        target={learnMoreTarget}
        onClose={handleCloseLearnMore}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={handleCloseCheckout}
        summary={summary}
      />
    </main>
  );
}
