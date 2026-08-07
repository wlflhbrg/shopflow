import { deleteShoppingItem } from '@/src/features/shopping-lists/shopping-list-operations';
import type { ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';

const lists: ShoppingList[] = [
  {
    id: 'list-1',
    title: 'Wocheneinkauf',
    storeName: 'REWE Sachsenheim',
    items: [
      { id: 'item-1', name: 'Bananen', checked: false },
      { id: 'item-2', name: 'Milch', checked: true },
      { id: 'item-3', name: 'Eier', checked: false },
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
