import {
  deleteShoppingItem,
  finishShopping,
  getShoppingItemMoveAvailability,
  isValidShoppingItemQuantity,
  moveShoppingItem,
  restoreShoppingItemOrder,
  separateShoppingItems,
  updateShoppingItem,
} from '@/src/features/shopping-lists/shopping-list-operations';
import type { ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';
import { reweSachsenheim } from '@/src/features/stores/data/rewe-sachsenheim';

const lists: ShoppingList[] = [
  {
    id: 'list-1',
    title: 'Wocheneinkauf',
    storeId: 'rewe-sachsenheim',
    items: [
      { id: 'item-1', name: 'Bananen', quantity: 1, checked: false },
      { id: 'item-2', name: 'Milch', quantity: 2, checked: true },
      { id: 'item-3', name: 'Eier', quantity: 1, checked: false },
    ],
    completedTrips: [],
  },
];

describe('shopping completion', () => {
  it('archives an immutable snapshot and clears the active items', () => {
    const result = finishShopping(
      lists,
      'list-1',
      'trip-1',
      '2026-08-09T20:00:00.000Z'
    );

    expect(result).toEqual({
      lists: [
        {
          ...lists[0],
          items: [],
          completedTrips: [
            {
              id: 'trip-1',
              completedAt: '2026-08-09T20:00:00.000Z',
              storeId: 'rewe-sachsenheim',
              items: lists[0].items,
            },
          ],
        },
      ],
      completedTrip: {
        id: 'trip-1',
        completedAt: '2026-08-09T20:00:00.000Z',
        storeId: 'rewe-sachsenheim',
        items: lists[0].items,
      },
      previousItems: lists[0].items,
    });
    expect(result?.completedTrip.items).not.toBe(lists[0].items);
    expect(result?.completedTrip.items[0]).not.toBe(lists[0].items[0]);
    expect(lists[0].items).toHaveLength(3);
  });

  it('keeps open and completed items separate without changing their order', () => {
    expect(separateShoppingItems(lists[0].items)).toEqual({
      openItems: [lists[0].items[0], lists[0].items[2]],
      completedItems: [lists[0].items[1]],
    });
  });

  it('refuses to finish an empty, missing, or invalid shopping trip', () => {
    expect(finishShopping(lists, 'missing', 'trip-1', '2026-08-09T20:00:00.000Z')).toBeNull();
    expect(finishShopping(lists, 'list-1', '', '2026-08-09T20:00:00.000Z')).toBeNull();
    expect(finishShopping(lists, 'list-1', 'trip-1', 'invalid')).toBeNull();
    expect(
      finishShopping(
        [{ ...lists[0], items: [] }],
        'list-1',
        'trip-1',
        '2026-08-09T20:00:00.000Z'
      )
    ).toBeNull();
  });
});

describe('deleteShoppingItem', () => {
  it('removes the requested item and returns the data needed for undo', () => {
    const result = deleteShoppingItem(lists, 'list-1', 'item-2');

    expect(result).toEqual({
      lists: [
        {
          ...lists[0],
          items: [lists[0].items[0], lists[0].items[2]],
        },
      ],
      deletedItem: lists[0].items[1],
      previousIndex: 1,
    });
    expect(lists[0].items).toHaveLength(3);
  });

  it('does nothing when the list or item does not exist', () => {
    expect(deleteShoppingItem(lists, 'missing-list', 'item-2')).toBeNull();
    expect(deleteShoppingItem(lists, 'list-1', 'missing-item')).toBeNull();
  });
});

describe('updateShoppingItem', () => {
  it('updates name and quantity while preserving checked state', () => {
    const result = updateShoppingItem(lists, 'list-1', 'item-2', '  Hafermilch  ', 4);

    expect(result).toEqual({
      lists: [
        {
          ...lists[0],
          items: [
            lists[0].items[0],
            { id: 'item-2', name: 'Hafermilch', quantity: 4, checked: true },
            lists[0].items[2],
          ],
        },
      ],
      previousItem: lists[0].items[1],
    });
    expect(lists[0].items[1]).toEqual({ id: 'item-2', name: 'Milch', quantity: 2, checked: true });
  });

  it.each([
    ['', 1],
    ['Milch', 0],
    ['Milch', 1.5],
    ['Milch', 1000],
  ])('rejects invalid values without changing state', (name, quantity) => {
    expect(updateShoppingItem(lists, 'list-1', 'item-2', name, quantity)).toBeNull();
  });

  it('does nothing when the item is unchanged or missing', () => {
    expect(updateShoppingItem(lists, 'list-1', 'item-2', 'Milch', 2)).toBeNull();
    expect(updateShoppingItem(lists, 'list-1', 'missing-item', 'Milch', 2)).toBeNull();
  });
});

describe('isValidShoppingItemQuantity', () => {
  it.each([1, 2, 999])('accepts %s', (quantity) => {
    expect(isValidShoppingItemQuantity(quantity)).toBe(true);
  });

  it.each([0, -1, 1.5, 1000, Number.NaN])('rejects %s', (quantity) => {
    expect(isValidShoppingItemQuantity(quantity)).toBe(false);
  });
});

describe('shopping item ordering', () => {
  const orderingLists: ShoppingList[] = [
    {
      id: 'ordering-list',
      title: 'Sortieren',
      storeId: 'rewe-sachsenheim',
      items: [
        { id: 'banana', name: 'Bananen', quantity: 1, checked: false },
        { id: 'milk', name: 'Milch', quantity: 1, checked: false },
        { id: 'apple', name: 'Äpfel', quantity: 1, checked: false },
        { id: 'orange', name: 'Orangen', quantity: 1, checked: true },
        { id: 'lemon', name: 'Zitronen', quantity: 1, checked: true },
      ],
      completedTrips: [],
    },
  ];

  it('moves an item only among peers in the same store section and checked state', () => {
    const result = moveShoppingItem(
      orderingLists,
      'ordering-list',
      'apple',
      'up',
      reweSachsenheim
    );

    expect(result?.lists[0].items.map(({ id }) => id)).toEqual([
      'apple',
      'milk',
      'banana',
      'orange',
      'lemon',
    ]);
    expect(result?.previousItemOrder).toEqual([
      'banana',
      'milk',
      'apple',
      'orange',
      'lemon',
    ]);
  });

  it('does not cross store-section or checked-state boundaries', () => {
    expect(
      getShoppingItemMoveAvailability(orderingLists[0].items, 'banana', reweSachsenheim)
    ).toEqual({ canMoveUp: false, canMoveDown: true });
    expect(
      getShoppingItemMoveAvailability(orderingLists[0].items, 'orange', reweSachsenheim)
    ).toEqual({ canMoveUp: false, canMoveDown: true });
    expect(
      moveShoppingItem(orderingLists, 'ordering-list', 'banana', 'up', reweSachsenheim)
    ).toBeNull();
  });

  it('restores the exact previous order for undo', () => {
    const result = moveShoppingItem(
      orderingLists,
      'ordering-list',
      'banana',
      'down',
      reweSachsenheim
    );

    expect(result).not.toBeNull();
    expect(
      restoreShoppingItemOrder(
        result?.lists ?? orderingLists,
        'ordering-list',
        result?.previousItemOrder ?? []
      )
    ).toEqual(orderingLists);
  });

  it('supports legacy lists without a selected store', () => {
    expect(
      moveShoppingItem(orderingLists, 'ordering-list', 'apple', 'up', null)
        ?.lists[0].items.map(({ id }) => id)
    ).toEqual(['banana', 'apple', 'milk', 'orange', 'lemon']);
  });
});
