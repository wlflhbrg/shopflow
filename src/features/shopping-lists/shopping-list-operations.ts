import {
  MAX_SHOPPING_ITEM_QUANTITY,
  MIN_SHOPPING_ITEM_QUANTITY,
  type CompletedShoppingTrip,
  type ShoppingItem,
  type ShoppingList,
} from '@/src/features/shopping-lists/shopping-list-types';
import { getStoreSectionForItem } from '@/src/features/stores/store-section-sorter';
import type { Store } from '@/src/features/stores/store-types';

export type ShoppingItemMoveDirection = 'up' | 'down';

export type ShoppingItemMoveAvailability = {
  canMoveUp: boolean;
  canMoveDown: boolean;
};

type DeleteShoppingItemResult = {
  lists: ShoppingList[];
  deletedItem: ShoppingItem;
  previousIndex: number;
};

type UpdateShoppingItemResult = {
  lists: ShoppingList[];
  previousItem: ShoppingItem;
};

type MoveShoppingItemResult = {
  lists: ShoppingList[];
  previousItemOrder: string[];
};

type FinishShoppingResult = {
  lists: ShoppingList[];
  completedTrip: CompletedShoppingTrip;
  previousItems: ShoppingItem[];
};

export type ShoppingItemGroups = {
  openItems: ShoppingItem[];
  completedItems: ShoppingItem[];
};

export function separateShoppingItems(items: ShoppingItem[]): ShoppingItemGroups {
  return {
    openItems: items.filter((item) => !item.checked),
    completedItems: items.filter((item) => item.checked),
  };
}

export function finishShopping(
  lists: ShoppingList[],
  listId: string,
  tripId: string,
  completedAt: string
): FinishShoppingResult | null {
  const targetList = lists.find((list) => list.id === listId);

  if (
    !targetList ||
    targetList.items.length === 0 ||
    !tripId.trim() ||
    Number.isNaN(Date.parse(completedAt))
  ) {
    return null;
  }

  const completedTrip: CompletedShoppingTrip = {
    id: tripId,
    completedAt,
    storeId: targetList.storeId,
    items: targetList.items.map((item) => ({ ...item })),
  };

  return {
    lists: lists.map((list) =>
      list.id === listId
        ? {
            ...list,
            items: [],
            completedTrips: [completedTrip, ...list.completedTrips],
          }
        : list
    ),
    completedTrip,
    previousItems: targetList.items,
  };
}

const getOrderingPeers = (
  items: ShoppingItem[],
  item: ShoppingItem,
  store: Store | null
): ShoppingItem[] => {
  if (!store) {
    return items.filter((currentItem) => currentItem.checked === item.checked);
  }

  const sectionId = getStoreSectionForItem(item.name, store).id;

  return items.filter(
    (currentItem) =>
      currentItem.checked === item.checked &&
      getStoreSectionForItem(currentItem.name, store).id === sectionId
  );
};

export function getShoppingItemMoveAvailability(
  items: ShoppingItem[],
  itemId: string,
  store: Store | null
): ShoppingItemMoveAvailability {
  const item = items.find((currentItem) => currentItem.id === itemId);

  if (!item) {
    return { canMoveUp: false, canMoveDown: false };
  }

  const peers = getOrderingPeers(items, item, store);
  const peerIndex = peers.findIndex((currentItem) => currentItem.id === itemId);

  return {
    canMoveUp: peerIndex > 0,
    canMoveDown: peerIndex >= 0 && peerIndex < peers.length - 1,
  };
}

export function moveShoppingItem(
  lists: ShoppingList[],
  listId: string,
  itemId: string,
  direction: ShoppingItemMoveDirection,
  store: Store | null
): MoveShoppingItemResult | null {
  const targetList = lists.find((list) => list.id === listId);
  const item = targetList?.items.find((currentItem) => currentItem.id === itemId);

  if (!targetList || !item) {
    return null;
  }

  const peers = getOrderingPeers(targetList.items, item, store);
  const peerIndex = peers.findIndex((currentItem) => currentItem.id === itemId);
  const adjacentPeer = peers[direction === 'up' ? peerIndex - 1 : peerIndex + 1];

  if (!adjacentPeer) {
    return null;
  }

  const itemIndex = targetList.items.findIndex((currentItem) => currentItem.id === itemId);
  const adjacentItemIndex = targetList.items.findIndex(
    (currentItem) => currentItem.id === adjacentPeer.id
  );
  const reorderedItems = [...targetList.items];

  [reorderedItems[itemIndex], reorderedItems[adjacentItemIndex]] = [
    reorderedItems[adjacentItemIndex],
    reorderedItems[itemIndex],
  ];

  return {
    lists: lists.map((list) =>
      list.id === listId ? { ...list, items: reorderedItems } : list
    ),
    previousItemOrder: targetList.items.map((currentItem) => currentItem.id),
  };
}

export function restoreShoppingItemOrder(
  lists: ShoppingList[],
  listId: string,
  itemOrder: string[]
): ShoppingList[] {
  const targetList = lists.find((list) => list.id === listId);

  if (!targetList || targetList.items.length !== itemOrder.length) {
    return lists;
  }

  const itemsById = new Map(targetList.items.map((item) => [item.id, item]));
  const restoredItems: ShoppingItem[] = [];

  for (const itemId of itemOrder) {
    const item = itemsById.get(itemId);

    if (!item || restoredItems.some((restoredItem) => restoredItem.id === item.id)) {
      return lists;
    }

    restoredItems.push(item);
  }

  return lists.map((list) =>
    list.id === listId
      ? { ...list, items: restoredItems }
      : list
  );
}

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
