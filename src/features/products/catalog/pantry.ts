import type { Product } from '@/src/features/products/product-types';

export const pantryProducts: Product[] = [
  {
    id: 'pantry-pasta',
    canonicalName: 'Nudeln',
    categoryId: 'dry-goods',
    aliases: ['Nudeln', 'Pasta', 'Reis', 'Mehl', 'Zucker', 'Salz', 'Haferflocken', 'Couscous'],
    searchTerms: ['nudeln', 'pasta', 'reis', 'mehl', 'zucker', 'salz', 'haferflocken', 'couscous'],
    popularity: 88,
  },
  {
    id: 'pantry-canned',
    canonicalName: 'Dosentomaten',
    categoryId: 'dry-goods',
    aliases: ['Dosentomaten', 'Tomatensoße', 'Pesto', 'Öl', 'Olivenöl', 'Essig', 'Gewürze', 'Brühe'],
    searchTerms: ['dosentomaten', 'tomatensoße', 'pesto', 'öl', 'olivenöl', 'essig', 'gewürze', 'brühe'],
    popularity: 78,
  },
  {
    id: 'pantry-breakfast',
    canonicalName: 'Müsli',
    categoryId: 'dry-goods',
    aliases: ['Müsli', 'Cornflakes', 'Marmelade', 'Honig', 'Nutella', 'Schokoaufstrich'],
    searchTerms: ['müsli', 'cornflakes', 'marmelade', 'honig', 'nutella', 'schokoaufstrich'],
    popularity: 72,
  },
];
