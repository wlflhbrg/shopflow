import type { Store } from '@/src/features/stores/store-types';

// Initial manually estimated store layout for REWE Sachsenheim; this should later be verified inside the actual store.
export const reweSachsenheim: Store = {
  id: 'rewe-sachsenheim',
  name: 'REWE Sachsenheim',
  chain: 'REWE',
  city: 'Sachsenheim',
  sections: [
    { id: 'fruit-vegetables', name: 'Obst & Gemüse', sortOrder: 1 },
    { id: 'bakery', name: 'Backwaren', sortOrder: 2 },
    { id: 'meat-fish', name: 'Fleisch & Fisch', sortOrder: 3 },
    { id: 'dairy', name: 'Molkereiprodukte', sortOrder: 4 },
    { id: 'dry-goods', name: 'Vorrat & Kochen', sortOrder: 5 },
    { id: 'snacks', name: 'Snacks & Süßwaren', sortOrder: 6 },
    { id: 'beverages', name: 'Getränke', sortOrder: 7 },
    { id: 'frozen', name: 'Tiefkühlprodukte', sortOrder: 8 },
    { id: 'household', name: 'Haushalt & Drogerie', sortOrder: 9 },
    { id: 'checkout', name: 'Kassenbereich', sortOrder: 10 },
    { id: 'unknown', name: 'Noch nicht zugeordnet', sortOrder: 11 },
  ],
};
