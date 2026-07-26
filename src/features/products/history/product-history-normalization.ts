import { findProductMatch } from '@/src/features/products/product-matcher';

const normalizeText = (value: string): string =>
  value
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de-DE');

const normalizeShoppingListInput = (value: string): string => {
  const normalizedValue = normalizeText(value).replace(/\s+/g, ' ').trim();

  return normalizedValue
    .replace(
      /^(?:\d+(?:[.,]\d+)?\s*)(?:x|x\.?|mal|packung|pack|st(?:\.|ueck)?|stück|stueck|flasche|flaschen|kg|g|l|ml|liter)\s+/i,
      ''
    )
    .trim();
};

export function normalizeHistoryName(name: string): string {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return '';
  }

  const normalizedInput = normalizeShoppingListInput(trimmedName);
  const match = findProductMatch(trimmedName);

  if (match?.canonicalName) {
    return normalizeShoppingListInput(match.canonicalName);
  }

  return normalizedInput;
}
