import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getBundleCatalog,
  getItemKey,
} from "@features/bundle-builder/domain/catalog";
import {
  bundleReducer,
  createInitialBundleState,
} from "@features/bundle-builder/domain/reducer";
import {
  BUNDLE_STORAGE_KEY,
  BUNDLE_STORAGE_VERSION,
  clearBundleState,
  loadBundleState,
  parseStoredBundleState,
  saveBundleState,
} from "@features/bundle-builder/domain/storage";

describe("bundle storage persistence & validation", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("saves under wyze-bundle-builder-v1 and restores exact state including empty bundle", () => {
    const catalog = getBundleCatalog();
    let state = createInitialBundleState(catalog);
    state = bundleReducer(catalog, state, {
      type: "SELECT_VARIANT",
      productId: "wyze-cam-v4",
      variantId: "black",
    });
    state = bundleReducer(catalog, state, {
      type: "SET_QUANTITY",
      productId: "wyze-cam-v4",
      variantId: "black",
      quantity: 3,
    });
    state = bundleReducer(catalog, state, {
      type: "SET_OPEN_STEP",
      stepId: null,
    });

    expect(saveBundleState(state, catalog)).toBe(true);
    const raw = window.localStorage.getItem(BUNDLE_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw ?? "{}").version).toBe(BUNDLE_STORAGE_VERSION);

    const restored = loadBundleState(catalog);
    expect(restored).toEqual(state);

    let cleared = state;
    for (const key of Object.keys(cleared.quantities)) {
      const [productId, variantId] = key.split(":");
      cleared = bundleReducer(catalog, cleared, {
        type: "SET_QUANTITY",
        productId,
        variantId,
        quantity: 0,
      });
    }
    cleared = bundleReducer(catalog, cleared, {
      type: "SET_QUANTITY",
      productId: "wyze-sense-hub",
      quantity: 0,
    });
    cleared = bundleReducer(catalog, cleared, {
      type: "SELECT_PLAN",
      planId: "no-plan",
    });

    expect(saveBundleState(cleared, catalog)).toBe(true);
    const restoredEmpty = loadBundleState(catalog);
    expect(restoredEmpty).toEqual(cleared);

    expect(clearBundleState()).toBe(true);
    expect(loadBundleState(catalog)).toBeNull();
  });

  it.each([
    { label: "corrupt JSON", raw: "{not-json" },
    { label: "primitive string", raw: JSON.stringify("hello") },
    { label: "array payload", raw: JSON.stringify([1, 2, 3]) },
    { label: "missing version", raw: JSON.stringify({ quantities: {} }) },
    { label: "wrong version", raw: JSON.stringify({ version: 2, quantities: {} }) },
    {
      label: "non-object quantities",
      raw: JSON.stringify({ version: 1, quantities: "bad" }),
    },
  ])("returns null for invalid stored payload: $label", ({ raw }) => {
    const catalog = getBundleCatalog();
    expect(parseStoredBundleState(raw, catalog)).toBeNull();
  });

  it("ignores unknown IDs, clamps quantities, falls back invalid plan/step, and enforces Hub rule", () => {
    const catalog = getBundleCatalog();
    const raw = JSON.stringify({
      version: 1,
      quantities: {
        [getItemKey("wyze-cam-v4", "grey")]: 250,
        [getItemKey("wyze-sense-motion-sensor")]: 2,
        [getItemKey("wyze-sense-hub")]: 0,
        [getItemKey("wyze-microsd-256gb")]: -5,
        [getItemKey("wyze-solar-panel")]: 3.7,
        "unknown-product:default": 4,
        __proto__: 99,
      },
      activeVariantByProduct: {
        "wyze-cam-v4": "non-existent-color",
        "wyze-cam-pan-v3": "black",
      },
      selectedPlanId: "legacy-plan",
      openStepId: "non-existent-step",
    });

    const parsed = parseStoredBundleState(raw, catalog);
    expect(parsed).not.toBeNull();
    expect(parsed?.quantities[getItemKey("wyze-cam-v4", "grey")]).toBe(99);
    expect(parsed?.quantities[getItemKey("wyze-sense-motion-sensor")]).toBe(2);
    expect(parsed?.quantities[getItemKey("wyze-sense-hub")]).toBe(1);
    expect(parsed?.quantities[getItemKey("wyze-microsd-256gb")]).toBe(0);
    expect(parsed?.quantities[getItemKey("wyze-solar-panel")]).toBe(3);
    expect(parsed?.quantities["unknown-product:default"]).toBeUndefined();
    expect(parsed?.activeVariantByProduct["wyze-cam-v4"]).toBe("white");
    expect(parsed?.activeVariantByProduct["wyze-cam-pan-v3"]).toBe("black");
    expect(parsed?.selectedPlanId).toBe(catalog.initialPlanId);
    expect(parsed?.openStepId).toBe(catalog.initialOpenStepId);
  });

  it("ignores literal __proto__, constructor, and prototype keys in JSON input", () => {
    const catalog = getBundleCatalog();
    const raw = `{"version":1,"quantities":{"__proto__":99,"constructor":5,"prototype":3,"${getItemKey("wyze-cam-v4", "white")}":2},"activeVariantByProduct":{"__proto__":"black","constructor":"grey","prototype":"white"},"selectedPlanId":"cam-unlimited","openStepId":"cameras"}`;

    const parsed = parseStoredBundleState(raw, catalog);
    expect(parsed).not.toBeNull();
    expect(parsed?.quantities[getItemKey("wyze-cam-v4", "white")]).toBe(2);
    expect(
      Object.prototype.hasOwnProperty.call(parsed?.quantities ?? {}, "__proto__")
    ).toBe(false);
    expect(
      Object.prototype.hasOwnProperty.call(parsed?.quantities ?? {}, "constructor")
    ).toBe(false);
    expect(
      Object.prototype.hasOwnProperty.call(parsed?.quantities ?? {}, "prototype")
    ).toBe(false);
    expect(
      Object.prototype.hasOwnProperty.call(
        parsed?.activeVariantByProduct ?? {},
        "__proto__"
      )
    ).toBe(false);
    expect(Object.getPrototypeOf(parsed?.quantities)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(parsed?.activeVariantByProduct)).toBe(
      Object.prototype
    );
  });

  it("handles SSR (undefined window) safely", () => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);

    vi.stubGlobal("window", undefined);

    expect(loadBundleState(catalog)).toBeNull();
    expect(saveBundleState(initial, catalog)).toBe(false);
    expect(clearBundleState()).toBe(false);
  });

  it("handles blocked localStorage gracefully without throwing", () => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);

    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    expect(loadBundleState(catalog)).toBeNull();
    expect(saveBundleState(initial, catalog)).toBe(false);
    expect(clearBundleState()).toBe(false);
  });
});
