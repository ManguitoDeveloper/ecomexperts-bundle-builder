import type { HTMLAttributes } from "react";

export type BadgeTone = "brand" | "teal" | "neutral";
export type BadgeSize = "sm" | "md";
export type BadgeShape = "pill" | "rounded";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
  shape?: BadgeShape;
}
