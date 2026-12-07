import { describe, expect, it } from "vitest";
import {
  findProductById,
  getProductsForStep,
  parseBundleCatalog,
} from "@features/bundle-builder/domain/catalog";
import { GET } from "@/app/api/bundle/route";

describe("GET /api/bundle", () => {
  it("returns 200 JSON response with cache-control headers", async () => {
    const response = GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=0, must-revalidate"
    );

    const body: unknown = await response.json();
    const catalog = parseBundleCatalog(body);
    expect(catalog).not.toBeNull();
  });

  it("returns validated 4-step catalog with expected counts and Wyze Cam Pan v3 pricing", async () => {
    const response = GET();
    const body: unknown = await response.json();
    const catalog = parseBundleCatalog(body);

    if (!catalog) {
      throw new Error("Expected GET /api/bundle to return a valid BundleCatalog");
    }

    expect(catalog.steps.map((step) => step.id)).toEqual([
      "cameras",
      "plan",
      "sensors",
      "accessories",
    ]);
    expect(getProductsForStep(catalog, "cameras")).toHaveLength(5);
    expect(catalog.plans).toHaveLength(3);
    expect(getProductsForStep(catalog, "sensors")).toHaveLength(3);
    expect(getProductsForStep(catalog, "accessories")).toHaveLength(2);

    const camPan = findProductById(catalog, "wyze-cam-pan-v3");
    expect(camPan).toBeDefined();
    expect(camPan?.compareAtPrice).toBe(39.98);
    expect(camPan?.unitPrice).toBe(34.98);
  });

  it("returns defensively cloned payloads across consecutive GET calls", async () => {
    const firstBody: unknown = await GET().json();
    const firstCatalog = parseBundleCatalog(firstBody);
    if (!firstCatalog) {
      throw new Error("Expected first response to be a valid BundleCatalog");
    }

    firstCatalog.products[0].name = "Mutated Camera";
    firstCatalog.plans[0].unitPrice = 999;

    const secondBody: unknown = await GET().json();
    const secondCatalog = parseBundleCatalog(secondBody);
    if (!secondCatalog) {
      throw new Error("Expected second response to be a valid BundleCatalog");
    }

    expect(secondCatalog.products[0].name).toBe("Wyze Cam v4");
    expect(secondCatalog.plans[0].unitPrice).toBe(9.99);
  });
});
