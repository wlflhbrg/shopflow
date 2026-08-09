import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ShoppingListRepository } from '@/src/features/shopping-lists/shopping-list-repository';
import {
  MAX_SHOPPING_ITEM_QUANTITY,
  MIN_SHOPPING_ITEM_QUANTITY,
  type CompletedShoppingTrip,
  type ShoppingItem,
  type ShoppingList,
} from '@/src/features/shopping-lists/shopping-list-types';
import { reweSachsenheim } from '@/src/features/stores/data/rewe-sachsenheim';

const STORAGE_KEY = '@shopflow/shopping-lists/v1';
const STORAGE_VERSION = 4;

type StoredShoppingLists = {
  version: typeof STORAGE_VERSION;
  lists: ShoppingList[];
};

type LegacyShoppingItem = Omit<ShoppingItem, 'quantity'>;

type LegacyShoppingListV1 = {
  id: string;
  title: string;
  storeName: string;
  items: LegacyShoppingItem[];
};

type LegacyShoppingListV2 = {
  id: string;
  title: string;
  storeId: string | null;
  items: LegacyShoppingItem[];
};

type LegacyShoppingListV3 = {
  id: string;
  title: string;
  storeId: string | null;
  items: ShoppingItem[];
};

const isLegacyShoppingItem = (value: unknown): value is LegacyShoppingItem => {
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
    typeof candidate.quantity === 'number' &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity >= MIN_SHOPPING_ITEM_QUANTITY &&
    candidate.quantity <= MAX_SHOPPING_ITEM_QUANTITY &&
    typeof candidate.checked === 'boolean'
  );
};

const isCompletedShoppingTrip = (value: unknown): value is CompletedShoppingTrip => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.completedAt === 'string' &&
    !Number.isNaN(Date.parse(candidate.completedAt)) &&
    (candidate.storeId === null ||
      (typeof candidate.storeId === 'string' && candidate.storeId.length > 0)) &&
    Array.isArray(candidate.items) &&
    candidate.items.length > 0 &&
    candidate.items.every(isShoppingItem)
  );
};

const hasValidListBase = (
  candidate: Record<string, unknown>,
  itemValidator: (value: unknown) => boolean
): boolean =>
  typeof candidate.id === 'string' &&
  candidate.id.length > 0 &&
  typeof candidate.title === 'string' &&
  candidate.title.length > 0 &&
  Array.isArray(candidate.items) &&
  candidate.items.every(itemValidator);

const isShoppingList = (value: unknown): value is ShoppingList => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    hasValidListBase(candidate, isShoppingItem) &&
    (candidate.storeId === null ||
      (typeof candidate.storeId === 'string' && candidate.storeId.length > 0)) &&
    Array.isArray(candidate.completedTrips) &&
    candidate.completedTrips.every(isCompletedShoppingTrip)
  );
};

const isLegacyShoppingListV1 = (value: unknown): value is LegacyShoppingListV1 => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return hasValidListBase(candidate, isLegacyShoppingItem) && typeof candidate.storeName === 'string';
};

const isLegacyShoppingListV2 = (value: unknown): value is LegacyShoppingListV2 => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return hasValidListBase(candidate, isLegacyShoppingItem) &&
    (candidate.storeId === null || (typeof candidate.storeId === 'string' && candidate.storeId.length > 0));
};

const isLegacyShoppingListV3 = (value: unknown): value is LegacyShoppingListV3 => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    hasValidListBase(candidate, isShoppingItem) &&
    (candidate.storeId === null ||
      (typeof candidate.storeId === 'string' && candidate.storeId.length > 0))
  );
};

const migrateLegacyItems = (items: LegacyShoppingItem[]): ShoppingItem[] =>
  items.map((item) => ({ ...item, quantity: 1 }));

const migrateLegacyListV1 = (list: LegacyShoppingListV1): ShoppingList => ({
  id: list.id,
  title: list.title,
  storeId: list.storeName === reweSachsenheim.name ? reweSachsenheim.id : null,
  items: migrateLegacyItems(list.items),
  completedTrips: [],
});

const migrateLegacyListV2 = (list: LegacyShoppingListV2): ShoppingList => ({
  ...list,
  items: migrateLegacyItems(list.items),
  completedTrips: [],
});

const migrateLegacyListV3 = (list: LegacyShoppingListV3): ShoppingList => ({
  ...list,
  completedTrips: [],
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

  if (candidate.version === 1 && candidate.lists.every(isLegacyShoppingListV1)) {
    return candidate.lists.map(migrateLegacyListV1);
  }

  if (candidate.version === 2 && candidate.lists.every(isLegacyShoppingListV2)) {
    return candidate.lists.map(migrateLegacyListV2);
  }

  if (candidate.version === 3 && candidate.lists.every(isLegacyShoppingListV3)) {
    return candidate.lists.map(migrateLegacyListV3);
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
