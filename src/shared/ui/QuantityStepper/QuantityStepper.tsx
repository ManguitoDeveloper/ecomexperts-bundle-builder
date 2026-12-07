"use client";

import { useI18n } from "@lib/i18n/I18nProvider";
import styles from "./QuantityStepper.module.css";
import type { QuantityStepperProps } from "./QuantityStepper.types";

export function QuantityStepper({
  quantity,
  itemLabel,
  onIncrement,
  onDecrement,
  size = "card",
  min = 0,
  max,
  disableDecrement = false,
  disableIncrement = false,
}: QuantityStepperProps) {
  const { t } = useI18n();
  const isDecrementDisabled = disableDecrement || quantity <= min;
  const isIncrementDisabled =
    disableIncrement || (max !== undefined && quantity >= max);

  const rootClassName = `${styles.stepper} ${size === "compact" ? styles.compact : styles.card}`;

  return (
    <div className={rootClassName}>
      <button
        type="button"
        className={styles.stepButton}
        onClick={onDecrement}
        disabled={isDecrementDisabled}
        aria-label={t("common.quantityStepper.decrease", { label: itemLabel })}
      >
        −
      </button>
      <span
        className={styles.count}
        aria-label={t("common.quantityStepper.quantityLabel", {
          label: itemLabel,
          count: quantity,
        })}
      >
        {quantity}
      </span>
      <button
        type="button"
        className={styles.stepButton}
        onClick={onIncrement}
        disabled={isIncrementDisabled}
        aria-label={t("common.quantityStepper.increase", { label: itemLabel })}
      >
        +
      </button>
    </div>
  );
}
