import type { ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';

export interface ShoppingListRepository {
  loadLists(): Promise<ShoppingList[] | null>;
  saveLists(lists: ShoppingList[]): Promise<void>;
  clearLists(): Promise<void>;
}
