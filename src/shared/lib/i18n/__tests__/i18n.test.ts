import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  translate,
  type TranslationKey,
  type TranslationParams,
} from "@lib/i18n/I18n.config";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
} from "@lib/i18n/I18n.constants";
import {
  clearStoredLanguage,
  getBrowserLanguage,
  getStoredLanguage,
  getSupportedLanguages,
  isSupportedLanguage,
  setStoredLanguage,
} from "@lib/i18n/I18n.utils";
import { I18nProvider, useI18n } from "@lib/i18n/I18nProvider";

function ConsumerProbe() {
  const { language, t } = useI18n();
  return createElement(
    "div",
    null,
    createElement("span", { "data-testid": "lang" }, language),
    createElement("span", { "data-testid": "text" }, t("bundleBuilder.actions.checkout"))
  );
}

describe("i18n configuration and utilities", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each<{
    key: TranslationKey;
    expected: string;
  }>([
    { key: "common.actions.close", expected: "Close" },
    { key: "common.actions.done", expected: "Done" },
    { key: "common.pricing.free", expected: "FREE" },
    { key: "common.modal.closeDialog", expected: "Close dialog" },
    { key: "bundleBuilder.mobileHeading", expected: "Let's get started!" },
    { key: "bundleBuilder.categories.cameras", expected: "CAMERAS" },
    { key: "bundleBuilder.categories.plan", expected: "PLAN" },
    { key: "bundleBuilder.actions.checkout", expected: "Checkout" },
    {
      key: "bundleBuilder.save.success",
      expected: "Saved! Your system will be restored when you return.",
    },
    { key: "bundleBuilder.learnMore.eyebrow.plan", expected: "MONITORING PLAN" },
  ])("resolves $key across common and bundleBuilder namespaces", ({ key, expected }) => {
    expect(translate("en", key)).toBe(expected);
  });

  it.each<{
    key: TranslationKey;
    params: TranslationParams;
    expected: string;
  }>([
    {
      key: "bundleBuilder.step.selectedCount",
      params: { count: 2 },
      expected: "2 selected",
    },
    {
      key: "bundleBuilder.pricing.financingMonthly",
      params: { amount: "$17.49" },
      expected: "as low as $17.49/mo",
    },
    {
      key: "bundleBuilder.pricing.savingsReview",
      params: { amount: "$50.92" },
      expected: "Congrats! You're saving $50.92 on your security bundle!",
    },
    {
      key: "bundleBuilder.pricing.savingsCheckout",
      params: { amount: "$50.92" },
      expected: "You are saving $50.92 on this bundle!",
    },
    {
      key: "common.quantityStepper.decrease",
      params: { label: "Wyze Cam v4" },
      expected: "Decrease quantity for Wyze Cam v4",
    },
    {
      key: "common.quantityStepper.increase",
      params: { label: "Wyze Cam v4 (Black)" },
      expected: "Increase quantity for Wyze Cam v4 (Black)",
    },
  ])("interpolates parameters for $key", ({ key, params, expected }) => {
    expect(translate("en", key, params)).toBe(expected);
  });

  it("validates supported languages and lists active locales", () => {
    expect(isSupportedLanguage("en")).toBe(true);
    expect(isSupportedLanguage("es")).toBe(false);
    expect(isSupportedLanguage("")).toBe(false);
    expect(getSupportedLanguages()).toEqual(["en"]);
  });

  it("persists and clears supported language in localStorage", () => {
    expect(getStoredLanguage()).toBeNull();

    expect(setStoredLanguage("en")).toBe(true);
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("en");
    expect(getStoredLanguage()).toBe("en");

    clearStoredLanguage();
    expect(getStoredLanguage()).toBeNull();
  });

  it("ignores invalid stored values and handles blocked localStorage safely", () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "fr");
    expect(getStoredLanguage()).toBeNull();

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    expect(getStoredLanguage()).toBeNull();
    expect(setStoredLanguage("en")).toBe(false);
    expect(() => clearStoredLanguage()).not.toThrow();
  });

  it("resolves browser language with fallback to DEFAULT_LANGUAGE", () => {
    vi.stubGlobal("navigator", {
      languages: ["fr-FR", "en-US"],
      language: "fr-FR",
    });
    expect(getBrowserLanguage()).toBe("en");

    vi.stubGlobal("navigator", {
      languages: ["de-DE"],
      language: "de-DE",
    });
    expect(getBrowserLanguage()).toBe(DEFAULT_LANGUAGE);
  });

  it("works both inside I18nProvider and as standalone fallback", () => {
    const standalone = render(createElement(ConsumerProbe));
    expect(screen.getByTestId("lang")).toHaveTextContent("en");
    expect(screen.getByTestId("text")).toHaveTextContent("Checkout");
    standalone.unmount();

    render(
      createElement(
        I18nProvider,
        null,
        createElement(ConsumerProbe)
      )
    );
    expect(screen.getByTestId("lang")).toHaveTextContent("en");
    expect(screen.getByTestId("text")).toHaveTextContent("Checkout");
  });
});
