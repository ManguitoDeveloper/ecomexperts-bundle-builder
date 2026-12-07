"use client";

import Image from "next/image";
import { useI18n } from "@lib/i18n/I18nProvider";
import styles from "./ColorVariantSelector.module.css";
import type { ColorVariantSelectorProps } from "./ColorVariantSelector.types";

export function ColorVariantSelector({
  productName,
  variants,
  activeVariantId,
  onSelectVariant,
}: ColorVariantSelectorProps) {
  const { t } = useI18n();
  if (variants.length === 0) {
    return null;
  }

  return (
    <div
      className={styles.group}
      role="group"
      aria-label={t("bundleBuilder.product.colorOptionsAriaLabel", { productName })}
    >
      {variants.map((variant) => {
        const isActive = variant.id === activeVariantId;
        const chipClassName = isActive
          ? `${styles.chip} ${styles.chipActive}`
          : styles.chip;

        return (
          <button
            key={variant.id}
            type="button"
            className={chipClassName}
            aria-pressed={isActive}
            onClick={() => onSelectVariant(variant.id)}
          >
            <Image
              src={variant.imageSrc}
              alt=""
              width={22}
              height={22}
              unoptimized
              className={styles.thumb}
            />
            <span>{variant.label}</span>
          </button>
        );
      })}
    </div>
  );
}
