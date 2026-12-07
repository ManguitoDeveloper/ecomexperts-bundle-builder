import styles from "./LinkButton.module.css";
import type { LinkButtonProps, LinkButtonVariant } from "./LinkButton.types";

const VARIANT_CLASS: Record<LinkButtonVariant, string> = {
  inline: styles.inline,
  muted: styles.muted,
};

export function LinkButton({
  variant = "inline",
  italic = false,
  type = "button",
  className,
  children,
  ...rest
}: LinkButtonProps) {
  const classes = [
    styles.linkButton,
    VARIANT_CLASS[variant],
    italic ? styles.italic : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
