"use client";

import Image from "next/image";
import { CamUnlimitedShieldIcon } from "@features/bundle-builder/components/icons/CamUnlimitedShieldIcon";
import { FastShippingIcon } from "@features/bundle-builder/components/icons/FastShippingIcon";
import { CATEGORY_LABEL_KEYS } from "@features/bundle-builder/constants/bundle";
import { formatCents } from "@features/bundle-builder/domain/pricing";
import { useI18n } from "@lib/i18n/I18nProvider";
import { Badge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { Eyebrow } from "@ui/Eyebrow/Eyebrow";
import { Modal } from "@ui/Modal/Modal";
import { PriceTag } from "@ui/PriceTag/PriceTag";
import { Thumbnail } from "@ui/Thumbnail/Thumbnail";
import styles from "./CheckoutModal.module.css";
import type { CheckoutModalProps } from "./CheckoutModal.types";

export function CheckoutModal({ isOpen, onClose, summary }: CheckoutModalProps) {
  const { t } = useI18n();
  const billingPeriodLabel = t("common.billing.mo");
  const freeLabel = t("common.pricing.free");

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("bundleBuilder.checkout.title")} maxWidth="md">
      <p className={styles.intro}>{t("bundleBuilder.checkout.intro")}</p>

      {!summary.hasSelectedItems ? (
        <div className={styles.emptyReceipt}>
          <p className={styles.emptyText}>
            {t("bundleBuilder.checkout.emptyText")}
          </p>
        </div>
      ) : (
        <div className={styles.receiptCard}>
          {summary.hardwareGroups.map((group) => (
            <section key={group.category} className={styles.receiptGroup}>
              <Eyebrow as="h3" size="sm" className={styles.sectionLabel}>
                {t(CATEGORY_LABEL_KEYS[group.category])}
              </Eyebrow>
              <div className={styles.rows}>
                {group.items.map((item) => (
                  <div key={item.key} className={styles.row}>
                    <div className={styles.rowLeft}>
                      <Thumbnail src={item.imageSrc} alt="" size="sm" />
                      <div className={styles.titleCluster}>
                        <span className={styles.rowTitle}>{item.displayName}</span>
                        <Badge tone="neutral" size="sm">
                          ×{item.quantity}
                        </Badge>
                      </div>
                    </div>
                    <PriceTag
                      activeLabel={
                        item.isFree ? freeLabel : formatCents(item.lineActiveCents)
                      }
                      compareAtLabel={
                        item.hasCompareAt
                          ? formatCents(item.lineCompareCents)
                          : undefined
                      }
                      isFree={item.isFree}
                      tone="modal"
                      layout="inline"
                      size="sm"
                      align="right"
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}

          {summary.planItem ? (
            <section className={styles.receiptGroup}>
              <Eyebrow as="h3" size="sm" className={styles.sectionLabel}>
                {t("bundleBuilder.categories.plan")}
              </Eyebrow>
              <div className={styles.rows}>
                <div className={styles.row}>
                  <div className={styles.rowLeft}>
                    <div className={styles.thumbBox}>
                      {summary.planItem.planId === "cam-unlimited" ? (
                        <CamUnlimitedShieldIcon
                          className={styles.planIcon}
                          width={20}
                          height={22}
                        />
                      ) : (
                        <Image
                          src={summary.planItem.imageSrc}
                          alt=""
                          width={24}
                          height={24}
                          unoptimized
                          className={styles.planThumb}
                        />
                      )}
                    </div>
                    <span className={styles.rowTitle}>
                      {summary.planItem.displayName}
                    </span>
                  </div>
                  <PriceTag
                    activeLabel={`${formatCents(summary.planItem.unitActiveCents)}/${billingPeriodLabel}`}
                    compareAtLabel={
                      summary.planItem.hasCompareAt
                        ? `${formatCents(summary.planItem.unitCompareCents)}/${billingPeriodLabel}`
                        : undefined
                    }
                    tone="modal"
                    layout="inline"
                    size="sm"
                    align="right"
                  />
                </div>
              </div>
            </section>
          ) : null}

          {summary.shipping.visible ? (
            <section className={styles.receiptGroup}>
              <Eyebrow as="h3" size="sm" className={styles.sectionLabel}>
                {t("bundleBuilder.categories.shipping")}
              </Eyebrow>
              <div className={styles.rows}>
                <div className={styles.row}>
                  <div className={styles.rowLeft}>
                    <div className={styles.thumbBox}>
                      <FastShippingIcon width={22} height={17} />
                    </div>
                    <span className={styles.rowTitle}>
                      {summary.shipping.label === "Fast Shipping"
                        ? t("bundleBuilder.shipping.fastShipping")
                        : summary.shipping.label}
                    </span>
                  </div>
                  <PriceTag
                    activeLabel={
                      summary.shipping.isFree
                        ? freeLabel
                        : formatCents(summary.shipping.activeCents)
                    }
                    compareAtLabel={
                      summary.shipping.compareCents > summary.shipping.activeCents
                        ? formatCents(summary.shipping.compareCents)
                        : undefined
                    }
                    isFree={summary.shipping.isFree}
                    tone="modal"
                    layout="inline"
                    size="sm"
                    align="right"
                  />
                </div>
              </div>
            </section>
          ) : null}
        </div>
      )}

      <div className={styles.totalsSection}>
        <div className={styles.totalsRow}>
          <p className={styles.totalLabel}>{t("bundleBuilder.checkout.estimatedTotal")}</p>

          <PriceTag
            activeLabel={formatCents(summary.totalActiveCents)}
            compareAtLabel={
              summary.hasSavings
                ? formatCents(summary.totalCompareCents)
                : undefined
            }
            tone="total"
            layout="inline"
            size="lg"
            align="right"
          />
        </div>

        <div className={styles.reassuranceRow}>
          {summary.financingMonthlyCents !== null ? (
            <Badge tone="brand" size="md">
              {t("bundleBuilder.pricing.financingMonthly", {
                amount: formatCents(summary.financingMonthlyCents),
              })}
            </Badge>
          ) : null}
          <span className={styles.returnsNote}>{t("bundleBuilder.guarantee.title")}</span>
        </div>

        {summary.hasSavings ? (
          <div className={styles.savingsBanner}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
              className={styles.savingsIcon}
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
            <span>
              {t("bundleBuilder.pricing.savingsCheckout", {
                amount: formatCents(summary.savingsCents),
              })}
            </span>
          </div>
        ) : null}
      </div>

      <div className={styles.actions}>
        <Button
          variant="secondary"
          size="md"
          className={styles.actionButton}
          onClick={onClose}
        >
          {t("bundleBuilder.actions.continueEditing")}
        </Button>
        <Button
          variant="primary"
          size="md"
          className={styles.actionButton}
          onClick={onClose}
        >
          {t("common.actions.done")}
        </Button>
      </div>
    </Modal>
  );
}
