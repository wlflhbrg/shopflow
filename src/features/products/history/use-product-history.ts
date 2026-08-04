import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { AsyncStorageProductHistoryRepository } from '@/src/features/products/history/async-storage-product-history-repository';
import { normalizeHistoryName } from '@/src/features/products/history/product-history-normalization';
import type { ProductHistoryEntry } from '@/src/features/products/history/product-history-types';

const MAX_HISTORY_ENTRIES = 50;
const MAX_RECENT_PRODUCTS = 6;
const MAX_FREQUENT_PRODUCTS = 6;

interface RecordProductUsageInput {
  productId?: string | null;
  displayName: string;
}

interface UseProductHistoryResult {
  isHistoryHydrated: boolean;
  recentProducts: ProductHistoryEntry[];
  frequentProducts: ProductHistoryEntry[];
  recordProductUsage(input: RecordProductUsageInput): Promise<void>;
  clearProductHistory(): Promise<void>;
}

const repository = new AsyncStorageProductHistoryRepository();

const createEntry = (input: RecordProductUsageInput, existingEntries: ProductHistoryEntry[]): ProductHistoryEntry => {
  const normalizedName = normalizeHistoryName(input.displayName);
  const now = new Date().toISOString();

  const existingEntry = existingEntries.find((entry) => {
    if (input.productId) {
      return entry.productId === input.productId;
    }

    return entry.normalizedName === normalizedName;
  });

  if (existingEntry) {
    return {
      ...existingEntry,
      displayName: input.displayName.trim() || existingEntry.displayName,
      normalizedName: existingEntry.normalizedName,
      useCount: existingEntry.useCount + 1,
      lastUsedAt: now,
    };
  }

  return {
    key: input.productId ? `product:${input.productId}` : `name:${normalizedName}`,
    productId: input.productId ?? null,
    displayName: input.displayName.trim(),
    normalizedName,
    useCount: 1,
    lastUsedAt: now,
  };
};

const pruneEntries = (entries: ProductHistoryEntry[]): ProductHistoryEntry[] => {
  const sortedEntries = [...entries].sort((left, right) => {
    const countDelta = right.useCount - left.useCount;
    if (countDelta !== 0) {
      return countDelta;
    }

    return right.lastUsedAt.localeCompare(left.lastUsedAt);
  });

  return sortedEntries.slice(0, MAX_HISTORY_ENTRIES);
};

export function useProductHistory(): UseProductHistoryResult {
  const [entries, setEntries] = useState<ProductHistoryEntry[]>([]);
  const [isHistoryHydrated, setIsHistoryHydrated] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    let isCancelled = false;

    const loadHistory = async () => {
      const loadedEntries = await repository.loadHistory();
      if (!isCancelled && isMountedRef.current) {
        setEntries(loadedEntries);
        setIsHistoryHydrated(true);
      }
    };

    void loadHistory();

    return () => {
      isCancelled = true;
      isMountedRef.current = false;
    };
  }, []);

  const recentProducts = useMemo(
    () => [...entries].sort((left, right) => right.lastUsedAt.localeCompare(left.lastUsedAt)).slice(0, MAX_RECENT_PRODUCTS),
    [entries]
  );

  const frequentProducts = useMemo(() => {
    const sorted = [...entries]
      .sort((left, right) => {
        if (right.useCount !== left.useCount) {
          return right.useCount - left.useCount;
        }

        return right.lastUsedAt.localeCompare(left.lastUsedAt);
      })
      .filter((entry) => !recentProducts.some((recentEntry) => recentEntry.key === entry.key));

    return sorted.slice(0, MAX_FREQUENT_PRODUCTS);
  }, [entries, recentProducts]);

  const recordProductUsage = useCallback(async (input: RecordProductUsageInput) => {
    const trimmedDisplayName = input.displayName.trim();
    if (!trimmedDisplayName) {
      return;
    }

    const nextEntry = createEntry({ ...input, displayName: trimmedDisplayName }, entries);
    const nextEntries = pruneEntries(
      entries.some((entry) => entry.key === nextEntry.key)
        ? entries.map((entry) => (entry.key === nextEntry.key ? nextEntry : entry))
        : [...entries, nextEntry]
    );

    if (!isMountedRef.current) {
      return;
    }

    setEntries(nextEntries);

    try {
      await repository.saveHistory(nextEntries);
    } catch (error) {
      console.warn('[product-history] failed to persist updated history', error);
    }
  }, [entries]);

  const clearProductHistory = useCallback(async () => {
    if (!isMountedRef.current) {
      return;
    }

    setEntries([]);

    try {
      await repository.clearHistory();
    } catch (error) {
      console.warn('[product-history] failed to clear history', error);
    }
  }, []);

  return {
    isHistoryHydrated,
    recentProducts,
    frequentProducts,
    recordProductUsage,
    clearProductHistory,
  };
}

export type { RecordProductUsageInput, UseProductHistoryResult };
