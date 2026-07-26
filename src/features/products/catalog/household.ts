import type { Product } from '@/src/features/products/product-types';

export const householdProducts: Product[] = [
  {
    id: 'household-toilet-paper',
    canonicalName: 'Toilettenpapier',
    categoryId: 'household',
    aliases: ['Toilettenpapier', 'Klopapier', 'Küchenrolle', 'Müllbeutel', 'Spülmittel', 'Waschmittel', 'Reiniger'],
    searchTerms: ['toilettenpapier', 'klopapier', 'küchenrolle', 'müllbeutel', 'spülmittel', 'waschmittel', 'reiniger'],
    popularity: 78,
  },
  {
    id: 'household-personal-care',
    canonicalName: 'Shampoo',
    categoryId: 'household',
    aliases: ['Shampoo', 'Duschgel', 'Zahnpasta', 'Zahnbürste', 'Deo', 'Seife'],
    searchTerms: ['shampoo', 'duschgel', 'zahnpasta', 'zahnbürste', 'deo', 'seife'],
    popularity: 82,
  },
];
