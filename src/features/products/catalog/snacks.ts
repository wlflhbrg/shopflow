import type { Product } from '@/src/features/products/product-types';

export const snackProducts: Product[] = [
  {
    id: 'snack-chips',
    canonicalName: 'Chips',
    categoryId: 'snacks',
    aliases: ['Chips', 'Nüsse', 'Salzstangen'],
    searchTerms: ['chips', 'nüsse', 'salzstangen'],
    popularity: 80,
  },
  {
    id: 'snack-sweets',
    canonicalName: 'Schokolade',
    categoryId: 'snacks',
    aliases: ['Schokolade', 'Gummibärchen', 'Kekse', 'Bonbons'],
    searchTerms: ['schokolade', 'gummibärchen', 'kekse', 'bonbons'],
    popularity: 76,
  },
];
