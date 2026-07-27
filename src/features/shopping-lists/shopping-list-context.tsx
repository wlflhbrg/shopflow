import React, { createContext, useContext, useState } from 'react';

import { UndoSnackbar } from '@/src/features/shopping-lists/components/undo-snackbar';
import type { ShoppingListUndoAction } from '@/src/features/shopping-lists/undo/shopping-list-undo-types';

export type ShoppingItem = {
  id: string;
  name: string;
  checked: boolean;
};

export type ShoppingList = {
  id: string;
  title: string;
  storeName: string;
  items: ShoppingItem[];
};

type ShoppingListsContextValue = {
  lists: ShoppingList[];
  createList: (title: string) => void;
  renameList: (listId: string, title: string) => void;
  deleteList: (listId: string) => void;
  addItem: (listId: string, name: string) => void;
  toggleItem: (listId: string, itemId: string) => void;
  canUndo: boolean;
  undoLastAction: () => void;
  lastUndoMessage: string | null;
  dismissUndoMessage: () => void;
};

const initialLists: ShoppingList[] = [
  {
    id: 'list-weekly',
    title: 'Wocheneinkauf',
    storeName: 'REWE Sachsenheim',
    items: [
      { id: 'item-milk', name: 'Milch', checked: false },
      { id: 'item-eggs', name: 'Eier', checked: false },
      { id: 'item-salmon', name: 'Lachs', checked: false },
      { id: 'item-avocado', name: 'Avocado', checked: false },
    ],
  },
  {
    id: 'list-drog',
    title: 'Drogerie',
    storeName: 'Noch kein Markt ausgewählt',
    items: [
      { id: 'item-shampoo', name: 'Shampoo', checked: false },
      { id: 'item-toothpaste', name: 'Zahnpasta', checked: false },
    ],
  },
];

const ShoppingListsContext = createContext<ShoppingListsContextValue | undefined>(undefined);

export function ShoppingListProvider({ children }: { children: React.ReactNode }) {
  const [lists, setLists] = useState<ShoppingList[]>(initialLists);
  const [undoStack, setUndoStack] = useState<ShoppingListUndoAction[]>([]);
  const [lastUndoMessage, setLastUndoMessage] = useState<string | null>(null);
  const [undoSnackbarVisible, setUndoSnackbarVisible] = useState(false);

  const appendUndoAction = (action: ShoppingListUndoAction, message: string) => {
    setUndoStack((currentStack) => {
      const nextStack = [...currentStack, action].slice(-20);
      return nextStack;
    });
    setLastUndoMessage(message);
    setUndoSnackbarVisible(true);
  };

  const createList = (title: string) => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    const newList: ShoppingList = {
      id: `list-${Date.now()}`,
      title: trimmedTitle,
      storeName: 'Noch kein Markt ausgewählt',
      items: [],
    };

    setLists((currentLists) => {
      const nextLists = [...currentLists, newList];
      appendUndoAction({ type: 'list-created', listId: newList.id }, 'Liste erstellt');
      return nextLists;
    });
  };

  const renameList = (listId: string, title: string) => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    setLists((currentLists) => {
      const previousList = currentLists.find((list) => list.id === listId);
      if (!previousList || previousList.title === trimmedTitle) {
        return currentLists;
      }

      const nextLists = currentLists.map((list) =>
        list.id === listId ? { ...list, title: trimmedTitle } : list
      );
      appendUndoAction({ type: 'list-renamed', listId, previousTitle: previousList.title }, 'Liste umbenannt');
      return nextLists;
    });
  };

  const deleteList = (listId: string) => {
    setLists((currentLists) => {
      const previousIndex = currentLists.findIndex((list) => list.id === listId);
      if (previousIndex < 0) {
        return currentLists;
      }

      const [deletedList] = currentLists.filter((list) => list.id === listId);
      const nextLists = currentLists.filter((list) => list.id !== listId);
      appendUndoAction({ type: 'list-deleted', list: deletedList, previousIndex }, 'Liste gelöscht');
      return nextLists;
    });
  };

  const addItem = (listId: string, name: string) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    const itemId = `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    setLists((currentLists) => {
      const nextLists = currentLists.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: [...list.items, { id: itemId, name: trimmedName, checked: false }],
            }
          : list
      );
      appendUndoAction({ type: 'item-added', listId, itemId }, 'Artikel hinzugefügt');
      return nextLists;
    });
  };

  const toggleItem = (listId: string, itemId: string) => {
    setLists((currentLists) => {
      const targetList = currentLists.find((list) => list.id === listId);
      const targetItem = targetList?.items.find((item) => item.id === itemId);

      if (!targetList || !targetItem) {
        return currentLists;
      }

      const nextLists = currentLists.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: list.items.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : list
      );
      appendUndoAction(
        { type: 'item-toggled', listId, itemId, previousChecked: targetItem.checked },
        targetItem.checked ? 'Artikel wieder geöffnet' : 'Artikel abgehakt'
      );
      return nextLists;
    });
  };

  const undoLastAction = () => {
    setUndoStack((currentStack) => {
      const [lastAction, ...rest] = currentStack.slice().reverse();
      if (!lastAction) {
        return currentStack;
      }

      setLists((currentLists) => {
        switch (lastAction.type) {
          case 'item-added': {
            return currentLists.map((list) =>
              list.id === lastAction.listId
                ? {
                    ...list,
                    items: list.items.filter((item) => item.id !== lastAction.itemId),
                  }
                : list
            );
          }
          case 'item-toggled': {
            return currentLists.map((list) =>
              list.id === lastAction.listId
                ? {
                    ...list,
                    items: list.items.map((item) =>
                      item.id === lastAction.itemId ? { ...item, checked: lastAction.previousChecked } : item
                    ),
                  }
                : list
            );
          }
          case 'item-deleted': {
            return currentLists.map((list) =>
              list.id === lastAction.listId
                ? {
                    ...list,
                    items: [
                      ...list.items.slice(0, lastAction.previousIndex),
                      lastAction.item,
                      ...list.items.slice(lastAction.previousIndex),
                    ],
                  }
                : list
            );
          }
          case 'list-renamed': {
            return currentLists.map((list) =>
              list.id === lastAction.listId ? { ...list, title: lastAction.previousTitle } : list
            );
          }
          case 'list-created': {
            return currentLists.filter((list) => list.id !== lastAction.listId);
          }
          case 'list-deleted': {
            const nextLists = [...currentLists];
            nextLists.splice(lastAction.previousIndex, 0, lastAction.list);
            return nextLists;
          }
          default: {
            return currentLists;
          }
        }
      });

      setUndoSnackbarVisible(false);
      setLastUndoMessage(null);
      return rest.reverse();
    });
  };

  const dismissUndoMessage = () => {
    setUndoSnackbarVisible(false);
    setLastUndoMessage(null);
  };

  return (
    <>
      <ShoppingListsContext.Provider
        value={{
          lists,
          createList,
          renameList,
          deleteList,
          addItem,
          toggleItem,
          canUndo: undoStack.length > 0,
          undoLastAction,
          lastUndoMessage,
          dismissUndoMessage,
        }}>
        {children}
      </ShoppingListsContext.Provider>
      <UndoSnackbar
        visible={undoSnackbarVisible}
        message={lastUndoMessage ?? 'Letzte Aktion'}
        onUndo={undoLastAction}
        onDismiss={dismissUndoMessage}
      />
    </>
  );
}

export function useShoppingLists() {
  const context = useContext(ShoppingListsContext);

  if (!context) {
    throw new Error('useShoppingLists must be used inside a ShoppingListProvider');
  }

  return context;
}
