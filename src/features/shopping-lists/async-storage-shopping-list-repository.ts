import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ShoppingListRepository } from '@/src/features/shopping-lists/shopping-list-repository';
import type { ShoppingItem, ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';
import { reweSachsenheim } from '@/src/features/stores/data/rewe-sachsenheim';

const STORAGE_KEY = '@shopflow/shopping-lists/v1';
const STORAGE_VERSION = 2;

type StoredShoppingLists = {
  version: typeof STORAGE_VERSION;
  lists: ShoppingList[];
};

type LegacyShoppingList = Omit<ShoppingList, 'storeId'> & {
  storeName: string;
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

const hasValidListBase = (candidate: Record<string, unknown>): boolean =>
  typeof candidate.id === 'string' &&
  candidate.id.length > 0 &&
  typeof candidate.title === 'string' &&
  candidate.title.length > 0 &&
  Array.isArray(candidate.items) &&
  candidate.items.every(isShoppingItem);

const isShoppingList = (value: unknown): value is ShoppingList => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return hasValidListBase(candidate) &&
    (candidate.storeId === null || (typeof candidate.storeId === 'string' && candidate.storeId.length > 0));
};

const isLegacyShoppingList = (value: unknown): value is LegacyShoppingList => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return hasValidListBase(candidate) && typeof candidate.storeName === 'string';
};

const migrateLegacyList = (list: LegacyShoppingList): ShoppingList => ({
  id: list.id,
  title: list.title,
  storeId: list.storeName === reweSachsenheim.name ? reweSachsenheim.id : null,
  items: list.items,
});

const parseStoredLists = (rawValue: string): ShoppingList[] => {
  const parsed = JSON.parse(rawValue) as unknown;

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Stored shopping lists are not an object.');
  }

  const candidate = parsed as Record<string, unknown>;

  if (!Array.isArray(candidate.lists)) {
    throw new Error('Stored shopping lists use an unsupported format.');
  }

  if (candidate.version === 1 && candidate.lists.every(isLegacyShoppingList)) {
    return candidate.lists.map(migrateLegacyList);
  }

  if (candidate.version !== STORAGE_VERSION || !candidate.lists.every(isShoppingList)) {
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
