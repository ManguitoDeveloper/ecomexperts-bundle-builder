import styles from "./Collapsible.module.css";
import type { CollapsibleProps } from "./Collapsible.types";

export function Collapsible({
  id,
  labelledBy,
  isOpen,
  children,
  className,
}: CollapsibleProps) {
  const wrapperClassName = [
    styles.wrapper,
    isOpen ? styles.wrapperOpen : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={wrapperClassName}
    >
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
