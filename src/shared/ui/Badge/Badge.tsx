import styles from "./Badge.module.css";
import type {
  BadgeProps,
  BadgeShape,
  BadgeSize,
  BadgeTone,
} from "./Badge.types";

const TONE_CLASS: Record<BadgeTone, string> = {
  brand: styles.brand,
  teal: styles.teal,
  neutral: styles.neutral,
};

const SIZE_CLASS: Record<BadgeSize, string> = {
  sm: styles.sm,
  md: styles.md,
};

const SHAPE_CLASS: Record<BadgeShape, string> = {
  pill: styles.pill,
  rounded: styles.rounded,
};

export function Badge({
  tone = "brand",
  size = "sm",
  shape = "pill",
  className,
  children,
  ...rest
}: BadgeProps) {
  const classes = [
    styles.badge,
    TONE_CLASS[tone],
    SIZE_CLASS[size],
    SHAPE_CLASS[shape],
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
