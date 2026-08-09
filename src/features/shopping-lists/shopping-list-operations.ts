import {
  MAX_SHOPPING_ITEM_QUANTITY,
  MIN_SHOPPING_ITEM_QUANTITY,
  type ShoppingItem,
  type ShoppingList,
} from '@/src/features/shopping-lists/shopping-list-types';

type DeleteShoppingItemResult = {
  lists: ShoppingList[];
  deletedItem: ShoppingItem;
  previousIndex: number;
};

type UpdateShoppingItemResult = {
  lists: ShoppingList[];
  previousItem: ShoppingItem;
};

export function isValidShoppingItemQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) &&
    quantity >= MIN_SHOPPING_ITEM_QUANTITY &&
    quantity <= MAX_SHOPPING_ITEM_QUANTITY;
}

export function updateShoppingItem(
  lists: ShoppingList[],
  listId: string,
  itemId: string,
  name: string,
  quantity: number
): UpdateShoppingItemResult | null {
  const trimmedName = name.trim();
  const targetList = lists.find((list) => list.id === listId);
  const targetItem = targetList?.items.find((item) => item.id === itemId);

  if (!targetList || !targetItem || !trimmedName || !isValidShoppingItemQuantity(quantity)) {
    return null;
  }

  if (targetItem.name === trimmedName && targetItem.quantity === quantity) {
    return null;
  }

  return {
    lists: lists.map((list) =>
      list.id === listId
        ? {
            ...list,
            items: list.items.map((item) =>
              item.id === itemId ? { ...item, name: trimmedName, quantity } : item
            ),
          }
        : list
    ),
    previousItem: targetItem,
  };
}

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
