import type { Product } from '@/src/features/products/product-types';

export const frozenProducts: Product[] = [
  {
    id: 'frozen-pizza',
    canonicalName: 'Tiefkühlpizza',
    categoryId: 'frozen',
    aliases: ['Tiefkühlpizza', 'Pizza', 'Eis', 'Pommes', 'Tiefkühlgemüse', 'Tiefkühlobst'],
    searchTerms: ['tiefkühlpizza', 'pizza', 'eis', 'pommes', 'tiefkühlgemüse', 'tiefkühlobst'],
    popularity: 70,
  },
];
