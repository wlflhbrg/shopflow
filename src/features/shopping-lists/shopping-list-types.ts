export const MIN_SHOPPING_ITEM_QUANTITY = 1;
export const MAX_SHOPPING_ITEM_QUANTITY = 999;

export type ShoppingItem = {
  id: string;
  name: string;
  quantity: number;
  checked: boolean;
};

export type CompletedShoppingTrip = {
  id: string;
  completedAt: string;
  storeId: string | null;
  items: ShoppingItem[];
};

export type ShoppingList = {
  id: string;
  title: string;
  storeId: string | null;
  items: ShoppingItem[];
  completedTrips: CompletedShoppingTrip[];
};
