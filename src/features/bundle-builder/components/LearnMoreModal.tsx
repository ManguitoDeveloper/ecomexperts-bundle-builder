"use client";

import { useState } from "react";
import Image from "next/image";
import { formatCents, toCents } from "@features/bundle-builder/domain/pricing";
import { useI18n } from "@lib/i18n/I18nProvider";
import { Badge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { Eyebrow } from "@ui/Eyebrow/Eyebrow";
import { Modal } from "@ui/Modal/Modal";
import { PriceTag } from "@ui/PriceTag/PriceTag";
import { PRODUCT_EYEBROW_KEYS } from "./LearnMoreModal.constants";
import styles from "./LearnMoreModal.module.css";
import type { LearnMoreModalProps, LearnMoreTarget } from "./LearnMoreModal.types";

export function LearnMoreModal({ target, onClose }: LearnMoreModalProps) {
  const { t } = useI18n();
  const [cachedTarget, setCachedTarget] = useState<LearnMoreTarget | null>(target);

  if (target !== null && target !== cachedTarget) {
    setCachedTarget(target);
  }

  const displayTarget = target ?? cachedTarget;
  if (!displayTarget) {
    return null;
  }

  const isProduct = displayTarget.kind === "product";
  const item = isProduct ? displayTarget.product : displayTarget.plan;
  const imageSrc = isProduct ? displayTarget.imageSrc : displayTarget.plan.imageSrc;
  const eyebrow = isProduct
    ? t(PRODUCT_EYEBROW_KEYS[displayTarget.product.stepId])
    : t("bundleBuilder.learnMore.eyebrow.plan");
  const suffix = isProduct ? "" : `/${t("common.billing.mo")}`;
  const isFree = isProduct
    ? Boolean(displayTarget.product.isFree) || displayTarget.product.unitPrice === 0
    : false;
  const hasCompareAt =
    item.compareAtPrice !== undefined &&
    toCents(item.compareAtPrice) > toCents(item.unitPrice);
  const variants = isProduct ? displayTarget.product.variants : [];

  return (
    <Modal isOpen={target !== null} onClose={onClose} title={item.name} maxWidth="sm">
      <div className={styles.heroCard}>
        <div className={styles.imageBox}>
          <Image
            src={imageSrc}
            alt={item.name}
            width={88}
            height={88}
            unoptimized
            className={styles.image}
          />
        </div>

        <div className={styles.meta}>
          <div className={styles.eyebrowRow}>
            <Eyebrow as="span">{eyebrow}</Eyebrow>
            {item.badge ? (
              <Badge tone="brand" size="sm">
                {item.badge}
              </Badge>
            ) : null}
          </div>

          <PriceTag
            activeLabel={
              isFree
                ? t("common.pricing.free")
                : `${formatCents(toCents(item.unitPrice))}${suffix}`
            }
            compareAtLabel={
              hasCompareAt && item.compareAtPrice !== undefined
                ? `${formatCents(toCents(item.compareAtPrice))}${suffix}`
                : undefined
            }
            isFree={isFree}
            tone="modal"
            layout="inline"
            size="lg"
            align="left"
          />

          {variants.length > 0 ? (
            <div className={styles.finishesBlock}>
              <span className={styles.finishesLabel}>
                {t("bundleBuilder.learnMore.availableFinishes")}
              </span>
              <ul className={styles.finishesList}>
                {variants.map((variant) => (
                  <li key={variant.id} className={styles.finishItem}>
                    <span
                      className={styles.finishDot}
                      style={{ backgroundColor: variant.swatchHex }}
                      aria-hidden="true"
                    />
                    <span className={styles.finishName}>{variant.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <p className={styles.summary}>{item.learnMore.summary}</p>

      <Eyebrow as="h3" className={styles.highlightsHeading}>
        {t("bundleBuilder.learnMore.keyHighlights")}
      </Eyebrow>
      <ul className={styles.highlightsList}>
        {item.learnMore.highlights.map((highlight) => (
          <li key={highlight} className={styles.highlightItem}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className={styles.checkIcon}
            >
              <circle cx="9" cy="9" r="9" fill="#0AA288" />
              <path
                d="M5.5 9.2L7.8 11.5L12.7 6.6"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{highlight}</span>
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        <Button
          variant="primary"
          size="md"
          className={styles.closeAction}
          onClick={onClose}
        >
          {t("common.actions.close")}
        </Button>
      </div>
    </Modal>
  );
}
