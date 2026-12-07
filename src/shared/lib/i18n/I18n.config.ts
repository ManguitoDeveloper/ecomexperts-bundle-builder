import enBundleBuilder from "@lib/i18n/translations/en/bundleBuilder.json";
import enCommon from "@lib/i18n/translations/en/common.json";
import {
  DEFAULT_LANGUAGE,
  NAMESPACES,
  type Namespace,
  type SupportedLanguage,
} from "./I18n.constants";

type Join<K, P> = K extends string
  ? P extends string
    ? `${K}.${P}`
    : never
  : never;

type NestedKeys<T> = T extends Record<string, unknown>
  ? {
      [K in keyof T & string]: T[K] extends Record<string, unknown>
        ? Join<K, NestedKeys<T[K]>>
        : K;
    }[keyof T & string]
  : never;

const EN_RESOURCES = {
  [NAMESPACES.COMMON]: enCommon,
  [NAMESPACES.BUNDLE_BUILDER]: enBundleBuilder,
} as const;

export type TranslationResources = typeof EN_RESOURCES;

export type TranslationKey = NestedKeys<TranslationResources>;

export type TranslationParams = Record<string, string | number>;

export const RESOURCES: Record<
  SupportedLanguage,
  Record<Namespace, Record<string, unknown>>
> = {
  en: EN_RESOURCES,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getNamespaceRoot(
  languageResources: Record<Namespace, Record<string, unknown>>,
  namespace: string
): Record<string, unknown> | null {
  if (namespace === NAMESPACES.COMMON) {
    return languageResources[NAMESPACES.COMMON];
  }
  if (namespace === NAMESPACES.BUNDLE_BUILDER) {
    return languageResources[NAMESPACES.BUNDLE_BUILDER];
  }
  return null;
}

function resolveKey(
  languageResources: Record<Namespace, Record<string, unknown>>,
  key: string
): string | null {
  const dotIndex = key.indexOf(".");
  if (dotIndex <= 0) {
    return null;
  }

  const namespace = key.slice(0, dotIndex);
  const root = getNamespaceRoot(languageResources, namespace);
  if (!root) {
    return null;
  }

  const segments = key.slice(dotIndex + 1).split(".");
  let current: unknown = root;
  for (const segment of segments) {
    if (!isRecord(current) || !Object.prototype.hasOwnProperty.call(current, segment)) {
      return null;
    }
    current = current[segment];
  }

  return typeof current === "string" ? current : null;
}

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{\{(\w+)\}\}/g, (match, token: string) => {
    if (Object.prototype.hasOwnProperty.call(params, token)) {
      return String(params[token]);
    }
    return match;
  });
}

export function translate(
  language: SupportedLanguage,
  key: TranslationKey,
  params?: TranslationParams
): string {
  const template =
    resolveKey(RESOURCES[language], key) ??
    resolveKey(RESOURCES[DEFAULT_LANGUAGE], key) ??
    key;
  return interpolate(template, params);
}
