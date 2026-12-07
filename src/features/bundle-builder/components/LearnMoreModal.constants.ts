import type { HardwareCategory } from "@features/bundle-builder/types/bundle";
import type { TranslationKey } from "@lib/i18n/I18n.config";

export const PRODUCT_EYEBROW_KEYS: Record<HardwareCategory, TranslationKey> = {
  cameras: "bundleBuilder.learnMore.eyebrow.cameras",
  sensors: "bundleBuilder.learnMore.eyebrow.sensors",
  accessories: "bundleBuilder.learnMore.eyebrow.accessories",
};
