import {
  deleteShoppingItem,
  isValidShoppingItemQuantity,
  updateShoppingItem,
} from '@/src/features/shopping-lists/shopping-list-operations';
import type { ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';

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
  },
];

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
