import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ProductHistoryEntry } from '@/src/features/products/history/product-history-types';
import type { ProductHistoryRepository } from '@/src/features/products/history/product-history-repository';

const STORAGE_KEY = '@shopflow/product-history/v1';

const isValidHistoryEntry = (value: unknown): value is ProductHistoryEntry => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.key === 'string' &&
    (candidate.productId === null || typeof candidate.productId === 'string') &&
    typeof candidate.displayName === 'string' &&
    typeof candidate.normalizedName === 'string' &&
    typeof candidate.useCount === 'number' &&
    Number.isFinite(candidate.useCount) &&
    candidate.useCount >= 1 &&
    typeof candidate.lastUsedAt === 'string'
  );
};

export class AsyncStorageProductHistoryRepository implements ProductHistoryRepository {
  async loadHistory(): Promise<ProductHistoryEntry[]> {
    try {
      const rawValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (!rawValue) {
        return [];
      }

      const parsed = JSON.parse(rawValue) as unknown;
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(isValidHistoryEntry);
    } catch (error) {
      console.warn('[product-history] failed to load history', error);
      return [];
    }
  }

  async saveHistory(entries: ProductHistoryEntry[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('[product-history] failed to save history', error);
      throw error;
    }
  }

  async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('[product-history] failed to clear history', error);
      throw error;
    }
  }
}
