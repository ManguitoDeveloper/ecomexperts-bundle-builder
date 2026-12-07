export type StepId = "cameras" | "plan" | "sensors" | "accessories";

export type HardwareCategory = "cameras" | "sensors" | "accessories";

export interface ProductVariant {
  id: string;
  label: string;
  swatchHex: string;
  imageSrc: string;
  initialQuantity: number;
}

export interface ProductLearnMore {
  summary: string;
  highlights: string[];
}

export interface BundleProduct {
  id: string;
  stepId: HardwareCategory;
  name: string;
  description: string;
  badge?: string;
  unitPrice: number;
  compareAtPrice?: number;
  imageSrc: string;
  variants: ProductVariant[];
  initialQuantity: number;
  maxQuantity: number;
  isFree?: boolean;
  isRequiredHub?: boolean;
  learnMore: ProductLearnMore;
}

export interface BundlePlan {
  id: string;
  name: string;
  description: string;
  badge?: string;
  unitPrice: number;
  compareAtPrice?: number;
  billingPeriod: "mo";
  isNoPlan?: boolean;
  imageSrc: string;
  learnMore: ProductLearnMore;
}

export interface BundleStep {
  id: StepId;
  stepLabel: string;
  title: string;
  nextLabel: string | null;
  nextStepId: StepId | null;
}

export interface BundleShipping {
  label: string;
  compareAtPrice: number;
  activePrice: number;
  isFree: boolean;
}

export interface BundleCatalog {
  steps: BundleStep[];
  products: BundleProduct[];
  plans: BundlePlan[];
  shipping: BundleShipping;
  initialOpenStepId: StepId;
  initialPlanId: string;
  defaultMaxQuantity: number;
  financingMonths: number;
}

export interface BundleState {
  quantities: Record<string, number>;
  activeVariantByProduct: Record<string, string>;
  selectedPlanId: string;
  openStepId: StepId | null;
}

export type BundleAction =
  | { type: "TOGGLE_STEP"; stepId: StepId }
  | { type: "SET_OPEN_STEP"; stepId: StepId | null }
  | { type: "SELECT_VARIANT"; productId: string; variantId: string }
  | { type: "SET_QUANTITY"; productId: string; variantId?: string; quantity: number }
  | { type: "INCREMENT_ITEM"; productId: string; variantId?: string }
  | { type: "DECREMENT_ITEM"; productId: string; variantId?: string }
  | { type: "SELECT_PLAN"; planId: string }
  | { type: "RESET_TO_DEFAULT" }
  | { type: "RESTORE_STATE"; state: BundleState };

export interface ReviewHardwareLineItem {
  kind: "hardware";
  key: string;
  productId: string;
  variantId: string;
  stepId: HardwareCategory;
  displayName: string;
  imageSrc: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  canDecrement: boolean;
  canIncrement: boolean;
  isFree: boolean;
  isRequiredHub: boolean;
  hasCompareAt: boolean;
  unitActiveCents: number;
  unitCompareCents: number;
  lineActiveCents: number;
  lineCompareCents: number;
}

export interface ReviewPlanLineItem {
  kind: "plan";
  planId: string;
  displayName: string;
  imageSrc: string;
  billingPeriod: "mo";
  hasCompareAt: boolean;
  unitActiveCents: number;
  unitCompareCents: number;
}

export interface ReviewHardwareGroup {
  category: HardwareCategory;
  label: string;
  items: ReviewHardwareLineItem[];
}

export interface BundleSummary {
  hardwareGroups: ReviewHardwareGroup[];
  planItem: ReviewPlanLineItem | null;
  shipping: {
    visible: boolean;
    label: string;
    compareCents: number;
    activeCents: number;
    isFree: boolean;
  };
  stepSelectionCounts: Record<StepId, number>;
  hardwareItemCount: number;
  hasSelectedItems: boolean;
  totalCompareCents: number;
  totalActiveCents: number;
  savingsCents: number;
  hasSavings: boolean;
  financingMonthlyCents: number | null;
}
