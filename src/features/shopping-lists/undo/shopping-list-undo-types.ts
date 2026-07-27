import type { ShoppingItem, ShoppingList } from '@/src/features/shopping-lists/shopping-list-context';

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
      type: 'list-renamed';
      listId: string;
      previousTitle: string;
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
