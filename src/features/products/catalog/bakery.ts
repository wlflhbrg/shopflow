import type { Product } from '@/src/features/products/product-types';

export const bakeryProducts: Product[] = [
  {
    id: 'bakery-bread',
    canonicalName: 'Brot',
    categoryId: 'bakery',
    aliases: ['Brot', 'Brötchen', 'Toast', 'Baguette', 'Wraps', 'Burger Buns'],
    searchTerms: ['brot', 'brötchen', 'toast', 'baguette', 'wraps', 'burger buns'],
    popularity: 90,
  },
  {
    id: 'bakery-croissant',
    canonicalName: 'Croissant',
    categoryId: 'bakery',
    aliases: ['Croissant', 'Kuchen', 'Brezel'],
    searchTerms: ['croissant', 'kuchen', 'brezel'],
    popularity: 70,
  },
];
