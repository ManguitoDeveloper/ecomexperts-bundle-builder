export const SUPPORTED_LANGUAGES = {
  en: { name: "English", nativeName: "English" },
} as const;

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;

export const DEFAULT_LANGUAGE: SupportedLanguage = "en";

export const NAMESPACES = {
  COMMON: "common",
  BUNDLE_BUILDER: "bundleBuilder",
} as const;

export type Namespace = (typeof NAMESPACES)[keyof typeof NAMESPACES];

export const DEFAULT_NAMESPACE = NAMESPACES.COMMON;

export const LANGUAGE_STORAGE_KEY = "wyze_bundle_language";
