import type { HardwareCategory } from "@features/bundle-builder/types/bundle";
import type { TranslationKey } from "@lib/i18n/I18n.config";

export const CATEGORY_LABEL_KEYS: Record<HardwareCategory, TranslationKey> = {
  cameras: "bundleBuilder.categories.cameras",
  sensors: "bundleBuilder.categories.sensors",
  accessories: "bundleBuilder.categories.accessories",
};
