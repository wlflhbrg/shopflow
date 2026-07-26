export type Product = {
  id: string;
  canonicalName: string;
  categoryId: string;
  aliases: string[];
  searchTerms: string[];
  popularity: number;
};

export interface ProductSectionMatch {
  productId: string;
  canonicalName: string;
  storeSectionId: string;
}
