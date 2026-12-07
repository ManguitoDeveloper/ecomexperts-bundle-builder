import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from "./I18n.constants";

export function isSupportedLanguage(value: string): value is SupportedLanguage {
  return Object.prototype.hasOwnProperty.call(SUPPORTED_LANGUAGES, value);
}

export function getSupportedLanguages(): SupportedLanguage[] {
  return Object.keys(SUPPORTED_LANGUAGES).filter(isSupportedLanguage);
}

export function getStoredLanguage(): SupportedLanguage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw !== null && isSupportedLanguage(raw)) {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredLanguage(language: SupportedLanguage): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    return true;
  } catch {
    return false;
  }
}

export function clearStoredLanguage(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(LANGUAGE_STORAGE_KEY);
  } catch {
    return;
  }
}

export function getBrowserLanguage(): SupportedLanguage {
  if (typeof navigator === "undefined") {
    return DEFAULT_LANGUAGE;
  }

  const candidates = Array.isArray(navigator.languages)
    ? [...navigator.languages, navigator.language]
    : [navigator.language];

  for (const tag of candidates) {
    if (typeof tag !== "string") {
      continue;
    }
    const normalized = tag.trim().toLowerCase();
    if (!normalized) {
      continue;
    }
    if (isSupportedLanguage(normalized)) {
      return normalized;
    }
    const primary = normalized.split("-")[0];
    if (primary && isSupportedLanguage(primary)) {
      return primary;
    }
  }

  return DEFAULT_LANGUAGE;
}
