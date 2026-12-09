import type { Product } from "./catalog-core";

// Existing photographed families; leave their images, dimensions and model data untouched.
export const FEATURED_TOOLHOLDER_IDS = ["mwd-p012-family-01", "mwd-p006-family-01", "mwd-p012-family-02", "mwd-p016-family-02"];

export function featuredToolholders(products: Product[]) {
  return FEATURED_TOOLHOLDER_IDS.flatMap(id => {
    const product = products.find(item => item.id === id);
    return product?.image ? [product] : [];
  });
}
