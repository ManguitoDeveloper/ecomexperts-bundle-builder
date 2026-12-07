import type { ReactNode } from "react";

export type EyebrowElement = "p" | "h3" | "h4" | "span";
export type EyebrowSize = "sm" | "md";

export interface EyebrowProps {
  as?: EyebrowElement;
  size?: EyebrowSize;
  children: ReactNode;
  className?: string;
}
