import type { Product } from '@/src/features/products/product-types';

export const beverageProducts: Product[] = [
  {
    id: 'beverage-water',
    canonicalName: 'Wasser',
    categoryId: 'beverages',
    aliases: ['Wasser', 'Mineralwasser'],
    searchTerms: ['wasser', 'mineralwasser'],
    popularity: 95,
  },
  {
    id: 'beverage-cola',
    canonicalName: 'Cola',
    categoryId: 'beverages',
    aliases: ['Cola', 'Coca-Cola', 'Fanta', 'Sprite'],
    searchTerms: ['cola', 'coca-cola', 'fanta', 'sprite'],
    popularity: 90,
  },
  {
    id: 'beverage-juice',
    canonicalName: 'Saft',
    categoryId: 'beverages',
    aliases: ['Saft', 'Orangensaft', 'Apfelsaft', 'Limonade'],
    searchTerms: ['saft', 'orangensaft', 'apfelsaft', 'limonade'],
    popularity: 80,
  },
  {
    id: 'beverage-alcohol',
    canonicalName: 'Bier',
    categoryId: 'beverages',
    aliases: ['Bier', 'Wein', 'Sekt'],
    searchTerms: ['bier', 'wein', 'sekt'],
    popularity: 65,
  },
];
