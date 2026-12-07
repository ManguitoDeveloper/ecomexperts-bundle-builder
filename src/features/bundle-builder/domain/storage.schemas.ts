import { z } from "zod";
import { StepIdSchema } from "./catalog.schemas";

export const BUNDLE_STORAGE_KEY = "wyze-bundle-builder-v1";
export const BUNDLE_STORAGE_VERSION = 1;

const UNSAFE_RECORD_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isSafeRecordKey(key: string): boolean {
  return !UNSAFE_RECORD_KEYS.has(key);
}

const UnknownRecordSchema = z.record(z.string(), z.unknown());

const SafeQuantitiesSchema = UnknownRecordSchema.transform((record) => {
  const result: Record<string, number> = {};
  for (const key of Object.keys(record)) {
    if (!isSafeRecordKey(key)) {
      continue;
    }
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      result[key] = value;
    }
  }
  return result;
});

const SafeVariantsSchema = z.unknown().transform((raw) => {
  const parsed = UnknownRecordSchema.safeParse(raw);
  if (!parsed.success) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const key of Object.keys(parsed.data)) {
    if (!isSafeRecordKey(key)) {
      continue;
    }
    const value = parsed.data[key];
    if (typeof value === "string") {
      result[key] = value;
    }
  }
  return result;
});

export const StoredBundleStateSchema = z.object({
  version: z.literal(BUNDLE_STORAGE_VERSION),
  quantities: SafeQuantitiesSchema,
  activeVariantByProduct: SafeVariantsSchema,
  selectedPlanId: z.string().optional().catch(undefined),
  openStepId: StepIdSchema.nullable().optional().catch(undefined),
});
