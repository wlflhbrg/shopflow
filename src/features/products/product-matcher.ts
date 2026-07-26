import { allProducts } from '@/src/features/products/catalog';
import type { ProductSectionMatch } from '@/src/features/products/product-types';

const normalizeText = (value: string): string =>
  value
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de-DE');

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeShoppingListInput = (value: string): string => {
  const normalizedValue = normalizeText(value).replace(/\s+/g, ' ').trim();

  return normalizedValue
    .replace(
      /^(?:\d+(?:[.,]\d+)?\s*)(?:x|x\.?|mal|packung|pack|st(?:\.|ueck)?|stück|stueck|flasche|flaschen|kg|g|l|ml|liter)\s+/i,
      ''
    )
    .trim();
};

const tokenize = (value: string): string[] =>
  normalizeShoppingListInput(value)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const matchesAliasSafely = (normalizedInput: string, alias: string): boolean => {
  const normalizedAlias = normalizeShoppingListInput(alias);

  if (!normalizedAlias) {
    return false;
  }

  if (normalizedInput === normalizedAlias) {
    return true;
  }

  const wholeWordPattern = new RegExp(`(^|\\s)${escapeRegExp(normalizedAlias)}($|\\s)`);
  if (wholeWordPattern.test(normalizedInput)) {
    return true;
  }

  const aliasTokens = tokenize(normalizedAlias);
  if (aliasTokens.length === 0) {
    return false;
  }

  const inputTokens = tokenize(normalizedInput);
  const aliasToken = aliasTokens[0];

  if (aliasToken.length >= 3) {
    return inputTokens.some((token) => token.endsWith(aliasToken) || token.startsWith(aliasToken));
  }

  return false;
};

const matchesSearchTermSafely = (normalizedInput: string, term: string): boolean => {
  const normalizedTerm = normalizeShoppingListInput(term);

  if (!normalizedTerm) {
    return false;
  }

  if (normalizedInput === normalizedTerm) {
    return true;
  }

  const wholeWordPattern = new RegExp(`(^|\\s)${escapeRegExp(normalizedTerm)}($|\\s)`);
  return wholeWordPattern.test(normalizedInput);
};

export function findProductMatch(itemName: string): ProductSectionMatch | null {
  const normalizedItemName = normalizeShoppingListInput(itemName);

  if (!normalizedItemName) {
    return null;
  }

  for (const product of allProducts) {
    const aliases = product.aliases.map((alias) => normalizeShoppingListInput(alias));
    const matchedAlias = aliases.find((alias) => alias.length > 0);

    if (!matchedAlias) {
      continue;
    }

    if (matchesAliasSafely(normalizedItemName, matchedAlias)) {
      return {
        productId: product.id,
        canonicalName: product.canonicalName,
        storeSectionId: product.categoryId,
      };
    }

    const matchedSearchTerm = product.searchTerms
      .map((term) => normalizeShoppingListInput(term))
      .find((term) => matchesSearchTermSafely(normalizedItemName, term));

    if (matchedSearchTerm) {
      return {
        productId: product.id,
        canonicalName: product.canonicalName,
        storeSectionId: product.categoryId,
      };
    }
  }

  return null;
}

export function findProductCategory(itemName: string): ProductSectionMatch | null {
  return findProductMatch(itemName);
}

export function validateProductMatcher(): { input: string; matchedSectionId: string | null }[] {
  const sampleInputs = [
    '2x Bananen',
    '2 x Bananen',
    '2 Stück Bananen',
    '1 Packung Milch',
    '3 Flaschen Cola',
    '500 g Hackfleisch',
    'Bio Vollmilch 3,5%',
    'Cola Zero',
    'Shampoo',
    'Irgendein Testprodukt',
  ];

  return sampleInputs.map((input) => ({
    input,
    matchedSectionId: findProductMatch(input)?.storeSectionId ?? null,
  }));
}
