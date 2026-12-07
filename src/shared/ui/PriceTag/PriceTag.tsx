import styles from "./PriceTag.module.css";
import type {
  PriceTagAlign,
  PriceTagLayout,
  PriceTagProps,
  PriceTagSize,
  PriceTagTone,
} from "./PriceTag.types";

const TONE_CLASS: Record<PriceTagTone, string> = {
  card: styles.toneCard,
  review: styles.toneReview,
  modal: styles.toneModal,
  total: styles.toneTotal,
};

const LAYOUT_CLASS: Record<PriceTagLayout, string> = {
  stack: styles.stack,
  inline: styles.inline,
};

const SIZE_CLASS: Record<PriceTagSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

const ALIGN_CLASS: Record<PriceTagAlign, string> = {
  left: styles.alignLeft,
  right: styles.alignRight,
};

export function PriceTag({
  activeLabel,
  compareAtLabel,
  isFree = false,
  tone = "card",
  layout = "stack",
  size = "md",
  align = "right",
  className,
}: PriceTagProps) {
  const rootClasses = [
    styles.priceTag,
    TONE_CLASS[tone],
    LAYOUT_CLASS[layout],
    SIZE_CLASS[size],
    ALIGN_CLASS[align],
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const activeClasses = isFree ? `${styles.active} ${styles.free}` : styles.active;

  return (
    <div className={rootClasses}>
      {compareAtLabel ? <span className={styles.compare}>{compareAtLabel}</span> : null}
      <span className={activeClasses}>{activeLabel}</span>
    </div>
  );
}
