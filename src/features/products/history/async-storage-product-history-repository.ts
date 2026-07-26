import { Platform } from 'react-native';

import type { ProductHistoryEntry } from '@/src/features/products/history/product-history-types';
import type { ProductHistoryRepository } from '@/src/features/products/history/product-history-repository';

const STORAGE_KEY = '@shopflow/product-history/v1';

const getStorage = (): { getItem: (key: string) => Promise<string | null>; setItem: (key: string, value: string) => Promise<void>; removeItem: (key: string) => Promise<void> } | null => {
  if (Platform.OS === 'web') {
    return typeof window !== 'undefined' && 'localStorage' in window
      ? {
          getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
          setItem: (key, value) => Promise.resolve(window.localStorage.setItem(key, value)),
          removeItem: (key) => Promise.resolve(window.localStorage.removeItem(key)),
        }
      : null;
  }

  return null;
};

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
      const storage = getStorage();
      if (!storage) {
        return [];
      }

      const rawValue = await storage.getItem(STORAGE_KEY);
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
      const storage = getStorage();
      if (!storage) {
        return;
      }

      await storage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('[product-history] failed to save history', error);
      throw error;
    }
  }

  async clearHistory(): Promise<void> {
    try {
      const storage = getStorage();
      if (!storage) {
        return;
      }

      await storage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('[product-history] failed to clear history', error);
      throw error;
    }
  }
}
