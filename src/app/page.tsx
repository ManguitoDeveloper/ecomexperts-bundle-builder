import { BundleBuilder } from "@features/bundle-builder/components/BundleBuilder/BundleBuilder";
import { getBundleCatalog } from "@features/bundle-builder/domain/catalog";

export default function HomePage() {
  const catalog = getBundleCatalog();
  return <BundleBuilder initialCatalog={catalog} />;
}
