export type StoreSection = {
  id: string;
  name: string;
  sortOrder: number;
};

export type ProductCategory = {
  id: string;
  name: string;
  storeSectionId: string;
  aliases: string[];
};

export type Store = {
  id: string;
  name: string;
  chain: string;
  city: string;
  sections: StoreSection[];
};
