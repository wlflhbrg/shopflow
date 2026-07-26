import { allProducts } from '@/src/features/products/catalog';
import type { Product } from '@/src/features/products/product-types';

type ProductSearchResult = {
  product: Product;
  score: number;
};

const normalizeText = (value: string): string =>
  value
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de-DE');

const getMatchKindScore = (query: string, product: Product): number => {
  const normalizedQuery = normalizeText(query);
  const aliasMatches = product.aliases
    .map((alias) => normalizeText(alias))
    .filter(Boolean);

  if (aliasMatches.includes(normalizedQuery)) {
    return 1000;
  }

  const prefixMatches = aliasMatches.filter((alias) => alias.startsWith(normalizedQuery));
  if (prefixMatches.length > 0) {
    return 900;
  }

  const containsMatches = aliasMatches.filter((alias) => alias.includes(normalizedQuery));
  if (containsMatches.length > 0) {
    return 800;
  }

  const searchTermMatches = product.searchTerms
    .map((term) => normalizeText(term))
    .filter(Boolean)
    .filter((term) => term.includes(normalizedQuery));

  if (searchTermMatches.length > 0) {
    return 700;
  }

  return 0;
};

export function searchProducts(query: string, limit = 10): ProductSearchResult[] {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) {
    return [];
  }

  const results = allProducts
    .map((product) => {
      const score = getMatchKindScore(query, product);
      const popularityBonus = product.popularity;

      return {
        product,
        score: score + popularityBonus,
      };
    })
    .filter(({ score }) => score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return right.product.popularity - left.product.popularity;
    })
    .slice(0, limit);

  return results;
}
