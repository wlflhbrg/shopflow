import type { Product } from '@/src/features/products/product-types';

export const fruitProducts: Product[] = [
  {
    id: 'fruit-apple',
    canonicalName: 'Apfel',
    categoryId: 'fruit-vegetables',
    aliases: ['Apfel', 'Äpfel'],
    searchTerms: ['apfel', 'äpfel'],
    popularity: 95,
  },
  {
    id: 'fruit-banana',
    canonicalName: 'Banane',
    categoryId: 'fruit-vegetables',
    aliases: ['Banane', 'Bananen'],
    searchTerms: ['banane', 'bananen'],
    popularity: 94,
  },
  {
    id: 'fruit-orange',
    canonicalName: 'Orange',
    categoryId: 'fruit-vegetables',
    aliases: ['Orange', 'Orangen'],
    searchTerms: ['orange', 'orangen'],
    popularity: 88,
  },
  {
    id: 'fruit-lemon',
    canonicalName: 'Zitrone',
    categoryId: 'fruit-vegetables',
    aliases: ['Zitrone', 'Zitronen'],
    searchTerms: ['zitrone', 'zitronen'],
    popularity: 70,
  },
  {
    id: 'fruit-grapes',
    canonicalName: 'Trauben',
    categoryId: 'fruit-vegetables',
    aliases: ['Trauben', 'Beeren', 'Erdbeeren'],
    searchTerms: ['trauben', 'beeren', 'erdbeeren'],
    popularity: 65,
  },
  {
    id: 'fruit-avocado',
    canonicalName: 'Avocado',
    categoryId: 'fruit-vegetables',
    aliases: ['Avocado'],
    searchTerms: ['avocado'],
    popularity: 72,
  },
];
