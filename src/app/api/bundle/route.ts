import { getBundleCatalog } from "@features/bundle-builder/domain/catalog";

export function GET(): Response {
  const catalog = getBundleCatalog();
  return Response.json(catalog, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
