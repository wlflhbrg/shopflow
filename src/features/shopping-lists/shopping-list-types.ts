export type ShoppingItem = {
  id: string;
  name: string;
  checked: boolean;
};

export type ShoppingList = {
  id: string;
  title: string;
  storeId: string | null;
  items: ShoppingItem[];
};
