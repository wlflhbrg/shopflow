export interface ShoppingSessionSection<TItem> {
  sectionId: string;
  sectionName: string;
  items: TItem[];
  totalItemCount: number;
  completedItemCount: number;
  isCompleted: boolean;
}

export type ShoppingSessionStatus = 'active' | 'sectionCompleted' | 'advancing' | 'finished';

export interface ShoppingSessionProgress {
  totalItemCount: number;
  completedItemCount: number;
  remainingItemCount: number;
  ratio: number;
  percentage: number;
}

export interface ShoppingSessionViewModel<TItem> {
  sections: ShoppingSessionSection<TItem>[];
  currentSection: ShoppingSessionSection<TItem> | null;
  currentSectionIndex: number;
  previousSection: ShoppingSessionSection<TItem> | null;
  nextSection: ShoppingSessionSection<TItem> | null;
  progress: ShoppingSessionProgress;
  isComplete: boolean;
}
