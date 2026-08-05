import type { ShoppingItem, ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';

type DeleteShoppingItemResult = {
  lists: ShoppingList[];
  deletedItem: ShoppingItem;
  previousIndex: number;
};

export function deleteShoppingItem(
  lists: ShoppingList[],
  listId: string,
  itemId: string
): DeleteShoppingItemResult | null {
  const targetList = lists.find((list) => list.id === listId);
  const previousIndex = targetList?.items.findIndex((item) => item.id === itemId) ?? -1;

  if (!targetList || previousIndex < 0) {
    return null;
  }

  const deletedItem = targetList.items[previousIndex];

  return {
    lists: lists.map((list) =>
      list.id === listId
        ? { ...list, items: list.items.filter((item) => item.id !== itemId) }
        : list
    ),
    deletedItem,
    previousIndex,
  };
}
