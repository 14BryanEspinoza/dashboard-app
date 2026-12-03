import type { Product } from "@models";
import { normalizeText } from "./search";

export const findProductByName = (products: Product[], name: string): Product | undefined => {
  const normalizedName = normalizeText(name);

  return products.find((product) => normalizeText(product.name) === normalizedName);
};
