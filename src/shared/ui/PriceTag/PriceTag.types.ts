export type PriceTagTone = "card" | "review" | "modal" | "total";
export type PriceTagLayout = "stack" | "inline";
export type PriceTagSize = "sm" | "md" | "lg";
export type PriceTagAlign = "left" | "right";

export interface PriceTagProps {
  activeLabel: string;
  compareAtLabel?: string;
  isFree?: boolean;
  tone?: PriceTagTone;
  layout?: PriceTagLayout;
  size?: PriceTagSize;
  align?: PriceTagAlign;
  className?: string;
}
