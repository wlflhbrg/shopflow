import type { Product } from '@/src/features/products/product-types';

export const dairyProducts: Product[] = [
  {
    id: 'dairy-milk',
    canonicalName: 'Milch',
    categoryId: 'dairy',
    aliases: ['Milch', 'H-Milch', 'Vollmilch', 'Frischmilch'],
    searchTerms: ['milch', 'vollmilch', 'frischmilch'],
    popularity: 100,
  },
  {
    id: 'dairy-butter',
    canonicalName: 'Butter',
    categoryId: 'dairy',
    aliases: ['Butter'],
    searchTerms: ['butter'],
    popularity: 80,
  },
  {
    id: 'dairy-yoghurt',
    canonicalName: 'Joghurt',
    categoryId: 'dairy',
    aliases: ['Joghurt', 'Quark'],
    searchTerms: ['joghurt', 'quark'],
    popularity: 75,
  },
  {
    id: 'dairy-cheese',
    canonicalName: 'Käse',
    categoryId: 'dairy',
    aliases: ['Käse', 'Mozzarella', 'Parmesan'],
    searchTerms: ['käse', 'mozzarella', 'parmesan'],
    popularity: 70,
  },
  {
    id: 'dairy-cream',
    canonicalName: 'Sahne',
    categoryId: 'dairy',
    aliases: ['Sahne'],
    searchTerms: ['sahne'],
    popularity: 60,
  },
  {
    id: 'dairy-eggs',
    canonicalName: 'Eier',
    categoryId: 'dairy',
    aliases: ['Eier'],
    searchTerms: ['eier'],
    popularity: 95,
  },
];
