import * as Crypto from 'expo-crypto';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { UndoSnackbar } from '@/src/features/shopping-lists/components/undo-snackbar';
import { AsyncStorageShoppingListRepository } from '@/src/features/shopping-lists/async-storage-shopping-list-repository';
import {
  deleteShoppingItem,
  finishShopping as finishShoppingOperation,
  moveShoppingItem,
  restoreShoppingItemOrder,
  updateShoppingItem,
  type ShoppingItemMoveDirection,
} from '@/src/features/shopping-lists/shopping-list-operations';
import type { ShoppingList } from '@/src/features/shopping-lists/shopping-list-types';
import type { ShoppingListUndoAction } from '@/src/features/shopping-lists/undo/shopping-list-undo-types';
import { getStoreById } from '@/src/features/stores/store-catalog';

type ShoppingListsContextValue = {
  lists: ShoppingList[];
  isHydrated: boolean;
  storageError: string | null;
  retryHydration: () => void;
  createList: (title: string, storeId: string) => void;
  renameList: (listId: string, title: string) => void;
  setListStore: (listId: string, storeId: string) => void;
  deleteList: (listId: string) => void;
  addItem: (listId: string, name: string) => void;
  updateItem: (listId: string, itemId: string, name: string, quantity: number) => void;
  moveItem: (listId: string, itemId: string, direction: ShoppingItemMoveDirection) => void;
  toggleItem: (listId: string, itemId: string) => void;
  deleteItem: (listId: string, itemId: string) => void;
  finishShopping: (listId: string) => void;
  canUndo: boolean;
  undoLastAction: () => void;
  lastUndoMessage: string | null;
  dismissUndoMessage: () => void;
};

const ShoppingListsContext = createContext<ShoppingListsContextValue | undefined>(undefined);
const repository = new AsyncStorageShoppingListRepository();

export function ShoppingListProvider({ children }: { children: React.ReactNode }) {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [hydrationAttempt, setHydrationAttempt] = useState(0);
  const [undoStack, setUndoStack] = useState<ShoppingListUndoAction[]>([]);
  const [lastUndoMessage, setLastUndoMessage] = useState<string | null>(null);
  const [undoSnackbarVisible, setUndoSnackbarVisible] = useState(false);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let isCancelled = false;

    const hydrateLists = async () => {
      setStorageError(null);

      try {
        const storedLists = await repository.loadLists();

        if (!isCancelled) {
          setLists(storedLists ?? []);
          setIsHydrated(true);
        }
      } catch (error) {
        console.error('[shopping-lists] failed to load lists', error);

        if (!isCancelled) {
          setStorageError('Die gespeicherten Listen konnten nicht geladen werden.');
          setIsHydrated(false);
        }
      }
    };

    void hydrateLists();

    return () => {
      isCancelled = true;
    };
  }, [hydrationAttempt]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    let isCurrentSave = true;

    saveQueueRef.current = saveQueueRef.current
      .catch(() => undefined)
      .then(() => repository.saveLists(lists))
      .then(() => {
        if (isCurrentSave) {
          setStorageError(null);
        }
      })
      .catch((error) => {
        console.error('[shopping-lists] failed to save lists', error);

        if (isCurrentSave) {
          setStorageError('Die letzte Änderung konnte nicht dauerhaft gespeichert werden.');
        }
      });

    return () => {
      isCurrentSave = false;
    };
  }, [isHydrated, lists]);

  const retryHydration = useCallback(() => {
    if (isHydrated) {
      return;
    }

    setHydrationAttempt((currentAttempt) => currentAttempt + 1);
  }, [isHydrated]);

  const appendUndoAction = (action: ShoppingListUndoAction, message: string) => {
    setUndoStack((currentStack) => {
      const nextStack = [...currentStack, action].slice(-20);
      return nextStack;
    });
    setLastUndoMessage(message);
    setUndoSnackbarVisible(true);
  };

  const createList = (title: string, storeId: string) => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle || !getStoreById(storeId)) {
      return;
    }

    const newList: ShoppingList = {
      id: `list-${Crypto.randomUUID()}`,
      title: trimmedTitle,
      storeId,
      items: [],
      completedTrips: [],
    };

    setLists((currentLists) => {
      const nextLists = [...currentLists, newList];
      appendUndoAction({ type: 'list-created', listId: newList.id }, 'Liste erstellt');
      return nextLists;
    });
  };

  const setListStore = (listId: string, storeId: string) => {
    if (!getStoreById(storeId)) {
      return;
    }

    setLists((currentLists) => {
      const previousList = currentLists.find((list) => list.id === listId);

      if (!previousList || previousList.storeId === storeId) {
        return currentLists;
      }

      appendUndoAction(
        { type: 'list-store-changed', listId, previousStoreId: previousList.storeId },
        'Markt geändert'
      );
      return currentLists.map((list) => list.id === listId ? { ...list, storeId } : list);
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

    const itemId = `item-${Crypto.randomUUID()}`;

    setLists((currentLists) => {
      const nextLists = currentLists.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: [...list.items, { id: itemId, name: trimmedName, quantity: 1, checked: false }],
            }
          : list
      );
      appendUndoAction({ type: 'item-added', listId, itemId }, 'Artikel hinzugefügt');
      return nextLists;
    });
  };

  const updateItem = (listId: string, itemId: string, name: string, quantity: number) => {
    setLists((currentLists) => {
      const result = updateShoppingItem(currentLists, listId, itemId, name, quantity);

      if (!result) {
        return currentLists;
      }

      appendUndoAction(
        { type: 'item-updated', listId, previousItem: result.previousItem },
        'Artikel bearbeitet'
      );
      return result.lists;
    });
  };

  const moveItem = (listId: string, itemId: string, direction: ShoppingItemMoveDirection) => {
    setLists((currentLists) => {
      const targetList = currentLists.find((list) => list.id === listId);
      const store = getStoreById(targetList?.storeId ?? null);
      const result = moveShoppingItem(currentLists, listId, itemId, direction, store);

      if (!result) {
        return currentLists;
      }

      appendUndoAction(
        { type: 'item-reordered', listId, previousItemOrder: result.previousItemOrder },
        'Reihenfolge geändert'
      );
      return result.lists;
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

  const deleteItem = (listId: string, itemId: string) => {
    setLists((currentLists) => {
      const result = deleteShoppingItem(currentLists, listId, itemId);

      if (!result) {
        return currentLists;
      }

      appendUndoAction(
        {
          type: 'item-deleted',
          listId,
          item: result.deletedItem,
          previousIndex: result.previousIndex,
        },
        'Artikel gelöscht'
      );
      return result.lists;
    });
  };

  const finishShopping = (listId: string) => {
    const tripId = `trip-${Crypto.randomUUID()}`;
    const completedAt = new Date().toISOString();

    setLists((currentLists) => {
      const result = finishShoppingOperation(currentLists, listId, tripId, completedAt);

      if (!result) {
        return currentLists;
      }

      appendUndoAction(
        {
          type: 'shopping-finished',
          listId,
          tripId: result.completedTrip.id,
          previousItems: result.previousItems,
        },
        'Einkauf beendet'
      );
      return result.lists;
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
          case 'item-updated': {
            return currentLists.map((list) =>
              list.id === lastAction.listId
                ? {
                    ...list,
                    items: list.items.map((item) =>
                      item.id === lastAction.previousItem.id ? lastAction.previousItem : item
                    ),
                  }
                : list
            );
          }
          case 'item-reordered': {
            return restoreShoppingItemOrder(
              currentLists,
              lastAction.listId,
              lastAction.previousItemOrder
            );
          }
          case 'shopping-finished': {
            return currentLists.map((list) =>
              list.id === lastAction.listId
                ? {
                    ...list,
                    items: lastAction.previousItems,
                    completedTrips: list.completedTrips.filter(
                      (trip) => trip.id !== lastAction.tripId
                    ),
                  }
                : list
            );
          }
          case 'list-renamed': {
            return currentLists.map((list) =>
              list.id === lastAction.listId ? { ...list, title: lastAction.previousTitle } : list
            );
          }
          case 'list-store-changed': {
            return currentLists.map((list) =>
              list.id === lastAction.listId
                ? { ...list, storeId: lastAction.previousStoreId }
                : list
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
          isHydrated,
          storageError,
          retryHydration,
          createList,
          renameList,
          setListStore,
          deleteList,
          addItem,
          updateItem,
          moveItem,
          toggleItem,
          deleteItem,
          finishShopping,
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
