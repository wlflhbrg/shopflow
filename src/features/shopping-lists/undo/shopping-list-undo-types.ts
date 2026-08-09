import type { ShoppingItem, ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';

export type ShoppingListUndoAction =
  | {
      type: 'item-added';
      listId: string;
      itemId: string;
    }
  | {
      type: 'item-toggled';
      listId: string;
      itemId: string;
      previousChecked: boolean;
    }
  | {
      type: 'item-deleted';
      listId: string;
      item: ShoppingItem;
      previousIndex: number;
    }
  | {
      type: 'item-updated';
      listId: string;
      previousItem: ShoppingItem;
    }
  | {
      type: 'item-reordered';
      listId: string;
      previousItemOrder: string[];
    }
  | {
      type: 'shopping-finished';
      listId: string;
      tripId: string;
      previousItems: ShoppingItem[];
    }
  | {
      type: 'list-renamed';
      listId: string;
      previousTitle: string;
    }
  | {
      type: 'list-store-changed';
      listId: string;
      previousStoreId: string | null;
    }
  | {
      type: 'list-created';
      listId: string;
    }
  | {
      type: 'list-deleted';
      list: ShoppingList;
      previousIndex: number;
    };
