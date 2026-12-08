"use client";

import Image from "next/image";
import { formatCents, toCents } from "@features/bundle-builder/domain/pricing";
import cardStyles from "@features/bundle-builder/styles/BundleCard.module.css";
import { useI18n } from "@lib/i18n/I18nProvider";
import { Badge } from "@ui/Badge/Badge";
import { LinkButton } from "@ui/LinkButton/LinkButton";
import { PriceTag } from "@ui/PriceTag/PriceTag";
import styles from "./PlanCard.module.css";
import type { PlanCardProps } from "./PlanCard.types";

export function PlanCard({
  plan,
  isSelected,
  onSelect,
  onLearnMore,
}: PlanCardProps) {
  const { t } = useI18n();
  const billingPeriodLabel = t("common.billing.mo");
  const hasCompareAt =
    plan.compareAtPrice !== undefined &&
    toCents(plan.compareAtPrice) > toCents(plan.unitPrice);

  const cardClassName = isSelected
    ? `${cardStyles.card} ${cardStyles.cardSelected} ${styles.planCard}`
    : `${cardStyles.card} ${styles.planCard}`;

  const imageColumnClassName = plan.badge
    ? `${cardStyles.imageColumn} ${cardStyles.imageColumnWithBadge} ${styles.planImageColumn}`
    : `${cardStyles.imageColumn} ${styles.planImageColumn}`;

  const selectButtonClassName = isSelected
    ? `${styles.selectButton} ${styles.selectButtonActive}`
    : styles.selectButton;

  const radioDotClassName = isSelected
    ? `${styles.radioDot} ${styles.radioDotSelected}`
    : styles.radioDot;

  return (
    <article
      className={cardClassName}
      onClick={() => onSelect(plan.id)}
    >
      {plan.badge ? (
        <Badge tone="brand" size="sm" className={cardStyles.badge}>
          {plan.badge}
        </Badge>
      ) : null}

      <div className={imageColumnClassName}>
        <Image
          src={plan.imageSrc}
          alt={plan.name}
          width={76}
          height={76}
          unoptimized
          className={cardStyles.image}
        />
      </div>

      <div className={cardStyles.body}>
        <h3 className={cardStyles.title}>{plan.name}</h3>
        <p className={cardStyles.description}>
          {plan.description}{" "}
          <LinkButton
            variant="inline"
            onClick={(event) => {
              event.stopPropagation();
              onLearnMore(plan);
            }}
          >
            {t("bundleBuilder.actions.learnMore")}
          </LinkButton>
        </p>

        <div className={cardStyles.footer}>
          <button
            type="button"
            className={selectButtonClassName}
            aria-pressed={isSelected}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(plan.id);
            }}
          >
            <span className={radioDotClassName} aria-hidden="true" />
            <span>
              {isSelected
                ? t("bundleBuilder.actions.selected")
                : t("bundleBuilder.actions.select")}
            </span>
          </button>

          <PriceTag
            activeLabel={
              plan.isNoPlan
                ? `${formatCents(0)}/${billingPeriodLabel}`
                : `${formatCents(toCents(plan.unitPrice))}/${billingPeriodLabel}`
            }
            compareAtLabel={
              hasCompareAt && plan.compareAtPrice !== undefined
                ? `${formatCents(toCents(plan.compareAtPrice))}/${billingPeriodLabel}`
                : undefined
            }
            tone="card"
            layout="stack"
            size="md"
            align="right"
            className={cardStyles.priceStack}
          />
        </div>
      </div>
    </article>
  );
}
