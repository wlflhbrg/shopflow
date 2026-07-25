import React, { createContext, useContext, useState } from 'react';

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

    setLists((currentLists) => [...currentLists, newList]);
  };

  const renameList = (listId: string, title: string) => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    setLists((currentLists) =>
      currentLists.map((list) => (list.id === listId ? { ...list, title: trimmedTitle } : list))
    );
  };

  const deleteList = (listId: string) => {
    setLists((currentLists) => currentLists.filter((list) => list.id !== listId));
  };

  const addItem = (listId: string, name: string) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    setLists((currentLists) =>
      currentLists.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: [
                ...list.items,
                {
                  id: `item-${Date.now()}-${Math.random().toString(16).slice(2)}`,
                  name: trimmedName,
                  checked: false,
                },
              ],
            }
          : list
      )
    );
  };

  const toggleItem = (listId: string, itemId: string) => {
    setLists((currentLists) =>
      currentLists.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: list.items.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : list
      )
    );
  };

  return (
    <ShoppingListsContext.Provider
      value={{ lists, createList, renameList, deleteList, addItem, toggleItem }}>
      {children}
    </ShoppingListsContext.Provider>
  );
}

export function useShoppingLists() {
  const context = useContext(ShoppingListsContext);

  if (!context) {
    throw new Error('useShoppingLists must be used inside a ShoppingListProvider');
  }

  return context;
}
