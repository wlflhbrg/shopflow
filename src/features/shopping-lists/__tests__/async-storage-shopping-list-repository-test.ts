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
    storeId: 'rewe-sachsenheim',
    items: [
      { id: 'item-1', name: 'Bananen', quantity: 3, checked: false },
      { id: 'item-2', name: 'Milch', quantity: 1, checked: true },
    ],
    completedTrips: [
      {
        id: 'trip-1',
        completedAt: '2026-08-02T10:00:00.000Z',
        storeId: 'rewe-sachsenheim',
        items: [{ id: 'bought-1', name: 'Eier', quantity: 1, checked: true }],
      },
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
      JSON.stringify({ version: 4, lists })
    );
  });

  it('preserves the manually selected item order', async () => {
    const reorderedLists: ShoppingList[] = [
      {
        ...lists[0],
        items: [lists[0].items[1], lists[0].items[0]],
      },
    ];

    await repository.saveLists(reorderedLists);

    await expect(repository.loadLists()).resolves.toEqual(reorderedLists);
  });

  it('migrates version 1 store names without losing lists or items', async () => {
    await AsyncStorage.setItem(
      SHOPPING_LISTS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        lists: [
          {
            id: 'legacy-rewe',
            title: 'Altbestand',
            storeName: 'REWE Sachsenheim',
            items: [{ id: 'item-1', name: 'Milch', checked: false }],
          },
          {
            id: 'legacy-unassigned',
            title: 'Ohne Markt',
            storeName: 'Noch kein Markt ausgewählt',
            items: [],
          },
        ],
      })
    );

    await expect(repository.loadLists()).resolves.toEqual([
      {
        id: 'legacy-rewe',
        title: 'Altbestand',
        storeId: 'rewe-sachsenheim',
        items: [{ id: 'item-1', name: 'Milch', quantity: 1, checked: false }],
        completedTrips: [],
      },
      {
        id: 'legacy-unassigned',
        title: 'Ohne Markt',
        storeId: null,
        items: [],
        completedTrips: [],
      },
    ]);
  });

  it('migrates version 2 items to the default quantity', async () => {
    await AsyncStorage.setItem(
      SHOPPING_LISTS_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        lists: [
          {
            id: 'version-2-list',
            title: 'Gespeicherte Liste',
            storeId: 'rewe-sachsenheim',
            items: [
              { id: 'item-open', name: 'Bananen', checked: false },
              { id: 'item-checked', name: 'Milch', checked: true },
            ],
          },
        ],
      })
    );

    await expect(repository.loadLists()).resolves.toEqual([
      {
        id: 'version-2-list',
        title: 'Gespeicherte Liste',
        storeId: 'rewe-sachsenheim',
        items: [
          { id: 'item-open', name: 'Bananen', quantity: 1, checked: false },
          { id: 'item-checked', name: 'Milch', quantity: 1, checked: true },
        ],
        completedTrips: [],
      },
    ]);
  });

  it('migrates version 3 lists with quantities to an empty shopping history', async () => {
    await AsyncStorage.setItem(
      SHOPPING_LISTS_STORAGE_KEY,
      JSON.stringify({
        version: 3,
        lists: [
          {
            id: 'version-3-list',
            title: 'Gespeicherte Liste',
            storeId: 'rewe-sachsenheim',
            items: [{ id: 'item-1', name: 'Bananen', quantity: 2, checked: true }],
          },
        ],
      })
    );

    await expect(repository.loadLists()).resolves.toEqual([
      {
        id: 'version-3-list',
        title: 'Gespeicherte Liste',
        storeId: 'rewe-sachsenheim',
        items: [{ id: 'item-1', name: 'Bananen', quantity: 2, checked: true }],
        completedTrips: [],
      },
    ]);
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
    ['an unsupported version', JSON.stringify({ version: 99, lists: [] })],
    ['a missing list array', JSON.stringify({ version: 1 })],
    [
      'invalid list data',
      JSON.stringify({
        version: 4,
        lists: [
          { id: 'list-1', title: '', storeId: 'rewe-sachsenheim', items: [], completedTrips: [] },
        ],
      }),
    ],
    [
      'invalid item data',
      JSON.stringify({
        version: 4,
        lists: [
          {
            id: 'list-1',
            title: 'Wocheneinkauf',
            storeId: 'rewe-sachsenheim',
            items: [{ id: 'item-1', name: 'Bananen', quantity: 1, checked: 'no' }],
            completedTrips: [],
          },
        ],
      }),
    ],
    [
      'an invalid quantity',
      JSON.stringify({
        version: 4,
        lists: [
          {
            id: 'list-1',
            title: 'Wocheneinkauf',
            storeId: 'rewe-sachsenheim',
            items: [{ id: 'item-1', name: 'Bananen', quantity: 0, checked: false }],
            completedTrips: [],
          },
        ],
      }),
    ],
    [
      'an invalid completed trip',
      JSON.stringify({
        version: 4,
        lists: [
          {
            id: 'list-1',
            title: 'Wocheneinkauf',
            storeId: 'rewe-sachsenheim',
            items: [],
            completedTrips: [
              {
                id: 'trip-1',
                completedAt: 'not-a-date',
                storeId: 'rewe-sachsenheim',
                items: [{ id: 'item-1', name: 'Bananen', quantity: 1, checked: true }],
              },
            ],
          },
        ],
      }),
    ],
  ])('rejects %s instead of silently accepting it', (_scenario, rawValue) => {
    expect(() => parseStoredLists(rawValue)).toThrow();
  });
});
