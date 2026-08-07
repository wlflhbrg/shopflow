import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  AsyncStorageShoppingListRepository,
  SHOPPING_LISTS_STORAGE_KEY,
  parseStoredLists,
} from '@/src/features/shopping-lists/async-storage-shopping-list-repository';
import type { ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';

const lists: ShoppingList[] = [
  {
    id: 'list-1',
    title: 'Wocheneinkauf',
    storeName: 'REWE Sachsenheim',
    items: [
      { id: 'item-1', name: 'Bananen', checked: false },
      { id: 'item-2', name: 'Milch', checked: true },
    ],
  },
];

describe('AsyncStorageShoppingListRepository', () => {
  const repository = new AsyncStorageShoppingListRepository();

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('returns null when no saved state exists', async () => {
    await expect(repository.loadLists()).resolves.toBeNull();
  });

  it('saves and restores a versioned shopping-list payload', async () => {
    await repository.saveLists(lists);

    await expect(repository.loadLists()).resolves.toEqual(lists);
    await expect(AsyncStorage.getItem(SHOPPING_LISTS_STORAGE_KEY)).resolves.toBe(
      JSON.stringify({ version: 1, lists })
    );
  });

  it('preserves an intentionally empty list collection', async () => {
    await repository.saveLists([]);

    await expect(repository.loadLists()).resolves.toEqual([]);
  });

  it('clears saved lists', async () => {
    await repository.saveLists(lists);
    await repository.clearLists();

    await expect(repository.loadLists()).resolves.toBeNull();
  });
});

describe('parseStoredLists', () => {
  it.each([
    ['invalid JSON', '{'],
    ['an unsupported version', JSON.stringify({ version: 2, lists: [] })],
    ['a missing list array', JSON.stringify({ version: 1 })],
    [
      'invalid list data',
      JSON.stringify({
        version: 1,
        lists: [{ id: 'list-1', title: '', storeName: 'REWE Sachsenheim', items: [] }],
      }),
    ],
    [
      'invalid item data',
      JSON.stringify({
        version: 1,
        lists: [
          {
            id: 'list-1',
            title: 'Wocheneinkauf',
            storeName: 'REWE Sachsenheim',
            items: [{ id: 'item-1', name: 'Bananen', checked: 'no' }],
          },
        ],
      }),
    ],
  ])('rejects %s instead of silently accepting it', (_scenario, rawValue) => {
    expect(() => parseStoredLists(rawValue)).toThrow();
  });
});
