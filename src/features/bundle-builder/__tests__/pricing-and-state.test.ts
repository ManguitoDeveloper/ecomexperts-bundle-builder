import { describe, expect, it } from "vitest";
import {
  getBundleCatalog,
  getItemKey,
  parseBundleCatalog,
} from "@features/bundle-builder/domain/catalog";
import {
  computeBundleSummary,
  formatCents,
  toCents,
} from "@features/bundle-builder/domain/pricing";
import {
  bundleReducer,
  createInitialBundleState,
  getItemQuantity,
} from "@features/bundle-builder/domain/reducer";
import type {
  BundleAction,
  BundleCatalog,
  BundleState,
} from "@features/bundle-builder/types/bundle";

function dispatchAll(
  catalog: BundleCatalog,
  initial: BundleState,
  actions: BundleAction[]
): BundleState {
  return actions.reduce(
    (state, action) => bundleReducer(catalog, state, action),
    initial
  );
}

describe("catalog & pricing primitives", () => {
  it("loads static catalog with expected counts and returns defensive clones", () => {
    const first = getBundleCatalog();
    const second = getBundleCatalog();

    expect(first.steps.map((step) => step.id)).toEqual([
      "cameras",
      "plan",
      "sensors",
      "accessories",
    ]);
    expect(first.products).toHaveLength(10);
    expect(first.plans).toHaveLength(3);

    first.products[0].name = "Mutated";
    expect(second.products[0].name).toBe("Wyze Cam v4");
  });

  it.each([
    { label: "null", input: null },
    { label: "array", input: [] },
    { label: "missing shipping", input: { steps: [], products: [], plans: [] } },
    {
      label: "unknown initialPlanId",
      input: {
        ...getBundleCatalog(),
        initialPlanId: "missing-plan",
      },
    },
    {
      label: "zero financingMonths",
      input: {
        ...getBundleCatalog(),
        financingMonths: 0,
      },
    },
    {
      label: "zero defaultMaxQuantity",
      input: {
        ...getBundleCatalog(),
        defaultMaxQuantity: 0,
      },
    },
    {
      label: "unsafe product imageSrc",
      input: (() => {
        const bad = getBundleCatalog();
        bad.products[0].imageSrc = "https://evil.example/cam.png";
        return bad;
      })(),
    },
    {
      label: "protocol-relative variant imageSrc",
      input: (() => {
        const bad = getBundleCatalog();
        bad.products[0].variants[0].imageSrc = "//evil.example/cam.png";
        return bad;
      })(),
    },
    {
      label: "unsafe plan imageSrc",
      input: (() => {
        const bad = getBundleCatalog();
        bad.plans[0].imageSrc = "javascript:alert(1)";
        return bad;
      })(),
    },
  ])("rejects invalid catalog shape: $label", ({ input }) => {
    expect(parseBundleCatalog(input)).toBeNull();
  });

  it.each([
    { dollars: 0, expected: 0 },
    { dollars: 27.98, expected: 2798 },
    { dollars: 34.98, expected: 3498 },
    { dollars: 209.87, expected: 20987 },
    { dollars: 260.79, expected: 26079 },
    { dollars: 50.92, expected: 5092 },
    { dollars: 19.99, expected: 1999 },
    { dollars: 1.005, expected: 101 },
    { dollars: -5.5, expected: -550 },
    { dollars: Number.NaN, expected: 0 },
    { dollars: Number.POSITIVE_INFINITY, expected: 0 },
  ])("toCents($dollars) -> $expected", ({ dollars, expected }) => {
    expect(toCents(dollars)).toBe(expected);
  });

  it.each([
    { cents: 0, expected: "$0.00" },
    { cents: 999, expected: "$9.99" },
    { cents: 20987, expected: "$209.87" },
    { cents: 134970, expected: "$1,349.70" },
    { cents: -500, expected: "-$5.00" },
  ])("formatCents($cents) -> $expected", ({ cents, expected }) => {
    expect(formatCents(cents)).toBe(expected);
  });
});

describe("initial seeded bundle & Frame 1735 pricing", () => {
  it("computes exact initial quantities, Wyze Cam Pan v3 pricing, totals, and savings", () => {
    const catalog = getBundleCatalog();
    const state = createInitialBundleState(catalog);
    const summary = computeBundleSummary(catalog, state);

    expect(state.openStepId).toBe("cameras");
    expect(state.selectedPlanId).toBe("cam-unlimited");
    expect(state.activeVariantByProduct["wyze-cam-v4"]).toBe("white");

    expect(summary.stepSelectionCounts).toEqual({
      cameras: 2,
      plan: 1,
      sensors: 2,
      accessories: 1,
    });
    expect(summary.hardwareItemCount).toBe(8);
    expect(summary.hasSelectedItems).toBe(true);
    expect(summary.shipping).toEqual({
      visible: true,
      label: "Fast Shipping",
      compareCents: 599,
      activeCents: 0,
      isFree: true,
    });

    const cameras = summary.hardwareGroups.find(
      (group) => group.category === "cameras"
    );
    expect(cameras?.items).toHaveLength(2);
    expect(cameras?.items[0]).toMatchObject({
      displayName: "Wyze Cam v4",
      quantity: 1,
      lineCompareCents: 3598,
      lineActiveCents: 2798,
    });
    expect(cameras?.items[1]).toMatchObject({
      displayName: "Wyze Cam Pan v3",
      quantity: 2,
      lineCompareCents: 7996,
      lineActiveCents: 6996,
    });

    expect(summary.totalCompareCents).toBe(26079);
    expect(summary.totalActiveCents).toBe(20987);
    expect(summary.savingsCents).toBe(5092);
    expect(summary.hasSavings).toBe(true);
    expect(summary.financingMonthlyCents).toBe(1749);
  });
});

describe("Review Panel variant labeling rules", () => {
  it.each([
    {
      label: "only default first variant active",
      actions: [] as BundleAction[],
      expectedNames: ["Wyze Cam v4"],
    },
    {
      label: "only non-default variant (grey) active",
      actions: [
        { type: "SET_QUANTITY", productId: "wyze-cam-v4", variantId: "white", quantity: 0 },
        { type: "SET_QUANTITY", productId: "wyze-cam-v4", variantId: "grey", quantity: 1 },
      ] as BundleAction[],
      expectedNames: ["Wyze Cam v4 (Grey)"],
    },
    {
      label: "two variants active appends color to both",
      actions: [
        { type: "SET_QUANTITY", productId: "wyze-cam-v4", variantId: "black", quantity: 1 },
      ] as BundleAction[],
      expectedNames: ["Wyze Cam v4 (White)", "Wyze Cam v4 (Black)"],
    },
    {
      label: "variantless product keeps plain name",
      actions: [
        { type: "SET_QUANTITY", productId: "wyze-cam-v4", variantId: "white", quantity: 0 },
        { type: "SET_QUANTITY", productId: "wyze-duo-cam-doorbell", quantity: 1 },
      ] as BundleAction[],
      expectedNames: ["Wyze Duo Cam Doorbell"],
    },
  ])("$label", ({ actions, expectedNames }) => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);
    const next = dispatchAll(catalog, initial, actions);
    const summary = computeBundleSummary(catalog, next);
    const cameraItems =
      summary.hardwareGroups.find((group) => group.category === "cameras")?.items ?? [];
    const matchingNames = cameraItems
      .filter((item) => item.productId !== "wyze-cam-pan-v3")
      .map((item) => item.displayName);

    expect(matchingNames).toEqual(expectedNames);
  });
});

describe("Smart Hub rule & quantity bounds", () => {
  it("locks Hub at 1 while non-hub sensors > 0 and caps max at 1", () => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);

    const afterDecrement = bundleReducer(catalog, initial, {
      type: "DECREMENT_ITEM",
      productId: "wyze-sense-hub",
    });
    expect(getItemQuantity(afterDecrement, "wyze-sense-hub")).toBe(1);

    const afterSetZero = bundleReducer(catalog, initial, {
      type: "SET_QUANTITY",
      productId: "wyze-sense-hub",
      quantity: 0,
    });
    expect(getItemQuantity(afterSetZero, "wyze-sense-hub")).toBe(1);

    const afterIncrement = bundleReducer(catalog, initial, {
      type: "INCREMENT_ITEM",
      productId: "wyze-sense-hub",
    });
    expect(getItemQuantity(afterIncrement, "wyze-sense-hub")).toBe(1);

    const summary = computeBundleSummary(catalog, initial);
    const hubLine = summary.hardwareGroups
      .find((group) => group.category === "sensors")
      ?.items.find((item) => item.productId === "wyze-sense-hub");
    expect(hubLine?.canDecrement).toBe(false);
    expect(hubLine?.canIncrement).toBe(false);
  });

  it("unlocks Hub decrement when all non-hub sensors reach 0 and auto-sets Hub to 1 when a sensor is added", () => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);

    const noMotionSensors = dispatchAll(catalog, initial, [
      { type: "DECREMENT_ITEM", productId: "wyze-sense-motion-sensor" },
      { type: "DECREMENT_ITEM", productId: "wyze-sense-motion-sensor" },
    ]);
    expect(getItemQuantity(noMotionSensors, "wyze-sense-motion-sensor")).toBe(0);
    expect(getItemQuantity(noMotionSensors, "wyze-sense-hub")).toBe(1);

    const unlockedSummary = computeBundleSummary(catalog, noMotionSensors);
    const unlockedHub = unlockedSummary.hardwareGroups
      .find((group) => group.category === "sensors")
      ?.items.find((item) => item.productId === "wyze-sense-hub");
    expect(unlockedHub?.canDecrement).toBe(true);

    const hubRemoved = bundleReducer(catalog, noMotionSensors, {
      type: "DECREMENT_ITEM",
      productId: "wyze-sense-hub",
    });
    expect(getItemQuantity(hubRemoved, "wyze-sense-hub")).toBe(0);

    const entrySensorAdded = bundleReducer(catalog, hubRemoved, {
      type: "INCREMENT_ITEM",
      productId: "wyze-sense-entry-sensor",
    });
    expect(getItemQuantity(entrySensorAdded, "wyze-sense-entry-sensor")).toBe(1);
    expect(getItemQuantity(entrySensorAdded, "wyze-sense-hub")).toBe(1);
  });

  it("clamps quantities between 0 and maxQuantity (99) and tracks active variant increments", () => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);

    const updated = dispatchAll(catalog, initial, [
      { type: "SELECT_VARIANT", productId: "wyze-cam-v4", variantId: "black" },
      { type: "INCREMENT_ITEM", productId: "wyze-cam-v4" },
      { type: "SET_QUANTITY", productId: "wyze-cam-floodlight-v2", variantId: "white", quantity: 150 },
      { type: "SET_QUANTITY", productId: "wyze-microsd-256gb", quantity: -4 },
      { type: "SET_QUANTITY", productId: "wyze-solar-panel", quantity: 2.9 },
    ]);

    expect(updated.quantities[getItemKey("wyze-cam-v4", "white")]).toBe(1);
    expect(updated.quantities[getItemKey("wyze-cam-v4", "black")]).toBe(1);
    expect(updated.quantities[getItemKey("wyze-cam-floodlight-v2", "white")]).toBe(99);
    expect(updated.quantities[getItemKey("wyze-microsd-256gb")]).toBe(0);
    expect(updated.quantities[getItemKey("wyze-solar-panel")]).toBe(2);
  });
});

describe("steps, plans, empty bundle & reset", () => {
  it("toggles accordion steps, switches plans, handles empty bundle, and resets to default", () => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);

    const toggledClosed = bundleReducer(catalog, initial, {
      type: "TOGGLE_STEP",
      stepId: "cameras",
    });
    expect(toggledClosed.openStepId).toBeNull();

    const openedSensors = bundleReducer(catalog, toggledClosed, {
      type: "SET_OPEN_STEP",
      stepId: "sensors",
    });
    expect(openedSensors.openStepId).toBe("sensors");

    const cleared = dispatchAll(catalog, openedSensors, [
      { type: "SET_QUANTITY", productId: "wyze-cam-v4", variantId: "white", quantity: 0 },
      { type: "SET_QUANTITY", productId: "wyze-cam-pan-v3", variantId: "white", quantity: 0 },
      { type: "SET_QUANTITY", productId: "wyze-sense-motion-sensor", quantity: 0 },
      { type: "SET_QUANTITY", productId: "wyze-sense-hub", quantity: 0 },
      { type: "SET_QUANTITY", productId: "wyze-microsd-256gb", quantity: 0 },
      { type: "SELECT_PLAN", planId: "no-plan" },
    ]);

    const emptySummary = computeBundleSummary(catalog, cleared);
    expect(emptySummary.hardwareGroups).toEqual([]);
    expect(emptySummary.planItem).toBeNull();
    expect(emptySummary.shipping.visible).toBe(false);
    expect(emptySummary.hasSelectedItems).toBe(false);
    expect(emptySummary.totalCompareCents).toBe(0);
    expect(emptySummary.totalActiveCents).toBe(0);
    expect(emptySummary.savingsCents).toBe(0);
    expect(emptySummary.hasSavings).toBe(false);
    expect(emptySummary.financingMonthlyCents).toBeNull();
    expect(emptySummary.stepSelectionCounts).toEqual({
      cameras: 0,
      plan: 0,
      sensors: 0,
      accessories: 0,
    });

    const reset = bundleReducer(catalog, cleared, { type: "RESET_TO_DEFAULT" });
    expect(reset).toEqual(initial);
  });

  it("hides financing when only free Hub is in the bundle", () => {
    const catalog = getBundleCatalog();
    const initial = createInitialBundleState(catalog);
    const hubOnly = dispatchAll(catalog, initial, [
      { type: "SET_QUANTITY", productId: "wyze-cam-v4", variantId: "white", quantity: 0 },
      { type: "SET_QUANTITY", productId: "wyze-cam-pan-v3", variantId: "white", quantity: 0 },
      { type: "SET_QUANTITY", productId: "wyze-sense-motion-sensor", quantity: 0 },
      { type: "SET_QUANTITY", productId: "wyze-microsd-256gb", quantity: 0 },
      { type: "SELECT_PLAN", planId: "no-plan" },
    ]);

    const summary = computeBundleSummary(catalog, hubOnly);
    expect(summary.hardwareItemCount).toBe(1);
    expect(summary.hasSelectedItems).toBe(true);
    expect(summary.totalActiveCents).toBe(0);
    expect(summary.totalCompareCents).toBe(2992);
    expect(summary.savingsCents).toBe(2992);
    expect(summary.financingMonthlyCents).toBeNull();
    expect(summary.shipping.visible).toBe(true);
  });
});
