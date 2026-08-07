import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ShoppingListRepository } from '@/src/features/shopping-lists/shopping-list-repository';
import type { ShoppingItem, ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';

const STORAGE_KEY = '@shopflow/shopping-lists/v1';
const STORAGE_VERSION = 1;

type StoredShoppingLists = {
  version: typeof STORAGE_VERSION;
  lists: ShoppingList[];
};

const isShoppingItem = (value: unknown): value is ShoppingItem => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.length > 0 &&
    typeof candidate.checked === 'boolean'
  );
};

const isShoppingList = (value: unknown): value is ShoppingList => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.length > 0 &&
    typeof candidate.storeName === 'string' &&
    Array.isArray(candidate.items) &&
    candidate.items.every(isShoppingItem)
  );
};

const parseStoredLists = (rawValue: string): ShoppingList[] => {
  const parsed = JSON.parse(rawValue) as unknown;

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Stored shopping lists are not an object.');
  }

  const candidate = parsed as Record<string, unknown>;

  if (candidate.version !== STORAGE_VERSION || !Array.isArray(candidate.lists)) {
    throw new Error('Stored shopping lists use an unsupported format.');
  }

  if (!candidate.lists.every(isShoppingList)) {
    throw new Error('Stored shopping lists contain invalid data.');
  }

  return candidate.lists;
};

export class AsyncStorageShoppingListRepository implements ShoppingListRepository {
  async loadLists(): Promise<ShoppingList[] | null> {
    const rawValue = await AsyncStorage.getItem(STORAGE_KEY);

    if (rawValue === null) {
      return null;
    }

    return parseStoredLists(rawValue);
  }

  async saveLists(lists: ShoppingList[]): Promise<void> {
    const payload: StoredShoppingLists = {
      version: STORAGE_VERSION,
      lists,
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  async clearLists(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  }
}

export { STORAGE_KEY as SHOPPING_LISTS_STORAGE_KEY, parseStoredLists };
