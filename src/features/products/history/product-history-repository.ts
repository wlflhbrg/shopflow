import type { ProductHistoryEntry } from '@/src/features/products/history/product-history-types';

export interface ProductHistoryRepository {
  loadHistory(): Promise<ProductHistoryEntry[]>;
  saveHistory(entries: ProductHistoryEntry[]): Promise<void>;
  clearHistory(): Promise<void>;
}
