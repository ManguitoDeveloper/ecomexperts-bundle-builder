import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BUNDLE_CATALOG_QUERY_KEY,
  BundleApiError,
  fetchBundleCatalog,
} from "@features/bundle-builder/api/bundleApi";
import {
  getBundleCatalog,
  getItemKey,
} from "@features/bundle-builder/domain/catalog";
import { createBundleStore } from "@features/bundle-builder/store/useBundleStore";

describe("bundleApi & useBundleStore", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("fetches and validates bundle catalog from /api/bundle", async () => {
    const expected = getBundleCatalog();
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(expected), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const controller = new AbortController();
    const catalog = await fetchBundleCatalog(controller.signal);

    expect(BUNDLE_CATALOG_QUERY_KEY).toEqual(["bundle-catalog"]);
    expect(fetchMock).toHaveBeenCalledWith("/api/bundle", {
      signal: controller.signal,
      cache: "no-cache",
    });
    expect(catalog).toEqual(expected);
  });

  it("throws BundleApiError on HTTP failure or invalid catalog payload", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Server Error", { status: 500 }))
    );

    await expect(fetchBundleCatalog()).rejects.toMatchObject({
      name: "BundleApiError",
      code: "HTTP_ERROR",
      status: 500,
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ invalid: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          })
        )
      )
    );

    await expect(fetchBundleCatalog()).rejects.toBeInstanceOf(BundleApiError);
    await expect(fetchBundleCatalog()).rejects.toMatchObject({
      code: "INVALID_PAYLOAD",
    });
  });

  it("isolates Zustand store instances and preserves selections on syncCatalog", () => {
    const catalogA = getBundleCatalog();
    const catalogB = getBundleCatalog();
    const storeA = createBundleStore(catalogA);
    const storeB = createBundleStore(catalogB);

    storeA.getState().dispatch({
      type: "SET_QUANTITY",
      productId: "wyze-cam-v4",
      variantId: "black",
      quantity: 4,
    });
    storeA.getState().markSaved();

    expect(storeA.getState().bundle.quantities[getItemKey("wyze-cam-v4", "black")]).toBe(4);
    expect(storeA.getState().hasSavedState).toBe(true);
    expect(storeB.getState().bundle.quantities[getItemKey("wyze-cam-v4", "black")]).toBe(0);
    expect(storeB.getState().hasSavedState).toBe(false);

    const updatedCatalog = getBundleCatalog();
    updatedCatalog.products[0].name = "Wyze Cam v4 Pro";
    storeA.getState().syncCatalog(updatedCatalog);

    expect(storeA.getState().catalog.products[0].name).toBe("Wyze Cam v4 Pro");
    expect(storeA.getState().bundle.quantities[getItemKey("wyze-cam-v4", "black")]).toBe(4);

    storeA.getState().resetToDefault();
    expect(storeA.getState().hasSavedState).toBe(false);
    expect(storeA.getState().bundle.quantities[getItemKey("wyze-cam-v4", "black")]).toBe(0);
  });
});
