import { z } from "zod";
import type { BundleCatalog } from "@features/bundle-builder/types/bundle";

const NonEmptyStringSchema = z.string().min(1);

const SafeImagePathSchema = NonEmptyStringSchema.refine(
  (value) => value.startsWith("/images/") && !value.startsWith("//")
);

const NonNegativeNumberSchema = z.number().finite().nonnegative();
const NonNegativeIntSchema = z.number().int().nonnegative();
const PositiveIntSchema = z.number().int().min(1);

export const StepIdSchema = z.enum(["cameras", "plan", "sensors", "accessories"]);

export const HardwareCategorySchema = z.enum([
  "cameras",
  "sensors",
  "accessories",
]);

export const ProductLearnMoreSchema = z.object({
  summary: NonEmptyStringSchema,
  highlights: z.array(NonEmptyStringSchema),
});

export const ProductVariantSchema = z.object({
  id: NonEmptyStringSchema,
  label: NonEmptyStringSchema,
  swatchHex: NonEmptyStringSchema,
  imageSrc: SafeImagePathSchema,
  initialQuantity: NonNegativeIntSchema,
});

export const BundleProductSchema = z.object({
  id: NonEmptyStringSchema,
  stepId: HardwareCategorySchema,
  name: NonEmptyStringSchema,
  description: NonEmptyStringSchema,
  badge: NonEmptyStringSchema.optional(),
  unitPrice: NonNegativeNumberSchema,
  compareAtPrice: NonNegativeNumberSchema.optional(),
  imageSrc: SafeImagePathSchema,
  variants: z.array(ProductVariantSchema),
  initialQuantity: NonNegativeIntSchema,
  maxQuantity: NonNegativeIntSchema.optional(),
  isFree: z.boolean().optional(),
  isRequiredHub: z.boolean().optional(),
  learnMore: ProductLearnMoreSchema,
});

export const BundlePlanSchema = z.object({
  id: NonEmptyStringSchema,
  name: NonEmptyStringSchema,
  description: NonEmptyStringSchema,
  badge: NonEmptyStringSchema.optional(),
  unitPrice: NonNegativeNumberSchema,
  compareAtPrice: NonNegativeNumberSchema.optional(),
  billingPeriod: z.literal("mo"),
  isNoPlan: z.boolean().optional(),
  imageSrc: SafeImagePathSchema,
  learnMore: ProductLearnMoreSchema,
});

export const BundleStepSchema = z.object({
  id: StepIdSchema,
  stepLabel: NonEmptyStringSchema,
  title: NonEmptyStringSchema,
  nextLabel: NonEmptyStringSchema.nullable(),
  nextStepId: StepIdSchema.nullable(),
});

export const ShippingConfigSchema = z.object({
  label: NonEmptyStringSchema,
  compareAtPrice: NonNegativeNumberSchema,
  activePrice: NonNegativeNumberSchema,
  isFree: z.boolean(),
});

export const BundleCatalogSchema = z
  .object({
    steps: z.array(BundleStepSchema),
    products: z.array(BundleProductSchema),
    plans: z.array(BundlePlanSchema),
    shipping: ShippingConfigSchema,
    initialOpenStepId: StepIdSchema,
    initialPlanId: NonEmptyStringSchema,
    defaultMaxQuantity: PositiveIntSchema,
    financingMonths: PositiveIntSchema,
  })
  .refine(
    (catalog) => catalog.plans.some((plan) => plan.id === catalog.initialPlanId),
    { path: ["initialPlanId"] }
  )
  .refine(
    (catalog) =>
      catalog.steps.some((step) => step.id === catalog.initialOpenStepId),
    { path: ["initialOpenStepId"] }
  )
  .transform((catalog): BundleCatalog => ({
    ...catalog,
    products: catalog.products.map((product) => ({
      ...product,
      maxQuantity: product.maxQuantity ?? catalog.defaultMaxQuantity,
    })),
  }));
