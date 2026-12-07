import { parseBundleCatalog } from "@features/bundle-builder/domain/catalog";
import type { BundleCatalog } from "@features/bundle-builder/types/bundle";

export const BUNDLE_CATALOG_QUERY_KEY = ["bundle-catalog"] as const;

export type BundleApiErrorCode = "HTTP_ERROR" | "INVALID_PAYLOAD";

export class BundleApiError extends Error {
  readonly code: BundleApiErrorCode;
  readonly status?: number;

  constructor(code: BundleApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = "BundleApiError";
    this.code = code;
    this.status = status;
  }
}

export async function fetchBundleCatalog(
  signal?: AbortSignal
): Promise<BundleCatalog> {
  const response = await fetch("/api/bundle", {
    signal,
    cache: "no-cache",
  });

  if (!response.ok) {
    throw new BundleApiError(
      "HTTP_ERROR",
      `Failed to fetch bundle catalog (${response.status})`,
      response.status
    );
  }

  const data: unknown = await response.json();
  const catalog = parseBundleCatalog(data);
  if (!catalog) {
    throw new BundleApiError(
      "INVALID_PAYLOAD",
      "Invalid bundle catalog payload received from /api/bundle"
    );
  }

  return catalog;
}
