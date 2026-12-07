import styles from "./Eyebrow.module.css";
import type { EyebrowProps, EyebrowSize } from "./Eyebrow.types";

const SIZE_CLASS: Record<EyebrowSize, string> = {
  sm: styles.sm,
  md: styles.md,
};

export function Eyebrow({
  as: Component = "p",
  size = "md",
  className,
  children,
}: EyebrowProps) {
  const classes = [styles.eyebrow, SIZE_CLASS[size], className ?? ""]
    .filter(Boolean)
    .join(" ");

  return <Component className={classes}>{children}</Component>;
}
