"use client";

import Image from "next/image";
import { CamUnlimitedShieldIcon } from "@features/bundle-builder/components/icons/CamUnlimitedShieldIcon";
import { FastShippingIcon } from "@features/bundle-builder/components/icons/FastShippingIcon";
import { SatisfactionGuaranteeBadge } from "@features/bundle-builder/components/icons/SatisfactionGuaranteeBadge";
import { CATEGORY_LABEL_KEYS } from "@features/bundle-builder/constants/bundle";
import { formatCents } from "@features/bundle-builder/domain/pricing";
import { useI18n } from "@lib/i18n/I18nProvider";
import { Badge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { Eyebrow } from "@ui/Eyebrow/Eyebrow";
import { LinkButton } from "@ui/LinkButton/LinkButton";
import { PriceTag } from "@ui/PriceTag/PriceTag";
import { QuantityStepper } from "@ui/QuantityStepper/QuantityStepper";
import { Thumbnail } from "@ui/Thumbnail/Thumbnail";
import styles from "./ReviewPanel.module.css";
import type { ReviewPanelProps } from "./ReviewPanel.types";

export function ReviewPanel({
  summary,
  onIncrementItem,
  onDecrementItem,
  onCheckout,
  onSaveForLater,
  onResetToDefault,
  onRestoreStarterBundle,
  saveStatusMessage,
  showResetAction,
}: ReviewPanelProps) {
  const { t } = useI18n();
  const billingPeriodLabel = t("common.billing.mo");
  const freeLabel = t("common.pricing.free");

  return (
    <aside className={styles.panel} aria-label={t("bundleBuilder.review.panelAriaLabel")}>
      <div className={styles.reviewBody}>
        <div className={styles.itemsColumn}>
          <Eyebrow>{t("bundleBuilder.review.eyebrow")}</Eyebrow>
          <h2 className={styles.heading}>{t("bundleBuilder.review.heading")}</h2>
          <p className={styles.subtitle}>{t("bundleBuilder.review.subtitle")}</p>

          {!summary.hasSelectedItems ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyText}>
                {t("bundleBuilder.review.emptyText")}
              </p>
              <Button
                variant="outline"
                size="sm"
                className={styles.restoreButton}
                onClick={onRestoreStarterBundle}
              >
                {t("bundleBuilder.actions.restoreStarterBundle")}
              </Button>
            </div>
          ) : (
            <>
              {summary.hardwareGroups.map((group) => (
                <div key={group.category} className={styles.group}>
                  <Eyebrow as="h3" size="sm" className={styles.groupLabel}>
                    {t(CATEGORY_LABEL_KEYS[group.category])}
                  </Eyebrow>
                  <div className={styles.lineList}>
                    {group.items.map((item) => (
                      <div key={item.key} className={styles.lineRow}>
                        <Thumbnail src={item.imageSrc} alt="" size="md" />

                        <span className={styles.itemName}>
                          {item.displayName}
                        </span>

                        <QuantityStepper
                          size="compact"
                          quantity={item.quantity}
                          min={item.minQuantity}
                          max={item.maxQuantity}
                          disableDecrement={!item.canDecrement}
                          disableIncrement={!item.canIncrement}
                          itemLabel={item.displayName}
                          onIncrement={() =>
                            onIncrementItem(item.productId, item.variantId)
                          }
                          onDecrement={() =>
                            onDecrementItem(item.productId, item.variantId)
                          }
                        />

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
                          tone="review"
                          layout="stack"
                          size="sm"
                          align="right"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {summary.planItem ? (
                <div className={styles.group}>
                  <Eyebrow as="h3" size="sm" className={styles.groupLabel}>
                    {t("bundleBuilder.categories.plan")}
                  </Eyebrow>
                  <div className={styles.planRow}>
                    <div className={styles.planIdentity}>
                      {summary.planItem.planId === "cam-unlimited" ? (
                        <>
                          <CamUnlimitedShieldIcon
                            className={styles.planIcon}
                            width={20}
                            height={22}
                          />
                          <span className={styles.planName}>
                            Cam{" "}
                            <span className={styles.planBrandWord}>
                              Unlimited
                            </span>
                          </span>
                        </>
                      ) : (
                        <>
                          <Image
                            src={summary.planItem.imageSrc}
                            alt=""
                            width={22}
                            height={22}
                            unoptimized
                            className={styles.planThumb}
                          />
                          <span className={styles.planName}>
                            {summary.planItem.displayName}
                          </span>
                        </>
                      )}
                    </div>

                    <PriceTag
                      activeLabel={`${formatCents(summary.planItem.unitActiveCents)}/${billingPeriodLabel}`}
                      compareAtLabel={
                        summary.planItem.hasCompareAt
                          ? `${formatCents(summary.planItem.unitCompareCents)}/${billingPeriodLabel}`
                          : undefined
                      }
                      tone="review"
                      layout="stack"
                      size="sm"
                      align="right"
                    />
                  </div>
                </div>
              ) : null}

              {summary.shipping.visible ? (
                <>
                  <hr className={styles.divider} />
                  <div className={styles.shippingRow}>
                    <div className={styles.shippingIdentity}>
                      <Thumbnail size="md">
                        <FastShippingIcon width={26} height={20} />
                      </Thumbnail>
                      <span className={styles.shippingLabel}>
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
                      compareAtLabel={formatCents(summary.shipping.compareCents)}
                      isFree={summary.shipping.isFree}
                      tone="review"
                      layout="stack"
                      size="sm"
                      align="right"
                    />
                  </div>
                </>
              ) : null}
            </>
          )}
        </div>

        <div className={styles.summaryColumn}>
          <hr className={`${styles.divider} ${styles.bottomDivider}`} />

          <div className={styles.summaryTop}>
            <SatisfactionGuaranteeBadge
              className={styles.guaranteeBadge}
              width={90}
              height={90}
            />

            <div className={styles.tabletGuaranteeCopy}>
              <h3 className={styles.guaranteeTitle}>
                {t("bundleBuilder.guarantee.title")}
              </h3>
              <p className={styles.guaranteeText}>
                {t("bundleBuilder.guarantee.description")}
              </p>
            </div>

            <div className={styles.totalsBlock}>
              {summary.financingMonthlyCents !== null ? (
                <Badge tone="brand" size="md" shape="rounded">
                  {t("bundleBuilder.pricing.financingMonthly", {
                    amount: formatCents(summary.financingMonthlyCents),
                  })}
                </Badge>
              ) : null}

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
          </div>

          {summary.hasSavings ? (
            <p className={styles.savingsCallout}>
              {t("bundleBuilder.pricing.savingsReview", {
                amount: formatCents(summary.savingsCents),
              })}
            </p>
          ) : null}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            className={styles.checkoutButton}
            disabled={!summary.hasSelectedItems}
            onClick={onCheckout}
          >
            {t("bundleBuilder.actions.checkout")}
          </Button>

          <div className={styles.actionsFooter}>
            <LinkButton variant="muted" italic onClick={onSaveForLater}>
              {t("bundleBuilder.actions.saveForLater")}
            </LinkButton>

            {saveStatusMessage ? (
              <p className={styles.saveFeedback} role="status">
                {saveStatusMessage}
              </p>
            ) : null}

            {showResetAction ? (
              <LinkButton variant="muted" italic onClick={onResetToDefault}>
                {t("bundleBuilder.actions.resetToDefault")}
              </LinkButton>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );
}
