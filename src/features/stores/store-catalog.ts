import { reweSachsenheim } from '@/src/features/stores/data/rewe-sachsenheim';
import type { Store } from '@/src/features/stores/store-types';

export const availableStores: Store[] = [reweSachsenheim];

export function getStoreById(storeId: string | null): Store | null {
  if (!storeId) {
    return null;
  }

  return availableStores.find((store) => store.id === storeId) ?? null;
}

export function getStoreDisplayName(storeId: string | null): string {
  if (!storeId) {
    return 'Noch kein Markt ausgewählt';
  }

  return getStoreById(storeId)?.name ?? 'Unbekannter Markt';
}
