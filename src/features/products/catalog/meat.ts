import type { Product } from '@/src/features/products/product-types';

export const meatProducts: Product[] = [
  {
    id: 'meat-chicken',
    canonicalName: 'Hähnchen',
    categoryId: 'meat-fish',
    aliases: ['Hähnchen', 'Hähnchenbrust'],
    searchTerms: ['hähnchen', 'hähnchenbrust'],
    popularity: 90,
  },
  {
    id: 'meat-mince',
    canonicalName: 'Hackfleisch',
    categoryId: 'meat-fish',
    aliases: ['Hackfleisch'],
    searchTerms: ['hackfleisch'],
    popularity: 88,
  },
  {
    id: 'meat-beef',
    canonicalName: 'Rind',
    categoryId: 'meat-fish',
    aliases: ['Rind', 'Steak', 'Schwein', 'Schinken', 'Salami', 'Wurst'],
    searchTerms: ['rind', 'steak', 'schwein', 'schinken', 'salami', 'wurst'],
    popularity: 82,
  },
  {
    id: 'fish-salmon',
    canonicalName: 'Lachs',
    categoryId: 'meat-fish',
    aliases: ['Lachs', 'Fisch', 'Thunfisch', 'Garnelen'],
    searchTerms: ['lachs', 'fisch', 'thunfisch', 'garnelen'],
    popularity: 87,
  },
];
