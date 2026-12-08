"use client";

import Image from "next/image";
import { ColorVariantSelector } from "@features/bundle-builder/components/ColorVariantSelector/ColorVariantSelector";
import { DEFAULT_VARIANT_ID } from "@features/bundle-builder/domain/catalog";
import { formatCents, toCents } from "@features/bundle-builder/domain/pricing";
import cardStyles from "@features/bundle-builder/styles/BundleCard.module.css";
import { useI18n } from "@lib/i18n/I18nProvider";
import { Badge } from "@ui/Badge/Badge";
import { LinkButton } from "@ui/LinkButton/LinkButton";
import { PriceTag } from "@ui/PriceTag/PriceTag";
import { QuantityStepper } from "@ui/QuantityStepper/QuantityStepper";
import styles from "./ProductCard.module.css";
import type { ProductCardProps } from "./ProductCard.types";

export function ProductCard({
  product,
  activeVariantId,
  activeQuantity,
  totalProductQuantity,
  minQuantity,
  maxQuantity,
  isHubLockedBySensors,
  onSelectVariant,
  onIncrement,
  onDecrement,
  onLearnMore,
}: ProductCardProps) {
  const { t } = useI18n();
  const activeVariant =
    product.variants.find((variant) => variant.id === activeVariantId) ??
    product.variants[0] ??
    null;

  const resolvedVariantId = activeVariant ? activeVariant.id : DEFAULT_VARIANT_ID;
  const activeImageSrc = activeVariant ? activeVariant.imageSrc : product.imageSrc;
  const isSelected = totalProductQuantity > 0;
  const isFree = Boolean(product.isFree) || product.unitPrice === 0;
  const hasCompareAt =
    product.compareAtPrice !== undefined &&
    toCents(product.compareAtPrice) > toCents(product.unitPrice);

  const stepperLabel = activeVariant
    ? `${product.name} (${activeVariant.label})`
    : product.name;

  const cardClassName = isSelected
    ? `${cardStyles.card} ${cardStyles.cardSelected}`
    : cardStyles.card;

  const imageColumnClassName = product.badge
    ? `${cardStyles.imageColumn} ${cardStyles.imageColumnWithBadge}`
    : cardStyles.imageColumn;

  return (
    <article className={cardClassName}>
      {product.badge ? (
        <Badge tone="brand" size="sm" className={cardStyles.badge}>
          {product.badge}
        </Badge>
      ) : null}

      <div className={imageColumnClassName}>
        <Image
          src={activeImageSrc}
          alt={stepperLabel}
          width={78}
          height={78}
          unoptimized
          className={cardStyles.image}
        />
      </div>

      <div className={cardStyles.body}>
        <h3 className={cardStyles.title}>{product.name}</h3>
        <p className={cardStyles.description}>
          {product.description}{" "}
          <LinkButton
            variant="inline"
            onClick={() => onLearnMore(product, activeImageSrc)}
          >
            {t("bundleBuilder.actions.learnMore")}
          </LinkButton>
        </p>

        <ColorVariantSelector
          productName={product.name}
          variants={product.variants}
          activeVariantId={resolvedVariantId}
          onSelectVariant={(variantId) => onSelectVariant(product.id, variantId)}
        />

        {product.isRequiredHub && isHubLockedBySensors ? (
          <p className={styles.helperNote}>
            {t("bundleBuilder.product.requiredHubHelper")}
          </p>
        ) : null}

        <div className={cardStyles.footer}>
          <QuantityStepper
            size="card"
            quantity={activeQuantity}
            min={minQuantity}
            max={maxQuantity}
            disableDecrement={activeQuantity <= minQuantity}
            disableIncrement={activeQuantity >= maxQuantity}
            itemLabel={stepperLabel}
            onIncrement={() => onIncrement(product.id, resolvedVariantId)}
            onDecrement={() => onDecrement(product.id, resolvedVariantId)}
          />

          <PriceTag
            activeLabel={
              isFree
                ? t("common.pricing.free")
                : formatCents(toCents(product.unitPrice))
            }
            compareAtLabel={
              hasCompareAt && product.compareAtPrice !== undefined
                ? formatCents(toCents(product.compareAtPrice))
                : undefined
            }
            isFree={isFree}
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
