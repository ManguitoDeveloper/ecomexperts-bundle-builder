import type { ButtonHTMLAttributes } from "react";

export type LinkButtonVariant = "inline" | "muted";

export interface LinkButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LinkButtonVariant;
  italic?: boolean;
}
