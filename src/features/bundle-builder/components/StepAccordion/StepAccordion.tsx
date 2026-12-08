"use client";

import { useId } from "react";
import { ChevronIcon } from "@features/bundle-builder/components/icons/ChevronIcon";
import { PlanCard } from "@features/bundle-builder/components/PlanCard/PlanCard";
import { ProductCard } from "@features/bundle-builder/components/ProductCard/ProductCard";
import { useStepScrollSnap } from "@features/bundle-builder/hooks/useStepScrollSnap/useStepScrollSnap";
import type { StepId } from "@features/bundle-builder/types/bundle";
import {
  DEFAULT_VARIANT_ID,
  getDefaultVariantId,
  getProductsForStep,
} from "@features/bundle-builder/domain/catalog";
import {
  getItemQuantity,
  getItemQuantityBounds,
  getNonHubSensorTotal,
  getProductTotalQuantity,
} from "@features/bundle-builder/domain/reducer";
import { useI18n } from "@lib/i18n/I18nProvider";
import { Button } from "@ui/Button/Button";
import { Collapsible } from "@ui/Collapsible/Collapsible";
import { Eyebrow } from "@ui/Eyebrow/Eyebrow";
import { STEP_COPY_KEYS, STEP_ICON_MAP } from "./StepAccordion.constants";
import styles from "./StepAccordion.module.css";
import type { StepAccordionProps } from "./StepAccordion.types";

export function StepAccordion({
  catalog,
  state,
  summary,
  onToggleStep,
  onSelectStep,
  onSelectVariant,
  onIncrementItem,
  onDecrementItem,
  onSelectPlan,
  onLearnMoreProduct,
  onLearnMorePlan,
}: StepAccordionProps) {
  const { t } = useI18n();
  const baseId = useId();
  const isHubLockedBySensors =
    getNonHubSensorTotal(catalog, state.quantities) > 0;
  const { getStepSectionRef, requestScrollToStep } = useStepScrollSnap({
    steps: catalog.steps,
    openStepId: state.openStepId,
  });

  const handleStepHeaderClick = (stepId: StepId) => {
    if (state.openStepId !== stepId) {
      requestScrollToStep(stepId);
    }
    onToggleStep(stepId);
  };

  const handleNextStepClick = (nextStepId: StepId) => {
    requestScrollToStep(nextStepId);
    onSelectStep(nextStepId);
  };

  return (
    <div className={styles.accordion}>
      {catalog.steps.map((step) => {
        const isOpen = state.openStepId === step.id;
        const StepIcon = STEP_ICON_MAP[step.id];
        const selectedCount = summary.stepSelectionCounts[step.id];
        const headerId = `${baseId}-${step.id}-header`;
        const panelId = `${baseId}-${step.id}-panel`;
        const nextStepId = step.nextStepId;
        const stepCopyKeys = STEP_COPY_KEYS[step.id];

        const stepBoxClassName = isOpen
          ? `${styles.stepBox} ${styles.stepBoxOpen}`
          : styles.stepBox;

        return (
          <section
            key={step.id}
            ref={getStepSectionRef(step.id)}
            className={styles.stepSection}
          >
            <div className={stepBoxClassName}>
              <Eyebrow className={styles.stepEyebrow}>{t(stepCopyKeys.label)}</Eyebrow>

              <button
                id={headerId}
                type="button"
                className={styles.stepHeaderButton}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleStepHeaderClick(step.id)}
              >
                <span className={styles.stepHeaderLeft}>
                  <StepIcon className={styles.stepIcon} width={26} height={26} />
                  <span className={styles.stepTitle}>{t(stepCopyKeys.title)}</span>
                </span>

                <span className={styles.stepHeaderRight}>
                  <span
                    className={
                      isOpen
                        ? styles.selectedCountOpen
                        : styles.selectedCountCollapsed
                    }
                  >
                    {t("bundleBuilder.step.selectedCount", { count: selectedCount })}
                  </span>
                  <ChevronIcon
                    direction={isOpen ? "up" : "down"}
                    className={styles.chevron}
                    width={10}
                    height={7}
                  />
                </span>
              </button>

              <Collapsible id={panelId} labelledBy={headerId} isOpen={isOpen}>
                <div className={styles.panelContent}>
                  <div className={styles.cardsGrid}>
                    {step.id === "plan"
                      ? catalog.plans.map((plan) => (
                          <div
                            key={plan.id}
                            className={`${styles.cardSlot} ${styles.cardSlotPlan}`}
                          >
                            <PlanCard
                              plan={plan}
                              isSelected={state.selectedPlanId === plan.id}
                              onSelect={onSelectPlan}
                              onLearnMore={onLearnMorePlan}
                            />
                          </div>
                        ))
                      : getProductsForStep(catalog, step.id).map((product) => {
                          const activeVariantId =
                            product.variants.length === 0
                              ? DEFAULT_VARIANT_ID
                              : (state.activeVariantByProduct[product.id] ??
                                getDefaultVariantId(product));
                          const activeQuantity = getItemQuantity(
                            state,
                            product.id,
                            activeVariantId
                          );
                          const totalProductQuantity = getProductTotalQuantity(
                            state,
                            product
                          );
                          const bounds = getItemQuantityBounds(
                            catalog,
                            state.quantities,
                            product
                          );

                          return (
                            <div key={product.id} className={styles.cardSlot}>
                              <ProductCard
                                product={product}
                                activeVariantId={activeVariantId}
                                activeQuantity={activeQuantity}
                                totalProductQuantity={totalProductQuantity}
                                minQuantity={bounds.min}
                                maxQuantity={bounds.max}
                                isHubLockedBySensors={isHubLockedBySensors}
                                onSelectVariant={onSelectVariant}
                                onIncrement={onIncrementItem}
                                onDecrement={onDecrementItem}
                                onLearnMore={onLearnMoreProduct}
                              />
                            </div>
                          );
                        })}
                  </div>

                  {stepCopyKeys.nextLabel && nextStepId ? (
                    <div className={styles.nextButtonRow}>
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => handleNextStepClick(nextStepId)}
                      >
                        {t(stepCopyKeys.nextLabel)}
                      </Button>
                    </div>
                  ) : null}
                </div>
              </Collapsible>
            </div>
          </section>
        );
      })}
    </div>
  );
}
